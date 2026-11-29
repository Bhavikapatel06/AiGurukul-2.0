'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import * as d3 from 'd3';
import { apiClient } from '../../lib/api';
import {
  KnowledgeNodeDTO,
  KnowledgeEdgeDTO,
  GraphOverviewDTO,
  GraphEntityType,
} from '@ai-gurukul/types';
import { FALLBACK_GRAPH_OVERVIEW } from '../../lib/knowledge-graph-fallback';

// Color palette mapping by entity type
const TYPE_CONFIG: Record<
  GraphEntityType,
  { label: string; color: string; bg: string; softBorder: string; softText: string; icon: string }
> = {
  concept: {
    label: 'Concepts',
    color: '#7B68EE',
    bg: 'rgba(123, 104, 238, 0.13)',
    softBorder: 'rgba(167, 155, 245, 0.42)',
    softText: '#D5CEFA',
    icon: '💡',
  },
  text: {
    label: 'Canonical Texts',
    color: '#D4AF37',
    bg: 'rgba(212, 175, 55, 0.13)',
    softBorder: 'rgba(242, 214, 117, 0.42)',
    softText: '#F2DFA0',
    icon: '📜',
  },
  tradition: {
    label: 'Schools (Darshanas)',
    color: '#C46B3A',
    bg: 'rgba(196, 107, 58, 0.14)',
    softBorder: 'rgba(224, 148, 106, 0.42)',
    softText: '#ECC0A7',
    icon: '🏛️',
  },
  author: {
    label: 'Sages & Preceptors',
    color: '#E57373',
    bg: 'rgba(229, 115, 115, 0.13)',
    softBorder: 'rgba(240, 158, 158, 0.42)',
    softText: '#F4C1C1',
    icon: '🧘',
  },
  practice: {
    label: 'Practices & Disciplines',
    color: '#3A9B8C',
    bg: 'rgba(58, 155, 140, 0.14)',
    softBorder: 'rgba(104, 198, 183, 0.42)',
    softText: '#A8E1D8',
    icon: '🌿',
  },
};

interface PositionedNode extends KnowledgeNodeDTO {
  x: number;
  y: number;
}

interface SimNode extends d3.SimulationNodeDatum, KnowledgeNodeDTO {
  x: number;
  y: number;
  radius: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  edge: KnowledgeEdgeDTO;
  sourceSlug: string;
  targetSlug: string;
  curveOffset: number;
}

const GRAPH_VIEWBOX_WIDTH = 1200;
const GRAPH_VIEWBOX_HEIGHT = 760;
const GRAPH_CENTER_X = GRAPH_VIEWBOX_WIDTH / 2;
const GRAPH_CENTER_Y = GRAPH_VIEWBOX_HEIGHT / 2;

function getNodeRadius(entityType: GraphEntityType): number {
  if (entityType === 'tradition') return 25;
  if (entityType === 'text') return 22;
  return 18;
}

function formatRelationshipLabel(rel: string): string {
  return rel.replace(/_/g, ' ');
}

interface EdgeGeometry {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  midX: number;
  midY: number;
  labelX: number;
  labelY: number;
}

function computeEdgeGeometry(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  startPad: number,
  endPad: number,
  curveOffset: number
): EdgeGeometry | null {
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  if (dist < 1 || dist <= startPad + endPad + 4) return null;

  const ux = dx / dist;
  const uy = dy / dist;
  const x1 = sx + ux * startPad;
  const y1 = sy + uy * startPad;
  const x2 = tx - ux * endPad;
  const y2 = ty - uy * endPad;
  const midX = (x1 + x2) / 2 - uy * curveOffset;
  const midY = (y1 + y2) / 2 + ux * curveOffset;
  const labelX = curveOffset === 0 ? (x1 + x2) / 2 : 0.25 * x1 + 0.5 * midX + 0.25 * x2;
  const labelY = curveOffset === 0 ? (y1 + y2) / 2 : 0.25 * y1 + 0.5 * midY + 0.25 * y2;

  return { x1, y1, x2, y2, midX, midY, labelX, labelY };
}

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<KnowledgeNodeDTO[]>([]);
  const [edges, setEdges] = useState<KnowledgeEdgeDTO[]>([]);
  const [statistics, setStatistics] = useState<GraphOverviewDTO['statistics'] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters & Selection
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [activeNode, setActiveNode] = useState<KnowledgeNodeDTO | null>(null);

  const fetchGraphData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiClient<GraphOverviewDTO>('/graph/overview');
      if (res.success && res.data && res.data.nodes.length > 0) {
        setNodes(res.data.nodes);
        setEdges(res.data.edges);
        setStatistics(res.data.statistics);
      } else {
        // Fallback to bundled canonical dataset so graph always renders even if backend API is offline
        setNodes(FALLBACK_GRAPH_OVERVIEW.nodes);
        setEdges(FALLBACK_GRAPH_OVERVIEW.edges);
        setStatistics(FALLBACK_GRAPH_OVERVIEW.statistics);
        setErrorMsg('Operating in offline mode with full canonical Vedic dataset (API server on port 5000 not connected).');
      }
    } catch {
      // Fallback to bundled canonical dataset on network error
      setNodes(FALLBACK_GRAPH_OVERVIEW.nodes);
      setEdges(FALLBACK_GRAPH_OVERVIEW.edges);
      setStatistics(FALLBACK_GRAPH_OVERVIEW.statistics);
      setErrorMsg('Operating in offline mode with full canonical Vedic dataset (API server on port 5000 not connected).');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGraphData();
  }, [fetchGraphData]);

  // Compute non-overlapping, viewport-contained coordinates centered around traditions
  const positionedNodes = useMemo<PositionedNode[]>(() => {
    if (nodes.length === 0) return [];

    const centerX = GRAPH_VIEWBOX_WIDTH / 2;
    const centerY = 365;

    const typeLayoutConfig: Record<
      GraphEntityType,
      { rx: number; ry: number; offset: number }
    > = {
      tradition: { rx: 145, ry: 95, offset: -Math.PI / 2 },
      text: { rx: 255, ry: 165, offset: 0.65 },
      author: { rx: 365, ry: 225, offset: 1.85 },
      concept: { rx: 475, ry: 275, offset: 0.25 },
      practice: { rx: 520, ry: 295, offset: 0.9 },
    };

    const grouped: Record<GraphEntityType, KnowledgeNodeDTO[]> = {
      tradition: [],
      text: [],
      concept: [],
      practice: [],
      author: [],
    };

    nodes.forEach((n) => {
      grouped[n.entityType]?.push(n);
    });

    const working: PositionedNode[] = [];
    const bySlug = new Map<string, PositionedNode>();

    (Object.keys(grouped) as GraphEntityType[]).forEach((type) => {
      const list = grouped[type];
      const cfg = typeLayoutConfig[type];
      const count = list.length;
      if (count === 0) return;

      const angleStep = (2 * Math.PI) / count;

      list.forEach((node, idx) => {
        const angle = idx * angleStep + cfg.offset;
        const item: PositionedNode = {
          ...node,
          x: centerX + cfg.rx * Math.cos(angle),
          y: centerY + cfg.ry * Math.sin(angle),
        };
        working.push(item);
        bySlug.set(node.slug, item);
      });
    });

    // Deterministic elliptical relaxation to eliminate label/circle collisions
    for (let iter = 0; iter < 160; iter++) {
      for (let i = 0; i < working.length; i++) {
        for (let j = i + 1; j < working.length; j++) {
          const a = working[i];
          const b = working[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const nx = dx / 146;
          const ny = dy / 92;
          const d = Math.hypot(nx, ny);
          if (d < 1 && d > 0.0001) {
            const push = (1 - d) * 0.45;
            const fx = (nx / d) * push * 146 * 0.5;
            const fy = (ny / d) * push * 92 * 0.5;
            a.x -= fx;
            a.y -= fy;
            b.x += fx;
            b.y += fy;
          }
        }
      }

      for (const e of edges) {
        const a = bySlug.get(e.sourceSlug);
        const b = bySlug.get(e.targetSlug);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 330) {
          const pull = (d - 330) * 0.004;
          const fx = (dx / d) * pull;
          const fy = (dy / d) * pull;
          a.x += fx;
          a.y += fy;
          b.x -= fx;
          b.y -= fy;
        }
      }

      for (const p of working) {
        p.x = Math.max(95, Math.min(GRAPH_VIEWBOX_WIDTH - 95, p.x));
        p.y = Math.max(55, Math.min(GRAPH_VIEWBOX_HEIGHT - 78, p.y));
      }
    }

    return working.map((p) => ({
      ...p,
      x: Math.round(p.x),
      y: Math.round(p.y),
    }));
  }, [nodes, edges]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    positionedNodes.forEach((n) => map.set(n.slug, n));
    return map;
  }, [positionedNodes]);

  // D3 SVG, Simulation, Zoom & Highlight Control Refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const updateVisualStateRef = useRef<(() => void) | null>(null);
  const focusNodeRef = useRef<((slug: string) => void) | null>(null);
  const resetFocusRef = useRef<(() => void) | null>(null);
  const zoomByRef = useRef<((factor: number) => void) | null>(null);
  const hadActiveNodeRef = useRef<boolean>(false);

  // Nodes filtered by search and type
  const visibleSlugs = useMemo(() => {
    const set = new Set<string>();
    const query = searchQuery.trim().toLowerCase();

    positionedNodes.forEach((n) => {
      const matchesType = selectedType === 'all' || n.entityType === selectedType;
      const matchesSearch =
        !query ||
        n.name.toLowerCase().includes(query) ||
        (n.sanskritName && n.sanskritName.includes(query)) ||
        n.tags.some((t) => t.toLowerCase().includes(query)) ||
        n.summary.toLowerCase().includes(query);

      if (matchesType && matchesSearch) {
        set.add(n.slug);
      }
    });

    return set;
  }, [positionedNodes, searchQuery, selectedType]);

  // Active neighborhood (1-hop connected nodes)
  const activeNeighborhoodSlugs = useMemo(() => {
    if (!activeNode) return null;
    const set = new Set<string>([activeNode.slug]);
    edges.forEach((e) => {
      if (e.sourceSlug === activeNode.slug) set.add(e.targetSlug);
      if (e.targetSlug === activeNode.slug) set.add(e.sourceSlug);
    });
    return set;
  }, [activeNode, edges]);

  // Active node's direct edges and directional neighbors
  const activeNodeEdges = useMemo(() => {
    if (!activeNode) return { outgoing: [], incoming: [] };
    return {
      outgoing: edges.filter((e) => e.sourceSlug === activeNode.slug),
      incoming: edges.filter((e) => e.targetSlug === activeNode.slug),
    };
  }, [activeNode, edges]);

  const outgoingNeighborSlugs = useMemo(() => {
    const set = new Set<string>();
    activeNodeEdges.outgoing.forEach((e) => set.add(e.targetSlug));
    return set;
  }, [activeNodeEdges]);

  const incomingNeighborSlugs = useMemo(() => {
    const set = new Set<string>();
    activeNodeEdges.incoming.forEach((e) => set.add(e.sourceSlug));
    return set;
  }, [activeNodeEdges]);

  // Group parallel/opposing edges between the same pair so arrows never overlap
  const edgePairIndexMap = useMemo(() => {
    const perPairEdges = new Map<string, KnowledgeEdgeDTO[]>();
    edges.forEach((e) => {
      const key = [e.sourceSlug, e.targetSlug].sort().join('::');
      if (!perPairEdges.has(key)) perPairEdges.set(key, []);
      perPairEdges.get(key)!.push(e);
    });
    const offsets = new Map<string, number>();
    perPairEdges.forEach((list) => {
      list.forEach((e, idx) => {
        const edgeKey = `${e.sourceSlug}->${e.targetSlug}->${e.relationship}`;
        if (list.length === 1) {
          offsets.set(edgeKey, 0);
        } else {
          offsets.set(edgeKey, (idx - (list.length - 1) / 2) * 28);
        }
      });
    });
    return offsets;
  }, [edges]);

  // Live state refs read inside D3 tick & visual highlight callbacks without restarting simulation
  const liveVisualRef = useRef({
    activeSlug: null as string | null,
    visibleSlugs: new Set<string>(),
    activeNeighborhoodSlugs: null as Set<string> | null,
    outgoingNeighborSlugs: new Set<string>(),
    incomingNeighborSlugs: new Set<string>(),
  });

  liveVisualRef.current = {
    activeSlug: activeNode?.slug ?? null,
    visibleSlugs,
    activeNeighborhoodSlugs,
    outgoingNeighborSlugs,
    incomingNeighborSlugs,
  };

  // Initialize D3 v7 force-directed simulation, elastic drag, underwater drift, and smooth zoom
  useEffect(() => {
    if (loading || positionedNodes.length === 0) return;
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    // SVG Definitions (Glow filter + crisp user-space arrowheads)
    const defs = svg.append('defs');
    const glowFilter = defs
      .append('filter')
      .attr('id', 'selected-node-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');
    glowFilter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'coloredBlur');
    const feMerge = glowFilter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    const appendArrowMarker = (id: string, width: number, height: number, refX: number, fill: string) => {
      defs
        .append('marker')
        .attr('id', id)
        .attr('markerUnits', 'userSpaceOnUse')
        .attr('markerWidth', width)
        .attr('markerHeight', height)
        .attr('refX', refX)
        .attr('refY', height / 2)
        .attr('orient', 'auto')
        .append('polygon')
        .attr('points', `0 0, ${width} ${height / 2}, 0 ${height}`)
        .attr('fill', fill);
    };

    appendArrowMarker('arrowhead-default', 8, 6, 7, 'rgba(212, 175, 55, 0.45)');
    appendArrowMarker('arrowhead-outgoing', 10, 8, 9, '#F2D675');
    appendArrowMarker('arrowhead-incoming', 10, 8, 9, '#4fd1c5');

    const g = svg.append('g').attr('class', 'graph-viewport');

    // D3 Zoom behavior (supports mouse pan, wheel zoom, touch pan, and mobile pinch-to-zoom)
    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });

    svg.call(zoomBehavior);

    const simNodes: SimNode[] = positionedNodes.map((n) => ({
      ...n,
      x: n.x,
      y: n.y,
      radius: getNodeRadius(n.entityType),
    }));
    const simNodeBySlug = new Map<string, SimNode>();
    simNodes.forEach((n) => simNodeBySlug.set(n.slug, n));

    const simLinks: SimLink[] = edges
      .filter((e) => simNodeBySlug.has(e.sourceSlug) && simNodeBySlug.has(e.targetSlug))
      .map((e) => {
        const edgeKey = `${e.sourceSlug}->${e.targetSlug}->${e.relationship}`;
        return {
          source: e.sourceSlug,
          target: e.targetSlug,
          edge: e,
          sourceSlug: e.sourceSlug,
          targetSlug: e.targetSlug,
          curveOffset: edgePairIndexMap.get(edgeKey) || 0,
        };
      });

    // D3 Force Simulation tuned for fluid, water/jelly-like springy motion
    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .velocityDecay(0.22)
      .alphaDecay(0.01)
      .alphaTarget(0.015)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.slug)
          .distance(140)
          .strength(0.25)
      )
      .force('charge', d3.forceManyBody<SimNode>().strength(-420))
      .force('collision', d3.forceCollide<SimNode>().radius(42).strength(0.35))
      .force('x', d3.forceX<SimNode>(GRAPH_CENTER_X).strength(0.04))
      .force('y', d3.forceY<SimNode>(GRAPH_CENTER_Y).strength(0.04));

    // Pre-settle slightly so initial view opens harmoniously, then float gently
    for (let i = 0; i < 65; i++) {
      simulation.tick();
    }
    simulation.alpha(0.22).alphaTarget(0.015).restart();

    // Edges Layer
    const edgesLayer = g
      .append('g')
      .attr('class', 'edges-layer')
      .style('pointer-events', 'none');

    const linkGroupSel = edgesLayer
      .selectAll<SVGGElement, SimLink>('g.edge-item')
      .data(simLinks, (d) => `${d.sourceSlug}->${d.targetSlug}->${d.edge.relationship}`)
      .join('g')
      .attr('class', 'edge-item');

    linkGroupSel
      .append('title')
      .text((d) => {
        const sName = simNodeBySlug.get(d.sourceSlug)?.name || d.sourceSlug;
        const tName = simNodeBySlug.get(d.targetSlug)?.name || d.targetSlug;
        return `${sName} —[${formatRelationshipLabel(d.edge.relationship)}]→ ${tName}`;
      });

    linkGroupSel.each(function (d) {
      const grp = d3.select(this);
      const dash = d.edge.relationship === 'critiques' ? '5,4' : null;
      if (d.curveOffset === 0) {
        grp.append('line').attr('class', 'edge-stroke').attr('stroke-dasharray', dash);
      } else {
        grp.append('path').attr('class', 'edge-stroke').attr('fill', 'none').attr('stroke-dasharray', dash);
      }

      const relLabel = formatRelationshipLabel(d.edge.relationship);
      const pillWidth = Math.max(58, relLabel.length * 5.8 + 14);
      const pill = grp
        .append('g')
        .attr('class', 'edge-label-pill')
        .style('pointer-events', 'none')
        .style('display', 'none');
      pill
        .append('rect')
        .attr('x', -pillWidth / 2)
        .attr('y', -9)
        .attr('width', pillWidth)
        .attr('height', 18)
        .attr('rx', 9)
        .attr('fill', 'rgba(13, 11, 8, 0.92)')
        .attr('stroke-width', 1);
      pill
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '3.5')
        .attr('font-size', 9.5)
        .attr('font-weight', 600)
        .attr('font-family', 'var(--font-sans)')
        .text(relLabel);
    });

    // Nodes Layer
    const nodesLayer = g.append('g').attr('class', 'nodes-layer');

    const dragBehavior = d3
      .drag<SVGGElement, SimNode>()
      .clickDistance(6)
      .on('start', (event, d) => {
        if (event.sourceEvent) event.sourceEvent.stopPropagation();
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        if (event.sourceEvent) event.sourceEvent.stopPropagation();
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (event.sourceEvent) event.sourceEvent.stopPropagation();
        if (!event.active) simulation.alphaTarget(0.015);
        d.fx = null;
        d.fy = null;
      });

    const nodeSel = nodesLayer
      .selectAll<SVGGElement, SimNode>('g.node-item')
      .data(simNodes, (d) => d.slug)
      .join('g')
      .attr('class', 'node-item')
      .attr('tabindex', 0)
      .attr('role', 'button')
      .attr('aria-label', (d) => {
        const cfg = TYPE_CONFIG[d.entityType] || TYPE_CONFIG.concept;
        return `${d.name}, ${cfg.label}. Click or press Enter to inspect relationships.`;
      })
      .style('cursor', 'pointer')
      .style('outline', 'none')
      .style('transition', 'opacity 0.2s ease-in-out')
      .call(dragBehavior);

    nodeSel
      .append('title')
      .text((d) => `${d.name} (${d.sanskritName || d.entityType}) — Click to inspect or drag`);

    // Generous transparent hit area for desktop click & mobile tap
    nodeSel
      .append('circle')
      .attr('r', (d) => d.radius + 7)
      .attr('fill', 'transparent')
      .attr('stroke', 'none');

    // Neighbor highlight ring
    nodeSel
      .append('circle')
      .attr('class', 'node-neighbor-ring')
      .attr('r', (d) => d.radius + 5)
      .attr('fill', 'none')
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .style('display', 'none');

    // Selected node rotating outer halo
    const activeHalo = nodeSel
      .append('circle')
      .attr('class', 'node-active-halo')
      .attr('r', (d) => d.radius + 10)
      .attr('fill', 'rgba(245, 158, 11, 0.14)')
      .attr('stroke', '#F59E0B')
      .attr('stroke-width', 2.5)
      .attr('stroke-dasharray', '4,3')
      .attr('opacity', 0.95)
      .style('display', 'none');

    activeHalo
      .append('animateTransform')
      .attr('attributeName', 'transform')
      .attr('type', 'rotate')
      .attr('from', '0')
      .attr('to', '360')
      .attr('dur', '14s')
      .attr('repeatCount', 'indefinite');

    // Main node circle
    nodeSel
      .append('circle')
      .attr('class', 'node-main-circle')
      .attr('r', (d) => d.radius);

    // Node emoji icon
    nodeSel
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '5')
      .attr('font-size', (d) => (d.radius > 20 ? 14 : 11))
      .style('pointer-events', 'none')
      .style('user-select', 'none')
      .text((d) => (TYPE_CONFIG[d.entityType] || TYPE_CONFIG.concept).icon);

    // English name label
    nodeSel
      .append('text')
      .attr('class', 'node-name-label')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => d.radius + 14)
      .attr('font-size', 11.5)
      .attr('font-family', 'var(--font-sans)')
      .style('user-select', 'none')
      .style('pointer-events', 'none')
      .style('paint-order', 'stroke fill')
      .style('stroke', 'rgba(13, 11, 8, 0.96)')
      .style('stroke-width', '4px')
      .style('stroke-linejoin', 'round')
      .style('text-shadow', '0 1px 4px rgba(0,0,0,0.95)')
      .text((d) => d.name);

    // Sanskrit label subtitle
    nodeSel
      .filter((d) => Boolean(d.sanskritName))
      .append('text')
      .attr('class', 'node-sanskrit-label')
      .attr('text-anchor', 'middle')
      .attr('dy', (d) => d.radius + 26)
      .attr('font-size', 9.5)
      .attr('font-family', 'var(--font-serif)')
      .style('user-select', 'none')
      .style('pointer-events', 'none')
      .style('paint-order', 'stroke fill')
      .style('stroke', 'rgba(13, 11, 8, 0.96)')
      .style('stroke-width', '3px')
      .style('stroke-linejoin', 'round')
      .style('text-shadow', '0 1px 3px rgba(0,0,0,0.9)')
      .text((d) => d.sanskritName || '');

    // Node click & keyboard selection
    nodeSel.on('click', (event, d) => {
      event.stopPropagation();
      setActiveNode(d);
    });

    nodeSel.on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setActiveNode(d);
      }
    });

    const updatePositions = () => {
      const { activeSlug, activeNeighborhoodSlugs: nbSlugs } = liveVisualRef.current;

      nodeSel.attr('transform', (d) => `translate(${d.x},${d.y})`);

      linkGroupSel.each(function (d) {
        const s = d.source as SimNode;
        const t = d.target as SimNode;
        const sIsSelected = activeSlug === s.slug;
        const tIsSelected = activeSlug === t.slug;
        const tIsNeighbor = nbSlugs?.has(t.slug) ?? false;
        const startPad = s.radius + (sIsSelected ? 6 : 2);
        const endPad = t.radius + (tIsSelected ? 9 : tIsNeighbor ? 7 : 4);

        const geom = computeEdgeGeometry(s.x, s.y, t.x, t.y, startPad, endPad, d.curveOffset);
        const grp = d3.select(this);
        if (!geom) {
          grp.select('.edge-stroke').attr('visibility', 'hidden');
          grp.select('.edge-label-pill').style('display', 'none');
          return;
        }
        grp.select('.edge-stroke').attr('visibility', 'visible');
        if (d.curveOffset === 0) {
          grp
            .select('line.edge-stroke')
            .attr('x1', geom.x1)
            .attr('y1', geom.y1)
            .attr('x2', geom.x2)
            .attr('y2', geom.y2);
        } else {
          grp
            .select('path.edge-stroke')
            .attr('d', `M ${geom.x1} ${geom.y1} Q ${geom.midX} ${geom.midY} ${geom.x2} ${geom.y2}`);
        }
        grp
          .select('.edge-label-pill')
          .attr('transform', `translate(${geom.labelX}, ${geom.labelY})`);
      });
    };

    const updateVisualState = () => {
      const {
        activeSlug,
        visibleSlugs: vSlugs,
        activeNeighborhoodSlugs: nbSlugs,
        outgoingNeighborSlugs: outSlugs,
        incomingNeighborSlugs: inSlugs,
      } = liveVisualRef.current;

      // Sort & raise active edges on top
      linkGroupSel
        .sort((a, b) => {
          const aAct = activeSlug && (a.sourceSlug === activeSlug || a.targetSlug === activeSlug) ? 1 : 0;
          const bAct = activeSlug && (b.sourceSlug === activeSlug || b.targetSlug === activeSlug) ? 1 : 0;
          return aAct - bAct;
        })
        .each(function (d) {
          const grp = d3.select(this);
          const isOutgoing = activeSlug === d.sourceSlug;
          const isIncoming = activeSlug === d.targetSlug;
          const isConnected = isOutgoing || isIncoming;
          const bothVisible = vSlugs.has(d.sourceSlug) && vSlugs.has(d.targetSlug);

          let strokeColor = 'rgba(212, 175, 55, 0.24)';
          let strokeWidth = 1.3;
          let markerId = 'url(#arrowhead-default)';
          let edgeOpacity = bothVisible ? 0.85 : 0.1;

          if (activeSlug) {
            if (isOutgoing) {
              strokeColor = '#F2D675';
              strokeWidth = 2.4;
              markerId = 'url(#arrowhead-outgoing)';
              edgeOpacity = 1;
            } else if (isIncoming) {
              strokeColor = '#4fd1c5';
              strokeWidth = 2.4;
              markerId = 'url(#arrowhead-incoming)';
              edgeOpacity = 1;
            } else {
              edgeOpacity = 0.08;
            }
          }

          grp.attr('opacity', edgeOpacity);
          grp
            .select('.edge-stroke')
            .attr('stroke', strokeColor)
            .attr('stroke-width', strokeWidth)
            .attr('marker-end', markerId);

          const pill = grp.select('.edge-label-pill');
          if (isConnected) {
            pill.style('display', 'inline');
            pill
              .select('rect')
              .attr('stroke', isOutgoing ? 'rgba(242, 214, 117, 0.65)' : 'rgba(79, 209, 197, 0.65)');
            pill.select('text').attr('fill', isOutgoing ? '#F2D675' : '#4fd1c5');
          } else {
            pill.style('display', 'none');
          }
        });

      // Sort & raise neighbor and selected nodes on top
      nodeSel
        .sort((a, b) => {
          const rank = (n: SimNode) => {
            if (activeSlug === n.slug) return 3;
            if (nbSlugs?.has(n.slug)) return 2;
            if (vSlugs.has(n.slug)) return 1;
            return 0;
          };
          return rank(a) - rank(b);
        })
        .each(function (d) {
          const grp = d3.select(this);
          const cfg = TYPE_CONFIG[d.entityType] || TYPE_CONFIG.concept;
          const isVisible = vSlugs.has(d.slug);
          const isSelected = activeSlug === d.slug;
          const isOutTarget = outSlugs.has(d.slug);
          const isInSource = inSlugs.has(d.slug);
          const isNeighbor = isOutTarget || isInSource;
          const neighborRingColor = isOutTarget && !isInSource ? '#F2D675' : '#4fd1c5';

          let opacity = 1;
          if (activeSlug) {
            if (isSelected || isNeighbor) {
              opacity = 1;
            } else {
              opacity = isVisible ? 0.22 : 0.12;
            }
          } else if (!isVisible) {
            opacity = 0.14;
          }

          grp.attr('opacity', opacity);

          grp
            .select('.node-neighbor-ring')
            .style('display', !isSelected && isNeighbor ? 'inline' : 'none')
            .attr('stroke', neighborRingColor);

          grp.select('.node-active-halo').style('display', isSelected ? 'inline' : 'none');

          grp
            .select('.node-main-circle')
            .attr('fill', isSelected ? cfg.color : '#16130E')
            .attr('stroke', isSelected ? '#F2D675' : isNeighbor ? neighborRingColor : cfg.color)
            .attr('stroke-width', isSelected ? 3.5 : isNeighbor ? 2.5 : 2)
            .attr('filter', isSelected ? 'url(#selected-node-glow)' : 'drop-shadow(0 2px 8px rgba(0,0,0,0.7))');

          grp
            .select('.node-name-label')
            .attr('fill', isSelected ? '#F2D675' : isNeighbor ? '#FFFFFF' : 'var(--text-vellum)')
            .attr('font-weight', isSelected ? 700 : isNeighbor ? 600 : 500);

          grp
            .select('.node-sanskrit-label')
            .attr(
              'fill',
              isSelected ? '#F2D675' : isNeighbor ? 'rgba(242, 214, 117, 0.9)' : 'rgba(212, 175, 55, 0.72)'
            );
        });

      updatePositions();
    };

    const fitGraph = (animate: boolean) => {
      if (simNodes.length === 0) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      simNodes.forEach((d) => {
        minX = Math.min(minX, d.x - d.radius - 50);
        maxX = Math.max(maxX, d.x + d.radius + 50);
        minY = Math.min(minY, d.y - d.radius - 20);
        maxY = Math.max(maxY, d.y + d.radius + 45);
      });

      const gw = Math.max(100, maxX - minX);
      const gh = Math.max(100, maxY - minY);
      const pad = 36;
      const scale = Math.max(
        0.35,
        Math.min(1.25, Math.min(GRAPH_VIEWBOX_WIDTH / (gw + pad * 2), GRAPH_VIEWBOX_HEIGHT / (gh + pad * 2)))
      );
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const tx = GRAPH_CENTER_X - cx * scale;
      const ty = GRAPH_CENTER_Y - cy * scale;
      const targetTransform = d3.zoomIdentity.translate(tx, ty).scale(scale);

      if (animate) {
        svg
          .transition()
          .duration(750)
          .ease(d3.easeCubicInOut)
          .call(zoomBehavior.transform, targetTransform);
      } else {
        svg.call(zoomBehavior.transform, targetTransform);
      }
    };

    // Subtle ambient underwater drift per tick so nodes float smoothly even at rest
    simulation.on('tick', () => {
      const t = performance.now() * 0.0012;
      for (let idx = 0; idx < simNodes.length; idx++) {
        const n = simNodes[idx];
        if (n.fx == null && n.fy == null) {
          n.vx = (n.vx || 0) + Math.sin(t + idx * 1.37) * 0.022;
          n.vy = (n.vy || 0) + Math.cos(t * 0.88 + idx * 1.91) * 0.022;
        }
      }
      updatePositions();
    });

    updateVisualStateRef.current = updateVisualState;

    focusNodeRef.current = (slug: string) => {
      const target = simNodeBySlug.get(slug);
      if (!target) return;
      const currentTransform = d3.zoomTransform(svgEl);
      const targetScale = Math.max(currentTransform.k, 1.15);
      const clampedScale = Math.min(1.65, targetScale);
      const tx = GRAPH_CENTER_X - target.x * clampedScale;
      const ty = GRAPH_CENTER_Y - target.y * clampedScale;

      simulation.alpha(0.18).alphaTarget(0.015).restart();
      svg
        .transition()
        .duration(750)
        .ease(d3.easeCubicInOut)
        .call(zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(clampedScale));
    };

    resetFocusRef.current = () => {
      simulation.alpha(0.16).alphaTarget(0.015).restart();
      fitGraph(true);
    };

    zoomByRef.current = (factor: number) => {
      svg
        .transition()
        .duration(320)
        .ease(d3.easeCubicInOut)
        .call(zoomBehavior.scaleBy, factor);
    };

    updateVisualState();
    fitGraph(false);

    return () => {
      simulation.stop();
      svg.on('.zoom', null);
      updateVisualStateRef.current = null;
      focusNodeRef.current = null;
      resetFocusRef.current = null;
      zoomByRef.current = null;
    };
  }, [loading, positionedNodes, edges, edgePairIndexMap]);

  // Update node/edge highlighting instantaneously on filter/search/selection change
  useEffect(() => {
    updateVisualStateRef.current?.();
  }, [activeNode, visibleSlugs, activeNeighborhoodSlugs, outgoingNeighborSlugs, incomingNeighborSlugs]);

  // Smooth 750ms cubic focus transition when selecting or closing a node
  useEffect(() => {
    if (activeNode) {
      hadActiveNodeRef.current = true;
      focusNodeRef.current?.(activeNode.slug);
    } else if (hadActiveNodeRef.current) {
      hadActiveNodeRef.current = false;
      resetFocusRef.current?.();
    }
  }, [activeNode]);

  

  if (loading) {
    return (
      <div className="temple-container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <span style={{ fontSize: '3rem' }}>🕸️</span>
        <h2
          style={{ fontFamily: 'var(--font-serif)', marginTop: '1rem' }}
          className="gold-gradient-text"
        >
          Unfolding Vedic Knowledge Graph...
        </h2>
        <p style={{ color: 'var(--text-dust)', marginTop: '0.5rem' }}>
          Mapping ontologies, texts, traditions, and semantic bridges
        </p>
      </div>
    );
  }

  return (
    <div className="graph-page-container">
      {/* Header Section with Inline Back Button on Same Row */}
      <section className="graph-hero-section">
        <div className="graph-title-row">
          <Link href="/" className="graph-header-back" title="Back to Sanctum" aria-label="Back to Sanctum">
            <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>←</span>
          </Link>
          <h1 className="gold-gradient-text graph-hero-title">
            The Vedic Knowledge Graph
          </h1>
          <div className="graph-title-spacer" aria-hidden="true" />
        </div>
        <p className="graph-hero-desc">
          Explore the connections between classical Indian philosophy, doctrines, sacred texts, the six Darshanas, and great sages through an interconnected Vedic knowledge graph.
        </p>
      </section>

      {/* Status / Offline Banner */}
      {errorMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '6px',
            background: errorMsg.includes('offline mode')
              ? 'rgba(212, 175, 55, 0.1)'
              : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${
              errorMsg.includes('offline mode')
                ? 'rgba(212, 175, 55, 0.35)'
                : 'rgba(239, 68, 68, 0.3)'
            }`,
            color: errorMsg.includes('offline mode') ? 'var(--gold-radiance)' : '#fca5a5',
            marginBottom: '1.5rem',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{errorMsg.includes('offline mode') ? '✨' : '⚠️'} {errorMsg}</span>
          <button
            onClick={() => setErrorMsg(null)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-dust)',
              cursor: 'pointer',
              fontSize: '0.9rem',
              marginLeft: '1rem',
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Statistics Bar */}
      {statistics && (
        <div className="graph-stats-grid">
          <div className="temple-card graph-stat-card">
            <div className="graph-stat-val" style={{ color: 'var(--gold-radiance)' }}>
              {statistics.totalNodes}
            </div>
            <div className="graph-stat-lbl">
              Philosophical Nodes
            </div>
          </div>
          <div className="temple-card graph-stat-card">
            <div className="graph-stat-val" style={{ color: '#4fd1c5' }}>
              {statistics.totalEdges}
            </div>
            <div className="graph-stat-lbl">
              Semantic Edges
            </div>
          </div>
          <div className="temple-card graph-stat-card">
            <div className="graph-stat-val" style={{ color: '#C46B3A' }}>
              {statistics.entityTypeCounts.tradition || 0}
            </div>
            <div className="graph-stat-lbl">
              Darshanas (Schools)
            </div>
          </div>
          <div className="temple-card graph-stat-card">
            <div className="graph-stat-val" style={{ color: '#7B68EE' }}>
              {statistics.entityTypeCounts.concept || 0}
            </div>
            <div className="graph-stat-lbl">
              Doctrines (Tattvas)
            </div>
          </div>
          <div className="temple-card graph-stat-card">
            <div className="graph-stat-val" style={{ color: '#D4AF37' }}>
              {statistics.entityTypeCounts.text || 0}
            </div>
            <div className="graph-stat-lbl">
              Canonical Texts
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="graph-filter-container">
        {/* Category Filter Pills (Desktop and Laptop Only) */}
        <div className="graph-filter-pills graph-filter-desktop-pills" role="tablist" aria-label="Category Filters">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`graph-filter-pill ${selectedType === 'all' ? 'active' : ''}`}
            style={{
              borderColor: selectedType === 'all' ? 'rgba(242, 214, 117, 0.4)' : 'rgba(212, 175, 55, 0.16)',
              background: selectedType === 'all' ? 'rgba(242, 214, 117, 0.12)' : 'rgba(13, 11, 8, 0.45)',
              color: selectedType === 'all' ? '#F2DFA0' : 'var(--text-vellum)',
            }}
          >
            <span>All Entities ({nodes.length || 35})</span>
          </button>
          {(Object.keys(TYPE_CONFIG) as GraphEntityType[]).map((t) => {
            const isSelected = selectedType === t;
            const cfg = TYPE_CONFIG[t];
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`graph-filter-pill ${isSelected ? 'active' : ''}`}
                style={{
                  borderColor: isSelected ? cfg.softBorder : 'rgba(212, 175, 55, 0.16)',
                  background: isSelected ? cfg.bg : 'rgba(13, 11, 8, 0.45)',
                  color: isSelected ? cfg.softText : 'var(--text-vellum)',
                }}
              >
                <span>{cfg.icon}</span> <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

        {/* Compact Responsive Dropdown Selector (Mobile Only) */}
        <div className="graph-filter-mobile-wrap">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="graph-filter-mobile-select"
            aria-label="Filter entities by category"
          >
            <option value="all" className="graph-dropdown-option">
              All Entities ({nodes.length || 35})
            </option>
            {(Object.keys(TYPE_CONFIG) as GraphEntityType[]).map((t) => {
              const cfg = TYPE_CONFIG[t];
              return (
                <option key={t} value={t} className="graph-dropdown-option">
                  {cfg.icon} {cfg.label}
                </option>
              );
            })}
          </select>
        </div>

        {/* Search Input Container */}
        <div className="graph-search-container">
          <span className="graph-search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            placeholder="Search concepts, texts, sages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="graph-search-input"
            aria-label="Search knowledge graph"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="graph-search-clear"
              title="Clear search"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Graph Visualization & Drawer Container */}
      <div className={`graph-workspace-grid ${activeNode ? 'with-drawer' : ''}`}>
        {/* Visual SVG Canvas Card */}
        <div className="temple-card graph-canvas-card">
          <div className="graph-svg-stage">
            {/* Canvas Controls Overlay */}
            <div className="graph-canvas-controls">
              <button
                type="button"
                onClick={() => zoomByRef.current?.(1.25)}
                title="Zoom In"
                aria-label="Zoom In"
                className="graph-canvas-btn"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => zoomByRef.current?.(0.8)}
                title="Zoom Out"
                aria-label="Zoom Out"
                className="graph-canvas-btn"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => resetFocusRef.current?.()}
                title="Reset View"
                aria-label="Reset View"
                className="graph-canvas-btn"
              >
                ⟲
              </button>
            </div>

            {/* SVG Graph View (D3 v7 force-directed simulation, elastic drag & zoom) */}
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              viewBox={`0 0 ${GRAPH_VIEWBOX_WIDTH} ${GRAPH_VIEWBOX_HEIGHT}`}
              preserveAspectRatio="xMidYMid meet"
              className="graph-svg-canvas"
              style={{
                cursor: 'grab',
                userSelect: 'none',
                touchAction: 'none',
              }}
            />
          </div>

          {/* Bottom Legend Bar */}
          <div className="graph-legend-overlay">
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {(Object.keys(TYPE_CONFIG) as GraphEntityType[]).map((t) => (
                <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '50%',
                      background: TYPE_CONFIG[t].color,
                    }}
                  />
                  <span style={{ color: 'var(--text-dust)' }}>{TYPE_CONFIG[t].label}</span>
                </div>
              ))}
              {activeNode && (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#F2D675', fontWeight: 600 }}>
                    <span>→ Outgoing</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#4fd1c5', fontWeight: 600 }}>
                    <span>← Incoming</span>
                  </div>
                </>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--gold-radiance)',
                fontWeight: 600,
              }}
            >
              <span>🖐️</span>
              <span>Click a node to inspect • Drag a node to pull cluster • Scroll or pinch to zoom</span>
            </div>
          </div>
        </div>

        {/* Right-Side Sanctum Detail Panel (hidden until a node is clicked) */}
        {activeNode && (
          <aside className="temple-card graph-detail-drawer" aria-label="Node Details Panel">
            {/* Drawer Top Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem',
                gap: '0.75rem',
              }}
            >
              <div>
                <span
                  className="badge"
                  style={{
                    borderColor: TYPE_CONFIG[activeNode.entityType]?.color || 'var(--gold-sacred)',
                    color: TYPE_CONFIG[activeNode.entityType]?.color || 'var(--gold-radiance)',
                    marginBottom: '0.35rem',
                  }}
                >
                  {TYPE_CONFIG[activeNode.entityType]?.icon}{' '}
                  {TYPE_CONFIG[activeNode.entityType]?.label}
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.45rem',
                    margin: '0.35rem 0 0',
                    color: 'var(--text-vellum)',
                  }}
                >
                  {activeNode.name}
                </h3>
                {activeNode.sanskritName && (
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.1rem',
                      color: 'var(--gold-radiance)',
                      marginTop: '0.2rem',
                    }}
                  >
                    {activeNode.sanskritName}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveNode(null)}
                title="Close panel"
                aria-label="Close node details"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-dust)',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  padding: '0.25rem 0.4rem',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            {/* Era Badge if present */}
            {activeNode.era && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-dust)', marginBottom: '1rem' }}>
                ⏳ <strong>Historical Era:</strong> {activeNode.era}
              </div>
            )}

            {/* Summary */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--gold-radiance)',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  marginBottom: '0.3rem',
                }}
              >
                Shastric Summary
              </div>
              <p
                style={{
                  color: 'var(--text-vellum)',
                  fontSize: '0.9rem',
                  lineHeight: '1.6',
                  margin: 0,
                }}
              >
                {activeNode.summary}
              </p>
            </div>

            {/* Deep Description */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--gold-radiance)',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  marginBottom: '0.3rem',
                }}
              >
                Philosophical Exposition
              </div>
              <p
                style={{
                  color: 'var(--text-dust)',
                  fontSize: '0.85rem',
                  lineHeight: '1.6',
                  margin: 0,
                }}
              >
                {activeNode.description}
              </p>
            </div>

            {/* Primary Sources */}
            {activeNode.primarySources && activeNode.primarySources.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--gold-radiance)',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    letterSpacing: '0.05em',
                    marginBottom: '0.4rem',
                  }}
                >
                  Primary Canonical Citations
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {activeNode.primarySources.map((src) => (
                    <span
                      key={src}
                      style={{
                        background: 'rgba(13, 11, 8, 0.6)',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        color: 'var(--gold-radiance)',
                        padding: '0.25rem 0.55rem',
                        borderRadius: '4px',
                        fontSize: '0.78rem',
                      }}
                    >
                      📖 {src}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Semantic Relationships */}
            <div style={{ marginBottom: '0.5rem' }}>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--gold-radiance)',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  letterSpacing: '0.05em',
                  marginBottom: '0.5rem',
                }}
              >
                Connected Relationships
              </div>

              {/* Outgoing */}
              {activeNodeEdges.outgoing.length > 0 && (
                <div style={{ marginBottom: '0.75rem' }}>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-dust)',
                      marginBottom: '0.25rem',
                    }}
                  >
                    Outgoing Connections ({activeNodeEdges.outgoing.length}):
                  </div>
                  {activeNodeEdges.outgoing.map((e) => {
                    const targetNode = nodeMap.get(e.targetSlug);
                    return (
                      <button
                        key={e.targetSlug + e.relationship}
                        type="button"
                        onClick={() => targetNode && setActiveNode(targetNode)}
                        className="graph-drawer-connection"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          padding: '0.45rem 0.65rem',
                          background: 'rgba(13, 11, 8, 0.45)',
                          borderRadius: '4px',
                          marginBottom: '0.35rem',
                          cursor: 'pointer',
                          border: '1px solid rgba(212, 175, 55, 0.14)',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-vellum)' }}>
                          {targetNode?.name || e.targetSlug}
                        </span>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--gold-radiance)',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatRelationshipLabel(e.relationship)} →
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Incoming */}
              {activeNodeEdges.incoming.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--text-dust)',
                      marginBottom: '0.25rem',
                    }}
                  >
                    Incoming Connections ({activeNodeEdges.incoming.length}):
                  </div>
                  {activeNodeEdges.incoming.map((e) => {
                    const sourceNode = nodeMap.get(e.sourceSlug);
                    return (
                      <button
                        key={e.sourceSlug + e.relationship}
                        type="button"
                        onClick={() => sourceNode && setActiveNode(sourceNode)}
                        className="graph-drawer-connection"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.5rem',
                          padding: '0.45rem 0.65rem',
                          background: 'rgba(13, 11, 8, 0.45)',
                          borderRadius: '4px',
                          marginBottom: '0.35rem',
                          cursor: 'pointer',
                          border: '1px solid rgba(79, 209, 197, 0.16)',
                          textAlign: 'left',
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-vellum)' }}>
                          {sourceNode?.name || e.sourceSlug}
                        </span>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: '#4fd1c5',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          ← {formatRelationshipLabel(e.relationship)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeNodeEdges.outgoing.length === 0 && activeNodeEdges.incoming.length === 0 && (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-dust)', margin: 0 }}>
                  No direct edges recorded for this node.
                </p>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
