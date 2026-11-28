'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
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
  { label: string; color: string; bg: string; icon: string }
> = {
  concept: {
    label: 'Concepts',
    color: '#7B68EE',
    bg: 'rgba(123, 104, 238, 0.15)',
    icon: '💡',
  },
  text: {
    label: 'Canonical Texts',
    color: '#D4AF37',
    bg: 'rgba(212, 175, 55, 0.15)',
    icon: '📜',
  },
  tradition: {
    label: 'Schools (Darshanas)',
    color: '#C46B3A',
    bg: 'rgba(196, 107, 58, 0.15)',
    icon: '🏛️',
  },
  author: {
    label: 'Sages & Preceptors',
    color: '#E57373',
    bg: 'rgba(229, 115, 115, 0.15)',
    icon: '🧘',
  },
  practice: {
    label: 'Practices & Disciplines',
    color: '#3A9B8C',
    bg: 'rgba(58, 155, 140, 0.15)',
    icon: '🌿',
  },
};

interface PositionedNode extends KnowledgeNodeDTO {
  x: number;
  y: number;
}

const GRAPH_VIEWBOX_WIDTH = 1200;
const GRAPH_VIEWBOX_HEIGHT = 760;

function getNodeRadius(entityType: GraphEntityType): number {
  if (entityType === 'tradition') return 25;
  if (entityType === 'text') return 22;
  return 18;
}

function formatRelationshipLabel(rel: string): string {
  return rel.replace(/_/g, ' ');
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

  // Canvas Viewport Controls
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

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

  // Interactive Node Dragging & Canvas Panning State
  const svgRef = useRef<SVGSVGElement | null>(null);
  const viewportRef = useRef<SVGGElement | null>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggingNodeSlug, setDraggingNodeSlug] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const dragOffsetRef = useRef<{ offsetX: number; offsetY: number }>({ offsetX: 0, offsetY: 0 });
  const dragStartClientRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragCandidateRef = useRef<PositionedNode | null>(null);
  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    moved: boolean;
  }>({ clientX: 0, clientY: 0, panX: 0, panY: 0, moved: false });
  const hasDraggedRef = useRef<boolean>(false);

  // Convert client screen coordinates to the zoomed/panned graph coordinate space
  const getSvgCoords = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const target = viewportRef.current || svg;
    if (!svg || !target) return null;
    const ctm = target.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }, []);

  const handleNodeMouseDown = (e: React.MouseEvent, node: PositionedNode) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;

    const currentPos = nodePositions[node.slug] || nodeMap.get(node.slug) || node;
    dragOffsetRef.current = {
      offsetX: coords.x - currentPos.x,
      offsetY: coords.y - currentPos.y,
    };
    dragStartClientRef.current = { x: e.clientX, y: e.clientY };
    dragCandidateRef.current = node;
    hasDraggedRef.current = false;
    setDraggingNodeSlug(node.slug);
  };

  const handleNodeTouchStart = (e: React.TouchEvent, node: PositionedNode) => {
    if (e.touches.length !== 1) return;
    e.stopPropagation();
    const touch = e.touches[0];
    const coords = getSvgCoords(touch.clientX, touch.clientY);
    if (!coords) return;

    const currentPos = nodePositions[node.slug] || nodeMap.get(node.slug) || node;
    dragOffsetRef.current = {
      offsetX: coords.x - currentPos.x,
      offsetY: coords.y - currentPos.y,
    };
    dragStartClientRef.current = { x: touch.clientX, y: touch.clientY };
    dragCandidateRef.current = node;
    hasDraggedRef.current = false;
    setDraggingNodeSlug(node.slug);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (e.button !== 0 || draggingNodeSlug) return;
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    setIsPanning(true);
  };

  const handleCanvasTouchStart = (e: React.TouchEvent<SVGSVGElement>) => {
    if (e.touches.length !== 1 || draggingNodeSlug) return;
    const touch = e.touches[0];
    panStartRef.current = {
      clientX: touch.clientX,
      clientY: touch.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    setIsPanning(true);
  };

  // Window-level mouse and touch tracking: distinguishes click/tap (<6px) from drag (>=6px)
  useEffect(() => {
    if (!draggingNodeSlug) return;

    const DRAG_THRESHOLD_PX = 6;

    const updateDraggedNode = (clientX: number, clientY: number) => {
      const moveDist = Math.hypot(
        clientX - dragStartClientRef.current.x,
        clientY - dragStartClientRef.current.y
      );
      if (!hasDraggedRef.current && moveDist < DRAG_THRESHOLD_PX) {
        return;
      }
      const coords = getSvgCoords(clientX, clientY);
      if (!coords) return;
      const clampedX = Math.max(40, Math.min(GRAPH_VIEWBOX_WIDTH - 40, Math.round(coords.x - dragOffsetRef.current.offsetX)));
      const clampedY = Math.max(40, Math.min(GRAPH_VIEWBOX_HEIGHT - 45, Math.round(coords.y - dragOffsetRef.current.offsetY)));
      hasDraggedRef.current = true;
      setNodePositions((prev) => ({
        ...prev,
        [draggingNodeSlug]: { x: clampedX, y: clampedY },
      }));
    };

    const finishNodeInteraction = () => {
      if (!hasDraggedRef.current && dragCandidateRef.current) {
        setActiveNode(dragCandidateRef.current);
      }
      dragCandidateRef.current = null;
      setDraggingNodeSlug(null);
    };

    const onWindowMouseMove = (e: MouseEvent) => updateDraggedNode(e.clientX, e.clientY);
    const onWindowMouseUp = () => finishNodeInteraction();
    const onWindowTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      const moveDist = Math.hypot(
        touch.clientX - dragStartClientRef.current.x,
        touch.clientY - dragStartClientRef.current.y
      );
      if (moveDist >= DRAG_THRESHOLD_PX || hasDraggedRef.current) {
        e.preventDefault();
      }
      updateDraggedNode(touch.clientX, touch.clientY);
    };
    const onWindowTouchEnd = () => finishNodeInteraction();

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    window.addEventListener('touchend', onWindowTouchEnd);
    window.addEventListener('touchcancel', onWindowTouchEnd);

    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', onWindowTouchEnd);
      window.removeEventListener('touchcancel', onWindowTouchEnd);
    };
  }, [draggingNodeSlug, getSvgCoords]);

  // Window-level mouse and touch tracking for background canvas panning
  useEffect(() => {
    if (!isPanning) return;

    const updatePan = (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const deltaPxX = clientX - panStartRef.current.clientX;
      const deltaPxY = clientY - panStartRef.current.clientY;
      if (Math.hypot(deltaPxX, deltaPxY) < 6 && !panStartRef.current.moved) {
        return;
      }
      panStartRef.current.moved = true;

      const scaleX = GRAPH_VIEWBOX_WIDTH / rect.width;
      const scaleY = GRAPH_VIEWBOX_HEIGHT / rect.height;
      const svgScale = Math.max(scaleX, scaleY);

      setPan({
        x: Math.max(-450, Math.min(450, Math.round(panStartRef.current.panX + deltaPxX * svgScale))),
        y: Math.max(-320, Math.min(320, Math.round(panStartRef.current.panY + deltaPxY * svgScale))),
      });
    };

    const onWindowMouseMove = (e: MouseEvent) => updatePan(e.clientX, e.clientY);
    const onWindowMouseUp = () => setIsPanning(false);
    const onWindowTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      updatePan(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onWindowTouchEnd = () => setIsPanning(false);

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    window.addEventListener('touchmove', onWindowTouchMove, { passive: true });
    window.addEventListener('touchend', onWindowTouchEnd);

    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', onWindowTouchEnd);
    };
  }, [isPanning]);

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
    const counts = new Map<string, number>();
    const perPairEdges = new Map<string, KnowledgeEdgeDTO[]>();
    edges.forEach((e) => {
      const key = [e.sourceSlug, e.targetSlug].sort().join('::');
      counts.set(key, (counts.get(key) || 0) + 1);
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
            onClick={() => setSelectedType('all')}
            className={`graph-filter-pill ${selectedType === 'all' ? 'active' : ''}`}
            style={{
              borderColor: selectedType === 'all' ? 'var(--gold-radiance)' : 'rgba(212, 175, 55, 0.25)',
              background: selectedType === 'all' ? 'var(--gold-radiance)' : 'rgba(13, 11, 8, 0.65)',
              color: selectedType === 'all' ? '#0D0B08' : 'var(--text-vellum)',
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
                onClick={() => setSelectedType(t)}
                className={`graph-filter-pill ${isSelected ? 'active' : ''}`}
                style={{
                  borderColor: isSelected ? cfg.color : 'rgba(212, 175, 55, 0.25)',
                  background: isSelected ? cfg.color : 'rgba(13, 11, 8, 0.65)',
                  color: isSelected ? '#0D0B08' : 'var(--text-vellum)',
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
                onClick={() => setZoom((z) => Math.min(Number((z + 0.15).toFixed(2)), 2.2))}
                title="Zoom In"
                aria-label="Zoom In"
                className="graph-canvas-btn"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(Number((z - 0.15).toFixed(2)), 0.65))}
                title="Zoom Out"
                aria-label="Zoom Out"
                className="graph-canvas-btn"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setNodePositions({});
                }}
                title="Reset View & Node Positions"
                aria-label="Reset View and Node Positions"
                className="graph-canvas-btn"
              >
                ⟲
              </button>
            </div>

            {/* SVG Graph View */}
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              viewBox={`0 0 ${GRAPH_VIEWBOX_WIDTH} ${GRAPH_VIEWBOX_HEIGHT}`}
              preserveAspectRatio="xMidYMid meet"
              className="graph-svg-canvas"
              style={{
                cursor: draggingNodeSlug || isPanning ? 'grabbing' : 'grab',
                userSelect: 'none',
                touchAction: draggingNodeSlug || isPanning ? 'none' : 'pan-y',
              }}
              onMouseDown={handleCanvasMouseDown}
              onTouchStart={handleCanvasTouchStart}
            >
              <defs>
                {/* Glow filter for selected node */}
                <filter id="selected-node-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Crisp user-space arrow markers anchored accurately to target perimeter */}
                <marker
                  id="arrowhead-default"
                  markerUnits="userSpaceOnUse"
                  markerWidth="8"
                  markerHeight="6"
                  refX="7"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 8 3, 0 6" fill="rgba(212, 175, 55, 0.45)" />
                </marker>
                <marker
                  id="arrowhead-outgoing"
                  markerUnits="userSpaceOnUse"
                  markerWidth="10"
                  markerHeight="8"
                  refX="9"
                  refY="4"
                  orient="auto"
                >
                  <polygon points="0 0, 10 4, 0 8" fill="#F2D675" />
                </marker>
                <marker
                  id="arrowhead-incoming"
                  markerUnits="userSpaceOnUse"
                  markerWidth="10"
                  markerHeight="8"
                  refX="9"
                  refY="4"
                  orient="auto"
                >
                  <polygon points="0 0, 10 4, 0 8" fill="#4fd1c5" />
                </marker>
              </defs>

              <g
                ref={viewportRef}
                transform={`translate(${GRAPH_VIEWBOX_WIDTH / 2 + pan.x}, ${GRAPH_VIEWBOX_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-GRAPH_VIEWBOX_WIDTH / 2}, ${-GRAPH_VIEWBOX_HEIGHT / 2})`}
              >
                {/* Connecting Edges (dimmed/background edges first, active edges on top) */}
                <g className="edges-layer" style={{ pointerEvents: 'none' }}>
                  {[...edges]
                    .sort((a, b) => {
                      const aActive =
                        activeNode &&
                        (a.sourceSlug === activeNode.slug || a.targetSlug === activeNode.slug)
                          ? 1
                          : 0;
                      const bActive =
                        activeNode &&
                        (b.sourceSlug === activeNode.slug || b.targetSlug === activeNode.slug)
                          ? 1
                          : 0;
                      return aActive - bActive;
                    })
                    .map((e) => {
                      const sNode = nodeMap.get(e.sourceSlug);
                      const tNode = nodeMap.get(e.targetSlug);
                      if (!sNode || !tNode) return null;

                      const sPos = nodePositions[e.sourceSlug] || { x: sNode.x, y: sNode.y };
                      const tPos = nodePositions[e.targetSlug] || { x: tNode.x, y: tNode.y };

                      const dx = tPos.x - sPos.x;
                      const dy = tPos.y - sPos.y;
                      const dist = Math.hypot(dx, dy);
                      if (dist < 1) return null;

                      const ux = dx / dist;
                      const uy = dy / dist;

                      const sRadius = getNodeRadius(sNode.entityType);
                      const tRadius = getNodeRadius(tNode.entityType);
                      const sIsSelected = activeNode?.slug === e.sourceSlug;
                      const tIsSelected = activeNode?.slug === e.targetSlug;
                      const tIsNeighbor = activeNeighborhoodSlugs?.has(e.targetSlug);

                      const startPad = sRadius + (sIsSelected ? 6 : 2);
                      const endPad = tRadius + (tIsSelected ? 9 : tIsNeighbor ? 7 : 4);

                      if (dist <= startPad + endPad + 4) return null;

                      const x1 = sPos.x + ux * startPad;
                      const y1 = sPos.y + uy * startPad;
                      const x2 = tPos.x - ux * endPad;
                      const y2 = tPos.y - uy * endPad;

                      const isOutgoing = activeNode?.slug === e.sourceSlug;
                      const isIncoming = activeNode?.slug === e.targetSlug;
                      const isConnectedToActive = isOutgoing || isIncoming;
                      const bothVisible =
                        visibleSlugs.has(e.sourceSlug) && visibleSlugs.has(e.targetSlug);

                      let strokeColor = 'rgba(212, 175, 55, 0.24)';
                      let strokeWidth = 1.3;
                      let markerId = 'url(#arrowhead-default)';
                      let edgeOpacity = bothVisible ? 0.85 : 0.1;

                      if (activeNode) {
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

                      const edgeKey = `${e.sourceSlug}->${e.targetSlug}->${e.relationship}`;
                      const curveOffset = edgePairIndexMap.get(edgeKey) || 0;
                      const midX = (x1 + x2) / 2 - uy * curveOffset;
                      const midY = (y1 + y2) / 2 + ux * curveOffset;
                      const labelX = curveOffset === 0 ? (x1 + x2) / 2 : 0.25 * x1 + 0.5 * midX + 0.25 * x2;
                      const labelY = curveOffset === 0 ? (y1 + y2) / 2 : 0.25 * y1 + 0.5 * midY + 0.25 * y2;
                      const relLabel = formatRelationshipLabel(e.relationship);
                      const pillWidth = Math.max(58, relLabel.length * 5.8 + 14);

                      return (
                        <g key={edgeKey} opacity={edgeOpacity}>
                          <title>
                            {sNode.name} —[{relLabel}]→ {tNode.name}
                          </title>
                          {curveOffset === 0 ? (
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={strokeColor}
                              strokeWidth={strokeWidth}
                              strokeDasharray={e.relationship === 'critiques' ? '5,4' : undefined}
                              markerEnd={markerId}
                            />
                          ) : (
                            <path
                              d={`M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`}
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth={strokeWidth}
                              strokeDasharray={e.relationship === 'critiques' ? '5,4' : undefined}
                              markerEnd={markerId}
                            />
                          )}

                          {isConnectedToActive && (
                            <g transform={`translate(${labelX}, ${labelY})`} style={{ pointerEvents: 'none' }}>
                              <rect
                                x={-pillWidth / 2}
                                y={-9}
                                width={pillWidth}
                                height={18}
                                rx={9}
                                fill="rgba(13, 11, 8, 0.92)"
                                stroke={isOutgoing ? 'rgba(242, 214, 117, 0.65)' : 'rgba(79, 209, 197, 0.65)'}
                                strokeWidth={1}
                              />
                              <text
                                textAnchor="middle"
                                dy="3.5"
                                fontSize={9.5}
                                fontWeight={600}
                                fill={isOutgoing ? '#F2D675' : '#4fd1c5'}
                                fontFamily="var(--font-sans)"
                              >
                                {relLabel}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                </g>

                {/* Nodes Layer (dimmed first, neighbors second, active/dragged on top) */}
                <g className="nodes-layer">
                  {[...positionedNodes]
                    .sort((a, b) => {
                      const rank = (n: PositionedNode) => {
                        if (draggingNodeSlug === n.slug || activeNode?.slug === n.slug) return 3;
                        if (activeNeighborhoodSlugs?.has(n.slug)) return 2;
                        if (visibleSlugs.has(n.slug)) return 1;
                        return 0;
                      };
                      return rank(a) - rank(b);
                    })
                    .map((node) => {
                      const isVisible = visibleSlugs.has(node.slug);
                      const isSelected = activeNode?.slug === node.slug;
                      const isOutgoingTarget = outgoingNeighborSlugs.has(node.slug);
                      const isIncomingSource = incomingNeighborSlugs.has(node.slug);
                      const isNeighbor = isOutgoingTarget || isIncomingSource;
                      const isBeingDragged = draggingNodeSlug === node.slug;

                      const pos = nodePositions[node.slug] || { x: node.x, y: node.y };

                      const cfg = TYPE_CONFIG[node.entityType] || TYPE_CONFIG.concept;
                      const baseRadius = getNodeRadius(node.entityType);

                      let opacity = 1;
                      if (activeNode) {
                        if (isSelected || isNeighbor || isBeingDragged) {
                          opacity = 1;
                        } else {
                          opacity = isVisible ? 0.22 : 0.12;
                        }
                      } else if (!isVisible) {
                        opacity = 0.14;
                      }

                      const neighborRingColor = isOutgoingTarget && !isIncomingSource ? '#F2D675' : '#4fd1c5';

                      return (
                        <g
                          key={node.slug}
                          transform={`translate(${pos.x}, ${pos.y})`}
                          opacity={opacity}
                          tabIndex={0}
                          role="button"
                          aria-label={`${node.name}, ${cfg.label}. Click or press Enter to inspect relationships.`}
                          style={{
                            cursor: isBeingDragged ? 'grabbing' : 'grab',
                            transition: isBeingDragged ? 'none' : 'opacity 0.2s ease-in-out',
                            touchAction: 'none',
                            outline: 'none',
                          }}
                          onMouseDown={(e) => handleNodeMouseDown(e, node)}
                          onTouchStart={(e) => handleNodeTouchStart(e, node)}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!hasDraggedRef.current) {
                              setActiveNode(node);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setActiveNode(node);
                            }
                          }}
                        >
                          <title>{node.name} ({node.sanskritName || node.entityType}) — Click to inspect or drag to move</title>

                          {/* Generous invisible hit area for effortless desktop click & mobile tap */}
                          <circle r={baseRadius + 7} fill="transparent" stroke="none" />

                          {/* Highlight Ring for directly connected neighbors */}
                          {!isSelected && isNeighbor && (
                            <circle
                              r={baseRadius + 5}
                              fill="none"
                              stroke={neighborRingColor}
                              strokeWidth={2}
                              opacity={0.9}
                            />
                          )}

                          {/* Outer Glow Halo for selected or dragged node */}
                          {(isSelected || isBeingDragged) && (
                            <circle
                              r={baseRadius + 10}
                              fill="rgba(245, 158, 11, 0.14)"
                              stroke="#F59E0B"
                              strokeWidth="2.5"
                              strokeDasharray="4,3"
                              opacity={0.95}
                            >
                              <animateTransform
                                attributeName="transform"
                                type="rotate"
                                from="0"
                                to="360"
                                dur="14s"
                                repeatCount="indefinite"
                              />
                            </circle>
                          )}

                          {/* Main Node Circle */}
                          <circle
                            r={baseRadius}
                            fill={isSelected || isBeingDragged ? cfg.color : '#16130E'}
                            stroke={isSelected || isBeingDragged ? '#F2D675' : isNeighbor ? neighborRingColor : cfg.color}
                            strokeWidth={isSelected || isBeingDragged ? 3.5 : isNeighbor ? 2.5 : 2}
                            filter={isSelected ? 'url(#selected-node-glow)' : 'drop-shadow(0 2px 8px rgba(0,0,0,0.7))'}
                          />

                          {/* Node Emoji Icon */}
                          <text
                            textAnchor="middle"
                            dy="5"
                            fontSize={baseRadius > 20 ? 14 : 11}
                            style={{ pointerEvents: 'none', userSelect: 'none' }}
                          >
                            {cfg.icon}
                          </text>

                          {/* Label (Name) */}
                          <text
                            textAnchor="middle"
                            dy={baseRadius + 14}
                            fill={isSelected || isBeingDragged ? '#F2D675' : isNeighbor ? '#FFFFFF' : 'var(--text-vellum)'}
                            fontSize={11.5}
                            fontWeight={isSelected || isBeingDragged ? 700 : isNeighbor ? 600 : 500}
                            fontFamily="var(--font-sans)"
                            style={{
                              userSelect: 'none',
                              paintOrder: 'stroke fill',
                              stroke: 'rgba(13, 11, 8, 0.96)',
                              strokeWidth: '4px',
                              strokeLinejoin: 'round',
                              textShadow: '0 1px 4px rgba(0,0,0,0.95)',
                            }}
                          >
                            {node.name}
                          </text>

                          {/* Sanskrit Label Subtitle */}
                          {node.sanskritName && (
                            <text
                              textAnchor="middle"
                              dy={baseRadius + 26}
                              fill={isSelected || isBeingDragged ? '#F2D675' : isNeighbor ? 'rgba(242, 214, 117, 0.9)' : 'rgba(212, 175, 55, 0.72)'}
                              fontSize={9.5}
                              fontFamily="var(--font-serif)"
                              style={{
                                userSelect: 'none',
                                paintOrder: 'stroke fill',
                                stroke: 'rgba(13, 11, 8, 0.96)',
                                strokeWidth: '3px',
                                strokeLinejoin: 'round',
                                textShadow: '0 1px 3px rgba(0,0,0,0.9)',
                              }}
                            >
                              {node.sanskritName}
                            </text>
                          )}
                        </g>
                      );
                    })}
                </g>
              </g>
            </svg>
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
              <span>Click a node to inspect connections • Drag nodes or canvas to pan</span>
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
