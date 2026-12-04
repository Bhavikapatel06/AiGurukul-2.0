import { KnowledgeGraphRepository } from '../repositories/knowledge-graph.repository.js';
import {
  GraphOverviewDTO,
  NodeDetailDTO,
  KnowledgeNodeDTO,
  KnowledgeEdgeDTO,
  GraphPathResultDTO,
  GraphEntityType,
  GraphRelationshipType,
  NotFoundError,
  BadRequestError,
} from '@ai-gurukul/types';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const DEFAULT_CACHE_TTL_MS = 60_000;

function toNodeDTO(doc: any): KnowledgeNodeDTO {
  if (typeof doc.toDTO === 'function') {
    return doc.toDTO();
  }
  return {
    id: String(doc._id ?? doc.id ?? ''),
    slug: doc.slug,
    name: doc.name,
    sanskritName: doc.sanskritName,
    entityType: doc.entityType,
    summary: doc.summary,
    description: doc.description,
    era: doc.era,
    primarySources: doc.primarySources || [],
    tags: doc.tags || [],
  };
}

function toEdgeDTO(doc: any): KnowledgeEdgeDTO {
  if (typeof doc.toDTO === 'function') {
    return doc.toDTO();
  }
  return {
    id: String(doc._id ?? doc.id ?? ''),
    sourceSlug: doc.sourceSlug,
    targetSlug: doc.targetSlug,
    relationship: doc.relationship,
    description: doc.description,
    weight: doc.weight ?? 1,
  };
}

function computeStatisticsFromDataset(
  nodes: KnowledgeNodeDTO[],
  edges: KnowledgeEdgeDTO[]
): GraphOverviewDTO['statistics'] {
  const entityTypeCounts: Record<GraphEntityType, number> = {
    concept: 0,
    text: 0,
    tradition: 0,
    author: 0,
    practice: 0,
  };
  for (const n of nodes) {
    if (n.entityType in entityTypeCounts) {
      entityTypeCounts[n.entityType]++;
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
  for (const e of edges) {
    if (e.relationship in relationshipCounts) {
      relationshipCounts[e.relationship]++;
    }
  }

  return {
    totalNodes: nodes.length,
    totalEdges: edges.length,
    entityTypeCounts,
    relationshipCounts,
  };
}

export class KnowledgeGraphService {
  private readonly overviewCache = new Map<string, CacheEntry<GraphOverviewDTO>>();
  private readonly overviewInFlight = new Map<string, Promise<GraphOverviewDTO>>();
  private readonly nodeDetailCache = new Map<string, CacheEntry<NodeDetailDTO>>();
  private readonly pathCache = new Map<string, CacheEntry<GraphPathResultDTO>>();

  constructor(
    private readonly repository: KnowledgeGraphRepository,
    private readonly cacheTtlMs: number = DEFAULT_CACHE_TTL_MS
  ) {}

  public invalidateCache(): void {
    this.overviewCache.clear();
    this.overviewInFlight.clear();
    this.nodeDetailCache.clear();
    this.pathCache.clear();
  }

  public async getOverview(
    typeFilter?: GraphEntityType,
    limit: number = 100
  ): Promise<GraphOverviewDTO> {
    const cacheKey = `${typeFilter || 'all'}:${limit}`;
    const now = Date.now();
    const cached = this.overviewCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    const pending = this.overviewInFlight.get(cacheKey);
    if (pending) {
      return pending;
    }

    const loadPromise = (async () => {
      await this.repository.ensureSeeded();

      const edgeLimit = Math.max(500, limit * 5);
      const [nodeDocs, edgeDocs] = await Promise.all([
        this.repository.getAllNodes(typeFilter, limit),
        this.repository.getAllEdges(edgeLimit),
      ]);

      const nodes: KnowledgeNodeDTO[] = nodeDocs.map(toNodeDTO);
      const edges: KnowledgeEdgeDTO[] = edgeDocs.map(toEdgeDTO);

      // Compute statistics in-memory when all records are already loaded (saves 4 Mongo queries/aggregations)
      const hasFullCollection =
        !typeFilter && nodes.length < limit && edges.length < edgeLimit;
      const statistics = hasFullCollection
        ? computeStatisticsFromDataset(nodes, edges)
        : await this.repository.getStatistics();

      const overview: GraphOverviewDTO = { nodes, edges, statistics };
      this.overviewCache.set(cacheKey, {
        value: overview,
        expiresAt: Date.now() + this.cacheTtlMs,
      });
      return overview;
    })();

    this.overviewInFlight.set(cacheKey, loadPromise);
    try {
      return await loadPromise;
    } finally {
      this.overviewInFlight.delete(cacheKey);
    }
  }

  public async getNodeDetails(slug: string): Promise<NodeDetailDTO> {
    const cleanSlug = slug.trim().toLowerCase();
    const now = Date.now();
    const cached = this.nodeDetailCache.get(cleanSlug);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    await this.repository.ensureSeeded();

    const [nodeDoc, edgePair] = await Promise.all([
      this.repository.findNodeBySlug(cleanSlug),
      this.repository.getEdgesForNode(cleanSlug),
    ]);

    if (!nodeDoc) {
      throw new NotFoundError(`Knowledge graph node '${cleanSlug}' was not found.`);
    }

    // Reuse already-fetched outgoing/incoming edges instead of querying edges twice
    const repoAny = this.repository as any;
    const neighborDocs =
      typeof repoAny.findNeighbors === 'function'
        ? await repoAny.findNeighbors(cleanSlug, edgePair)
        : [];

    const details: NodeDetailDTO = {
      node: toNodeDTO(nodeDoc),
      outgoingEdges: edgePair.outgoing.map(toEdgeDTO),
      incomingEdges: edgePair.incoming.map(toEdgeDTO),
      neighborNodes: neighborDocs.map(toNodeDTO),
    };

    this.nodeDetailCache.set(cleanSlug, {
      value: details,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
    return details;
  }

  public async search(
    query?: string,
    type?: GraphEntityType,
    tag?: string,
    limit: number = 20
  ): Promise<KnowledgeNodeDTO[]> {
    await this.repository.ensureSeeded();

    const nodeDocs = await this.repository.searchNodes(query, type, tag, limit);
    return nodeDocs.map(toNodeDTO);
  }

  public async findShortestPath(
    sourceSlug: string,
    targetSlug: string,
    maxDepth: number = 4
  ): Promise<GraphPathResultDTO> {
    const src = sourceSlug.trim().toLowerCase();
    const dst = targetSlug.trim().toLowerCase();

    if (src === dst) {
      throw new BadRequestError('Source and target node must be distinct.');
    }

    const cacheKey = `${src}|${dst}|${maxDepth}`;
    const now = Date.now();
    const cached = this.pathCache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    await this.repository.ensureSeeded();

    const [sourceDoc, targetDoc, allEdgeDocs] = await Promise.all([
      this.repository.findNodeBySlug(src),
      this.repository.findNodeBySlug(dst),
      this.repository.getAllEdges(1500),
    ]);

    if (!sourceDoc) {
      throw new NotFoundError(`Source node '${src}' not found in knowledge graph.`);
    }
    if (!targetDoc) {
      throw new NotFoundError(`Target node '${dst}' not found in knowledge graph.`);
    }

    // Build bidirectional adjacency list
    const adjList = new Map<string, Array<{ neighbor: string; edge: KnowledgeEdgeDTO }>>();

    for (const e of allEdgeDocs) {
      const edgeDTO = toEdgeDTO(e);
      const s = edgeDTO.sourceSlug;
      const t = edgeDTO.targetSlug;

      if (!adjList.has(s)) adjList.set(s, []);
      if (!adjList.has(t)) adjList.set(t, []);

      adjList.get(s)!.push({ neighbor: t, edge: edgeDTO });
      adjList.get(t)!.push({ neighbor: s, edge: edgeDTO });
    }

    // O(1) index-pointer BFS with parent backpointers (avoids O(N) shift() & path array clones)
    interface BfsNode {
      slug: string;
      depth: number;
      parentIdx: number;
      edgeFromParent: KnowledgeEdgeDTO | null;
    }
    const queue: BfsNode[] = [{ slug: src, depth: 0, parentIdx: -1, edgeFromParent: null }];
    const visited = new Set<string>([src]);
    let targetIdx = -1;

    for (let head = 0; head < queue.length; head++) {
      const entry = queue[head];
      if (entry.slug === dst) {
        targetIdx = head;
        break;
      }
      if (entry.depth >= maxDepth) {
        continue;
      }
      const neighbors = adjList.get(entry.slug) || [];
      for (const { neighbor, edge } of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push({
            slug: neighbor,
            depth: entry.depth + 1,
            parentIdx: head,
            edgeFromParent: edge,
          });
        }
      }
    }

    if (targetIdx === -1) {
      const missResult: GraphPathResultDTO = {
        found: false,
        source: src,
        target: dst,
        length: 0,
        nodePath: [],
        edgePath: [],
      };
      this.pathCache.set(cacheKey, {
        value: missResult,
        expiresAt: Date.now() + this.cacheTtlMs,
      });
      return missResult;
    }

    const slugPath: string[] = [];
    const edgePath: KnowledgeEdgeDTO[] = [];
    let cursor = targetIdx;
    while (cursor !== -1) {
      const item = queue[cursor];
      slugPath.push(item.slug);
      if (item.edgeFromParent) edgePath.push(item.edgeFromParent);
      cursor = item.parentIdx;
    }
    slugPath.reverse();
    edgePath.reverse();

    // Hydrate path nodes in a single batched query when repository supports findNodesBySlugs
    const nodeDocsMap = new Map<string, KnowledgeNodeDTO>();
    const repoAny = this.repository as any;
    if (typeof repoAny.findNodesBySlugs === 'function') {
      const docs = await repoAny.findNodesBySlugs(slugPath);
      for (const doc of docs) {
        const dto = toNodeDTO(doc);
        nodeDocsMap.set(dto.slug, dto);
      }
    } else {
      await Promise.all(
        slugPath.map(async (s) => {
          const doc = await this.repository.findNodeBySlug(s);
          if (doc) nodeDocsMap.set(s, toNodeDTO(doc));
        })
      );
    }

    const orderedNodePath: KnowledgeNodeDTO[] = slugPath
      .map((s) => nodeDocsMap.get(s))
      .filter((n): n is KnowledgeNodeDTO => Boolean(n));

    const result: GraphPathResultDTO = {
      found: true,
      source: src,
      target: dst,
      length: edgePath.length,
      nodePath: orderedNodePath,
      edgePath,
    };
    this.pathCache.set(cacheKey, {
      value: result,
      expiresAt: Date.now() + this.cacheTtlMs,
    });
    return result;
  }
}
