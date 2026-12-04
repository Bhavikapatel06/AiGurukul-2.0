import {
  BaseRepository,
  IKnowledgeNodeDocument,
  IKnowledgeEdgeDocument,
  KnowledgeNodeModel,
  KnowledgeEdgeModel,
  seedCanonicalKnowledgeGraph,
} from '@ai-gurukul/database';
import { GraphEntityType, GraphRelationshipType } from '@ai-gurukul/types';
import { FilterQuery, Model } from 'mongoose';

export class KnowledgeGraphRepository extends BaseRepository<IKnowledgeNodeDocument> {
  private readonly nodeModel: Model<IKnowledgeNodeDocument>;
  private readonly edgeModel: Model<IKnowledgeEdgeDocument>;
  private seededConfirmed = false;
  private seedPromise: Promise<{ nodesSeeded: number; edgesSeeded: number }> | null = null;

  constructor(
    nodeModel: Model<IKnowledgeNodeDocument> = KnowledgeNodeModel,
    edgeModel: Model<IKnowledgeEdgeDocument> = KnowledgeEdgeModel
  ) {
    super(nodeModel);
    this.nodeModel = nodeModel;
    this.edgeModel = edgeModel;
  }

  public async ensureSeeded(): Promise<{ nodesSeeded: number; edgesSeeded: number }> {
    if (this.seededConfirmed) {
      return { nodesSeeded: 0, edgesSeeded: 0 };
    }
    if (this.seedPromise) {
      return this.seedPromise;
    }
    this.seedPromise = (async () => {
      const result = await seedCanonicalKnowledgeGraph(this.nodeModel, this.edgeModel);
      this.seededConfirmed = true;
      return result;
    })();
    try {
      return await this.seedPromise;
    } finally {
      this.seedPromise = null;
    }
  }

  public async findNodeBySlug(slug: string): Promise<any | null> {
    return this.nodeModel.findOne({ slug: slug.trim().toLowerCase() }).select('-__v').lean().exec();
  }

  public async findNodesBySlugs(slugs: string[]): Promise<any[]> {
    if (slugs.length === 0) return [];
    const cleanSlugs = Array.from(new Set(slugs.map((s) => s.trim().toLowerCase())));
    return this.nodeModel.find({ slug: { $in: cleanSlugs } }).select('-__v').lean().exec();
  }

  public async getAllNodes(
    typeFilter?: GraphEntityType,
    limit: number = 100
  ): Promise<any[]> {
    const filter: FilterQuery<IKnowledgeNodeDocument> = {};
    if (typeFilter) {
      filter.entityType = typeFilter;
    }
    return this.nodeModel.find(filter).select('-__v').limit(limit).sort({ name: 1 }).lean().exec();
  }

  public async getAllEdges(limit: number = 500): Promise<any[]> {
    return this.edgeModel.find().select('-__v').limit(limit).lean().exec();
  }

  public async getEdgesForNode(slug: string): Promise<{
    outgoing: any[];
    incoming: any[];
  }> {
    const cleanSlug = slug.trim().toLowerCase();
    const [outgoing, incoming] = await Promise.all([
      this.edgeModel.find({ sourceSlug: cleanSlug }).select('-__v').lean().exec(),
      this.edgeModel.find({ targetSlug: cleanSlug }).select('-__v').lean().exec(),
    ]);

    return { outgoing, incoming };
  }

  public async findNeighbors(
    slug: string,
    precomputedEdges?: { outgoing: any[]; incoming: any[] }
  ): Promise<any[]> {
    const { outgoing, incoming } = precomputedEdges ?? (await this.getEdgesForNode(slug));
    const neighborSlugs = new Set<string>();

    for (const e of outgoing) {
      neighborSlugs.add(e.targetSlug);
    }
    for (const e of incoming) {
      neighborSlugs.add(e.sourceSlug);
    }

    if (neighborSlugs.size === 0) {
      return [];
    }

    return this.nodeModel
      .find({ slug: { $in: Array.from(neighborSlugs) } })
      .select('-__v')
      .sort({ name: 1 })
      .lean()
      .exec();
  }

  public async searchNodes(
    query?: string,
    type?: GraphEntityType,
    tag?: string,
    limit: number = 20
  ): Promise<any[]> {
    const filter: FilterQuery<IKnowledgeNodeDocument> = {};

    if (type) {
      filter.entityType = type;
    }

    if (tag) {
      filter.tags = { $in: [tag.toLowerCase()] };
    }

    if (query && query.trim().length > 0) {
      const q = query.trim();
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { slug: regex },
        { name: regex },
        { sanskritName: regex },
        { summary: regex },
        { tags: regex },
      ];
    }

    return this.nodeModel.find(filter).select('-__v').limit(limit).sort({ name: 1 }).lean().exec();
  }

  public async getStatistics(): Promise<{
    totalNodes: number;
    totalEdges: number;
    entityTypeCounts: Record<GraphEntityType, number>;
    relationshipCounts: Record<GraphRelationshipType, number>;
  }> {
    const [totalNodes, totalEdges, nodesByType, edgesByRel] = await Promise.all([
      this.nodeModel.countDocuments().exec(),
      this.edgeModel.countDocuments().exec(),
      this.nodeModel.aggregate<{ _id: GraphEntityType; count: number }>([
        { $group: { _id: '$entityType', count: { $sum: 1 } } },
      ]),
      this.edgeModel.aggregate<{ _id: GraphRelationshipType; count: number }>([
        { $group: { _id: '$relationship', count: { $sum: 1 } } },
      ]),
    ]);

    const entityTypeCounts: Record<GraphEntityType, number> = {
      concept: 0,
      text: 0,
      tradition: 0,
      author: 0,
      practice: 0,
    };
    for (const row of nodesByType) {
      if (row._id in entityTypeCounts) {
        entityTypeCounts[row._id] = row.count;
      }
    }

    const relationshipCounts: Record<GraphRelationshipType, number> = {
      expounds: 0,
      authored_by: 0,
      affiliated_with: 0,
      critiques: 0,
      influences: 0,
      part_of: 0,
      related_to: 0,
    };
    for (const row of edgesByRel) {
      if (row._id in relationshipCounts) {
        relationshipCounts[row._id] = row.count;
      }
    }

    return {
      totalNodes,
      totalEdges,
      entityTypeCounts,
      relationshipCounts,
    };
  }
}
