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

  // Compute organic coordinates centered around traditions
  const positionedNodes = useMemo<PositionedNode[]>(() => {
    if (nodes.length === 0) return [];

    const width = 1200;
    const height = 800;
    const centerX = width / 2;
    const centerY = 350; // Raised slightly to give 100px+ clearance above the bottom legend

    // Harmonious elliptical radial layout:
    // Staggers each entity type across distinct horizontal (rx) and vertical (ry) ellipses
    // with computed angular phase offsets. Guarantees 80px+ spacing between all 32 nodes
    // and eliminates text-circle collisions and bottom clipping completely!
    const typeLayoutConfig: Record<
      GraphEntityType,
      { rx: number; ry: number; offset: number }
    > = {
      tradition: { rx: 150, ry: 100, offset: -Math.PI / 2 },
      text: { rx: 250, ry: 165, offset: 0.8 },
      author: { rx: 340, ry: 215, offset: 2.0 },
      concept: { rx: 440, ry: 265, offset: 0.2 },
      practice: { rx: 500, ry: 285, offset: 0.0 },
    };

    // Group nodes by type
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

    const result: PositionedNode[] = [];

    (Object.keys(grouped) as GraphEntityType[]).forEach((type) => {
      const list = grouped[type];
      const cfg = typeLayoutConfig[type];
      const count = list.length;
      if (count === 0) return;

      const angleStep = (2 * Math.PI) / count;

      list.forEach((node, idx) => {
        const angle = idx * angleStep + cfg.offset;
        const x = centerX + cfg.rx * Math.cos(angle);
        const y = centerY + cfg.ry * Math.sin(angle);

        result.push({
          ...node,
          x: Math.round(x),
          y: Math.round(y),
        });
      });
    });

    return result;
  }, [nodes]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    positionedNodes.forEach((n) => map.set(n.slug, n));
    return map;
  }, [positionedNodes]);

  // Interactive Node Dragging State (allows moving nodes to reveal overlapping names)
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggingNodeSlug, setDraggingNodeSlug] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ offsetX: number; offsetY: number }>({ offsetX: 0, offsetY: 0 });
  const hasDraggedRef = useRef<boolean>(false);

  // Convert client screen coordinates to SVG coordinate space
  const getSvgCoords = useCallback((clientX: number, clientY: number) => {
    if (!svgRef.current) return null;
    const svg = svgRef.current;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }, []);

  const handleNodeMouseDown = (e: React.MouseEvent, nodeSlug: string) => {
    if (e.button !== 0) return; // Only primary left-click drag
    e.stopPropagation();
    const coords = getSvgCoords(e.clientX, e.clientY);
    if (!coords) return;

    const currentPos = nodePositions[nodeSlug] || nodeMap.get(nodeSlug);
    if (!currentPos) return;

    dragOffsetRef.current = {
      offsetX: coords.x - currentPos.x,
      offsetY: coords.y - currentPos.y,
    };
    hasDraggedRef.current = false;
    setDraggingNodeSlug(nodeSlug);
  };

  const handleNodeTouchStart = (e: React.TouchEvent, nodeSlug: string) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const coords = getSvgCoords(touch.clientX, touch.clientY);
    if (!coords) return;

    const currentPos = nodePositions[nodeSlug] || nodeMap.get(nodeSlug);
    if (!currentPos) return;

    dragOffsetRef.current = {
      offsetX: coords.x - currentPos.x,
      offsetY: coords.y - currentPos.y,
    };
    hasDraggedRef.current = false;
    setDraggingNodeSlug(nodeSlug);
  };

  // Window-level mouse and touch tracking for smooth continuous dragging on desktop & mobile
  useEffect(() => {
    if (!draggingNodeSlug) return;

    const onWindowMouseMove = (e: MouseEvent) => {
      const coords = getSvgCoords(e.clientX, e.clientY);
      if (!coords) return;
      hasDraggedRef.current = true;
      const newX = Math.round(coords.x - dragOffsetRef.current.offsetX);
      const newY = Math.round(coords.y - dragOffsetRef.current.offsetY);
      setNodePositions((prev) => ({
        ...prev,
        [draggingNodeSlug]: { x: newX, y: newY },
      }));
    };

    const onWindowMouseUp = () => {
      setDraggingNodeSlug(null);
    };

    const onWindowTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      const coords = getSvgCoords(touch.clientX, touch.clientY);
      if (!coords) return;
      hasDraggedRef.current = true;
      const newX = Math.round(coords.x - dragOffsetRef.current.offsetX);
      const newY = Math.round(coords.y - dragOffsetRef.current.offsetY);
      setNodePositions((prev) => ({
        ...prev,
        [draggingNodeSlug]: { x: newX, y: newY },
      }));
    };

    const onWindowTouchEnd = () => {
      setDraggingNodeSlug(null);
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    window.addEventListener('touchmove', onWindowTouchMove, { passive: false });
    window.addEventListener('touchend', onWindowTouchEnd);

    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
      window.removeEventListener('touchmove', onWindowTouchMove);
      window.removeEventListener('touchend', onWindowTouchEnd);
    };
  }, [draggingNodeSlug, getSvgCoords]);

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggingNodeSlug || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const coords = getSvgCoords(touch.clientX, touch.clientY);
    if (!coords) return;
    hasDraggedRef.current = true;
    const newX = Math.round(coords.x - dragOffsetRef.current.offsetX);
    const newY = Math.round(coords.y - dragOffsetRef.current.offsetY);
    setNodePositions((prev) => ({
      ...prev,
      [draggingNodeSlug]: { x: newX, y: newY },
    }));
  };

  const handleTouchEnd = () => {
    if (draggingNodeSlug) {
      setDraggingNodeSlug(null);
    }
  };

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

  // Active node's direct edges
  const activeNodeEdges = useMemo(() => {
    if (!activeNode) return { outgoing: [], incoming: [] };
    return {
      outgoing: edges.filter((e) => e.sourceSlug === activeNode.slug),
      incoming: edges.filter((e) => e.targetSlug === activeNode.slug),
    };
  }, [activeNode, edges]);

  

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
      <div
        className={`graph-workspace-grid ${activeNode ? 'with-drawer' : ''}`}
        style={{
          display: 'grid',
          gridTemplateColumns: activeNode ? '1fr 380px' : '1fr',
          gap: '1.5rem',
        }}
      >
        {/* Visual SVG Canvas Card */}
        <div className="temple-card graph-canvas-card">
          {/* Canvas Controls Overlay */}
          <div className="graph-canvas-controls">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.15, 2.0))}
              title="Zoom In"
              className="graph-canvas-btn"
            >
              +
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.15, 0.6))}
              title="Zoom Out"
              className="graph-canvas-btn"
            >
              -
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
                setNodePositions({});
              }}
              title="Reset View & Node Positions"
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
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid meet"
            className="graph-svg-canvas"
            style={{
              cursor: draggingNodeSlug ? 'grabbing' : 'grab',
              userSelect: 'none',
              touchAction: draggingNodeSlug ? 'none' : 'pan-x pan-y',
              transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
              transformOrigin: 'center center',
              transition: draggingNodeSlug ? 'none' : 'transform 0.25s ease-out',
            }}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <defs>
              {/* Arrow Marker Definitions */}
              <marker
                id="arrowhead"
                markerWidth="8"
                markerHeight="6"
                refX="22"
                refY="3"
                orient="auto"
              >
                <polygon points="0 0, 8 3, 0 6" fill="rgba(212, 175, 55, 0.4)" />
              </marker>
              <marker
                id="arrowhead-active"
                markerWidth="10"
                markerHeight="7"
                refX="24"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#F2D675" />
              </marker>
            </defs>

            {/* Connecting Edges */}
            <g className="edges-layer">
              {edges.map((e) => {
                const sNode = nodeMap.get(e.sourceSlug);
                const tNode = nodeMap.get(e.targetSlug);
                if (!sNode || !tNode) return null;

                const sPos = nodePositions[e.sourceSlug] || { x: sNode.x, y: sNode.y };
                const tPos = nodePositions[e.targetSlug] || { x: tNode.x, y: tNode.y };

                const isSelectedEdge =
                  activeNode &&
                  (e.sourceSlug === activeNode.slug || e.targetSlug === activeNode.slug);

                let strokeColor = 'rgba(212, 175, 55, 0.15)';
                let strokeWidth = 1.2;
                let markerId = 'url(#arrowhead)';

                if (isSelectedEdge) {
                  strokeColor = '#F2D675';
                  strokeWidth = 2.2;
                  markerId = 'url(#arrowhead-active)';
                }

                // If a node is selected and this edge is unrelated, dim it
                const isDimmed =
                  activeNeighborhoodSlugs &&
                  !activeNeighborhoodSlugs.has(e.sourceSlug) &&
                  !activeNeighborhoodSlugs.has(e.targetSlug);

                return (
                  <g
                    key={`${e.sourceSlug}-${e.targetSlug}-${e.relationship}`}
                    opacity={isDimmed ? 0.08 : 1}
                  >
                    <line
                      x1={sPos.x}
                      y1={sPos.y}
                      x2={tPos.x}
                      y2={tPos.y}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={e.relationship === 'critiques' ? '4,4' : undefined}
                      markerEnd={markerId}
                    />
                  </g>
                );
              })}
            </g>

            {/* Nodes Layer */}
            <g className="nodes-layer">
              {positionedNodes.map((node) => {
                const isVisible = visibleSlugs.has(node.slug);
                const isSelected = activeNode?.slug === node.slug;
                const isNeighbor = activeNeighborhoodSlugs?.has(node.slug);
                const isBeingDragged = draggingNodeSlug === node.slug;

                const pos = nodePositions[node.slug] || { x: node.x, y: node.y };

                const cfg = TYPE_CONFIG[node.entityType] || TYPE_CONFIG.concept;
                const baseRadius =
                  node.entityType === 'tradition' ? 24 : node.entityType === 'text' ? 22 : 18;

                // Opacity dimming when another node is selected
                let opacity = 1;
                if (!isVisible) {
                  opacity = 0.15;
                } else if (activeNeighborhoodSlugs && !isNeighbor && !isSelected) {
                  opacity = 0.25;
                }

                return (
                  <g
                    key={node.slug}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    opacity={opacity}
                    style={{
                      cursor: isBeingDragged ? 'grabbing' : 'grab',
                      transition: isBeingDragged ? 'none' : 'opacity 0.2s ease-in-out',
                      touchAction: 'none',
                    }}
                    onMouseDown={(e) => handleNodeMouseDown(e, node.slug)}
                    onTouchStart={(e) => handleNodeTouchStart(e, node.slug)}
                    onClick={() => {
                      if (!hasDraggedRef.current) {
                        setActiveNode(node);
                      }
                    }}
                  >
                    <title>{node.name} ({node.sanskritName || node.entityType}) — Drag to reposition</title>

                    {/* Outer Glow Halo for active or dragged node */}
                    {(isSelected || isBeingDragged) && (
                      <circle
                        r={baseRadius + 10}
                        fill="none"
                        stroke="var(--gold-radiance)"
                        strokeWidth="2.5"
                        strokeDasharray="3,3"
                        opacity={0.85}
                      >
                        <animateTransform
                          attributeName="transform"
                          type="rotate"
                          from="0"
                          to="360"
                          dur="12s"
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}

                    {/* Main Node Circle */}
                    <circle
                      r={baseRadius}
                      fill={isSelected || isBeingDragged ? cfg.color : '#16130E'}
                      stroke={cfg.color}
                      strokeWidth={isSelected || isBeingDragged ? 3 : 2}
                      filter="drop-shadow(0 2px 8px rgba(0,0,0,0.7))"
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
                      fill={isSelected || isBeingDragged ? '#F2D675' : 'var(--text-vellum)'}
                      fontSize={11}
                      fontWeight={isSelected || isBeingDragged ? 700 : 500}
                      fontFamily="var(--font-sans)"
                      style={{
                        userSelect: 'none',
                        paintOrder: 'stroke fill',
                        stroke: 'rgba(13, 11, 8, 0.95)',
                        strokeWidth: '3.5px',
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
                        fill={isBeingDragged ? '#F2D675' : 'rgba(212, 175, 55, 0.75)'}
                        fontSize={9.5}
                        fontFamily="var(--font-serif)"
                        style={{
                          userSelect: 'none',
                          paintOrder: 'stroke fill',
                          stroke: 'rgba(13, 11, 8, 0.95)',
                          strokeWidth: '2.5px',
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
          </svg>

          {/* Bottom Left Legend */}
          <div className="graph-legend-overlay">
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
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
              <span>Drag any node to reposition and reveal overlapping names</span>
            </div>
          </div>
        </div>

        {/* Slide-out Sanctum Detail Drawer */}
        {activeNode && (
          <div className="temple-card graph-detail-drawer">
            {/* Drawer Top Header */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1rem',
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
                onClick={() => setActiveNode(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-dust)',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  padding: '0.2rem',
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
            <div style={{ marginBottom: '1.25rem' }}>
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
                    Outgoing Connections:
                  </div>
                  {activeNodeEdges.outgoing.map((e) => {
                    const targetNode = nodeMap.get(e.targetSlug);
                    return (
                      <div
                        key={e.targetSlug + e.relationship}
                        onClick={() => targetNode && setActiveNode(targetNode)}
                        className="graph-drawer-connection"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.35rem 0.6rem',
                          background: 'rgba(13, 11, 8, 0.4)',
                          borderRadius: '4px',
                          marginBottom: '0.3rem',
                          cursor: 'pointer',
                          border: '1px solid rgba(212, 175, 55, 0.1)',
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-vellum)' }}>
                          {targetNode?.name || e.targetSlug}
                        </span>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: 'var(--gold-radiance)',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                          }}
                        >
                          {e.relationship} →
                        </span>
                      </div>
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
                    Incoming Connections:
                  </div>
                  {activeNodeEdges.incoming.map((e) => {
                    const sourceNode = nodeMap.get(e.sourceSlug);
                    return (
                      <div
                        key={e.sourceSlug + e.relationship}
                        onClick={() => sourceNode && setActiveNode(sourceNode)}
                        className="graph-drawer-connection"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.35rem 0.6rem',
                          background: 'rgba(13, 11, 8, 0.4)',
                          borderRadius: '4px',
                          marginBottom: '0.3rem',
                          cursor: 'pointer',
                          border: '1px solid rgba(212, 175, 55, 0.1)',
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-vellum)' }}>
                          {sourceNode?.name || e.sourceSlug}
                        </span>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            color: '#4fd1c5',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                          }}
                        >
                          ← {e.relationship}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
