'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  KnowledgeNodeDTO,
  KnowledgeEdgeDTO,
  GraphOverviewDTO,
  GraphEntityType,
} from '@ai-gurukul/types';
import {
  TYPE_CONFIG,
  GRAPH_VIEWBOX_WIDTH,
  GRAPH_VIEWBOX_HEIGHT,
  PositionedNode,
  formatRelationshipLabel,
  getCachedGraphOverview,
  fetchGraphOverviewCached,
  computeFastInitialPositions,
} from '../../lib/graph-cache';

const KnowledgeGraphD3Layer = dynamic(
  () => import('../../components/graph/KnowledgeGraphD3Layer'),
  { ssr: false }
);

const ENTITY_TYPES = Object.keys(TYPE_CONFIG) as GraphEntityType[];

interface GraphStatsBarProps {
  statistics: GraphOverviewDTO['statistics'] | null;
}

const GraphStatsBar = React.memo(function GraphStatsBar({ statistics }: GraphStatsBarProps) {
  return (
    <div className="graph-stats-grid">
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: 'var(--gold-radiance)' }}>
          {statistics ? statistics.totalNodes : '—'}
        </div>
        <div className="graph-stat-lbl">Philosophical Nodes</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#4fd1c5' }}>
          {statistics ? statistics.totalEdges : '—'}
        </div>
        <div className="graph-stat-lbl">Semantic Edges</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#C46B3A' }}>
          {statistics ? statistics.entityTypeCounts.tradition || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">Darshanas (Schools)</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#7B68EE' }}>
          {statistics ? statistics.entityTypeCounts.concept || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">Doctrines (Tattvas)</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#C6A45C' }}>
          {statistics ? statistics.entityTypeCounts.text || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">Canonical Texts</div>
      </div>
    </div>
  );
});

interface GraphDetailDrawerProps {
  activeNode: KnowledgeNodeDTO;
  outgoing: KnowledgeEdgeDTO[];
  incoming: KnowledgeEdgeDTO[];
  nodeMap: Map<string, PositionedNode>;
  onClose: () => void;
  onSelectNode: (node: KnowledgeNodeDTO) => void;
}

const GraphDetailDrawer = React.memo(function GraphDetailDrawer({
  activeNode,
  outgoing,
  incoming,
  nodeMap,
  onClose,
  onSelectNode,
}: GraphDetailDrawerProps) {
  const cfg = TYPE_CONFIG[activeNode.entityType];

  return (
    <aside className="temple-card graph-detail-drawer" aria-label="Node Details Panel">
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
              borderColor: cfg?.color || 'var(--gold-sacred)',
              color: cfg?.color || 'var(--gold-radiance)',
              marginBottom: '0.35rem',
            }}
          >
            {cfg?.icon} {cfg?.label}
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
          onClick={onClose}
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

      {activeNode.era && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-dust)', marginBottom: '1rem' }}>
          ⏳ <strong>Historical Era:</strong> {activeNode.era}
        </div>
      )}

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
                  background: 'rgba(18, 16, 12, 0.6)',
                  border: '1px solid rgba(198, 164, 92, 0.3)',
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

        {outgoing.length > 0 && (
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dust)', marginBottom: '0.25rem' }}>
              Outgoing Connections ({outgoing.length}):
            </div>
            {outgoing.map((e) => {
              const targetNode = nodeMap.get(e.targetSlug);
              return (
                <button
                  key={e.targetSlug + e.relationship}
                  type="button"
                  onClick={() => targetNode && onSelectNode(targetNode)}
                  className="graph-drawer-connection"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '0.45rem 0.65rem',
                    background: 'rgba(18, 16, 12, 0.45)',
                    borderRadius: '4px',
                    marginBottom: '0.35rem',
                    cursor: 'pointer',
                    border: '1px solid rgba(198, 164, 92, 0.14)',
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

        {incoming.length > 0 && (
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dust)', marginBottom: '0.25rem' }}>
              Incoming Connections ({incoming.length}):
            </div>
            {incoming.map((e) => {
              const sourceNode = nodeMap.get(e.sourceSlug);
              return (
                <button
                  key={e.sourceSlug + e.relationship}
                  type="button"
                  onClick={() => sourceNode && onSelectNode(sourceNode)}
                  className="graph-drawer-connection"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '0.45rem 0.65rem',
                    background: 'rgba(18, 16, 12, 0.45)',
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

        {outgoing.length === 0 && incoming.length === 0 && (
          <p style={{ fontSize: '0.82rem', color: 'var(--text-dust)', margin: 0 }}>
            No direct edges recorded for this node.
          </p>
        )}
      </div>
    </aside>
  );
});

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<KnowledgeNodeDTO[]>([]);
  const [edges, setEdges] = useState<KnowledgeEdgeDTO[]>([]);
  const [statistics, setStatistics] = useState<GraphOverviewDTO['statistics'] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [canvasReady, setCanvasReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filters & Selection
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [activeNode, setActiveNode] = useState<KnowledgeNodeDTO | null>(null);

  const loadGraphData = useCallback(async (forceRefresh = false) => {
    setErrorMsg(null);
    const result = await fetchGraphOverviewCached(forceRefresh);
    setNodes(result.overview.nodes);
    setEdges(result.overview.edges);
    setStatistics(result.overview.statistics);
    setErrorMsg(result.errorMessage);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const cached = getCachedGraphOverview();
    if (cached) {
      setNodes(cached.data.nodes);
      setEdges(cached.data.edges);
      setStatistics(cached.data.statistics);
      setLoading(false);
      if (cached.isFresh) return;
    }

    fetchGraphOverviewCached(false).then((result) => {
      if (!active) return;
      setNodes(result.overview.nodes);
      setEdges(result.overview.edges);
      setStatistics(result.overview.statistics);
      setErrorMsg(result.errorMessage);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const positionedNodes = useMemo<PositionedNode[]>(
    () => computeFastInitialPositions(nodes, edges),
    [nodes, edges]
  );

  const nodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const n of positionedNodes) {
      map.set(n.slug, n);
    }
    return map;
  }, [positionedNodes]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const focusNodeRef = useRef<((slug: string) => void) | null>(null);
  const resetFocusRef = useRef<(() => void) | null>(null);
  const zoomByRef = useRef<((factor: number) => void) | null>(null);
  const hadActiveNodeRef = useRef<boolean>(false);

  const visibleSlugs = useMemo(() => {
    const set = new Set<string>();
    const query = searchQuery.trim().toLowerCase();

    for (const n of positionedNodes) {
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
    }

    return set;
  }, [positionedNodes, searchQuery, selectedType]);

  const activeNeighborhoodSlugs = useMemo(() => {
    if (!activeNode) return null;
    const set = new Set<string>([activeNode.slug]);
    for (const e of edges) {
      if (e.sourceSlug === activeNode.slug) set.add(e.targetSlug);
      if (e.targetSlug === activeNode.slug) set.add(e.sourceSlug);
    }
    return set;
  }, [activeNode, edges]);

  const activeNodeEdges = useMemo(() => {
    if (!activeNode) return { outgoing: [] as KnowledgeEdgeDTO[], incoming: [] as KnowledgeEdgeDTO[] };
    const outgoing: KnowledgeEdgeDTO[] = [];
    const incoming: KnowledgeEdgeDTO[] = [];
    for (const e of edges) {
      if (e.sourceSlug === activeNode.slug) outgoing.push(e);
      if (e.targetSlug === activeNode.slug) incoming.push(e);
    }
    return { outgoing, incoming };
  }, [activeNode, edges]);

  const outgoingNeighborSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const e of activeNodeEdges.outgoing) set.add(e.targetSlug);
    return set;
  }, [activeNodeEdges]);

  const incomingNeighborSlugs = useMemo(() => {
    const set = new Set<string>();
    for (const e of activeNodeEdges.incoming) set.add(e.sourceSlug);
    return set;
  }, [activeNodeEdges]);

  const edgePairIndexMap = useMemo(() => {
    const perPairEdges = new Map<string, KnowledgeEdgeDTO[]>();
    for (const e of edges) {
      const key = e.sourceSlug < e.targetSlug
        ? `${e.sourceSlug}::${e.targetSlug}`
        : `${e.targetSlug}::${e.sourceSlug}`;
      const list = perPairEdges.get(key);
      if (list) list.push(e);
      else perPairEdges.set(key, [e]);
    }
    const offsets = new Map<string, number>();
    perPairEdges.forEach((list) => {
      for (let idx = 0; idx < list.length; idx++) {
        const e = list[idx];
        const edgeKey = `${e.sourceSlug}->${e.targetSlug}->${e.relationship}`;
        offsets.set(edgeKey, list.length === 1 ? 0 : (idx - (list.length - 1) / 2) * 28);
      }
    });
    return offsets;
  }, [edges]);

  const handleCloseDrawer = useCallback(() => setActiveNode(null), []);
  const handleSelectNode = useCallback((node: KnowledgeNodeDTO) => setActiveNode(node), []);
  const handleD3Rendered = useCallback(() => setCanvasReady(true), []);

  useEffect(() => {
    if (activeNode) {
      hadActiveNodeRef.current = true;
      focusNodeRef.current?.(activeNode.slug);
    } else if (hadActiveNodeRef.current) {
      hadActiveNodeRef.current = false;
      resetFocusRef.current?.();
    }
  }, [activeNode]);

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
            background: errorMsg.includes('offline mode') || errorMsg.includes('cached')
              ? 'rgba(198, 164, 92, 0.1)'
              : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${
              errorMsg.includes('offline mode') || errorMsg.includes('cached')
                ? 'rgba(198, 164, 92, 0.35)'
                : 'rgba(239, 68, 68, 0.3)'
            }`,
            color: errorMsg.includes('offline mode') || errorMsg.includes('cached') ? 'var(--gold-radiance)' : '#fca5a5',
            marginBottom: '1.5rem',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <span>{errorMsg.includes('offline mode') || errorMsg.includes('cached') ? '✨' : '⚠️'} {errorMsg}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => void loadGraphData(true)}
              style={{
                background: 'rgba(198, 164, 92, 0.15)',
                border: '1px solid rgba(198, 164, 92, 0.35)',
                color: 'var(--gold-radiance)',
                borderRadius: '4px',
                padding: '0.25rem 0.65rem',
                fontSize: '0.78rem',
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Dismiss notice"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-dust)',
                cursor: 'pointer',
                fontSize: '0.9rem',
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Statistics Bar */}
      <GraphStatsBar statistics={statistics} />

      {/* Filter and Search Bar */}
      <div className="graph-filter-container">
        <div className="graph-filter-pills graph-filter-desktop-pills" role="tablist" aria-label="Category Filters">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`graph-filter-pill ${selectedType === 'all' ? 'active' : ''}`}
            style={{
              borderColor: selectedType === 'all' ? 'rgba(216, 188, 122, 0.4)' : 'rgba(198, 164, 92, 0.16)',
              background: selectedType === 'all' ? 'rgba(216, 188, 122, 0.12)' : 'rgba(18, 16, 12, 0.45)',
              color: selectedType === 'all' ? '#D8BC7A' : 'var(--text-vellum)',
            }}
          >
            <span>All Entities ({nodes.length || 35})</span>
          </button>
          {ENTITY_TYPES.map((t) => {
            const isSelected = selectedType === t;
            const cfg = TYPE_CONFIG[t];
            return (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`graph-filter-pill ${isSelected ? 'active' : ''}`}
                style={{
                  borderColor: isSelected ? cfg.softBorder : 'rgba(198, 164, 92, 0.16)',
                  background: isSelected ? cfg.bg : 'rgba(18, 16, 12, 0.45)',
                  color: isSelected ? cfg.softText : 'var(--text-vellum)',
                }}
              >
                <span>{cfg.icon}</span> <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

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
            {ENTITY_TYPES.map((t) => {
              const cfg = TYPE_CONFIG[t];
              return (
                <option key={t} value={t} className="graph-dropdown-option">
                  {cfg.icon} {cfg.label}
                </option>
              );
            })}
          </select>
        </div>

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
              type="button"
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
        <div className="temple-card graph-canvas-card">
          <div className="graph-svg-stage">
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

            {(!canvasReady || loading) && (
              <div
                role="status"
                aria-live="polite"
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  pointerEvents: 'none',
                  zIndex: 4,
                  background: 'radial-gradient(circle at center, rgba(26,22,16,0.75) 0%, rgba(18, 16, 12,0.45) 100%)',
                }}
              >
                <span style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>🕸️</span>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.15rem',
                    color: 'var(--gold-radiance)',
                  }}
                >
                  Unfolding Vedic Knowledge Graph...
                </div>
                <div style={{ color: 'var(--text-dust)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                  Mapping ontologies, texts, traditions, and semantic bridges
                </div>
              </div>
            )}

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

            <KnowledgeGraphD3Layer
              svgRef={svgRef}
              positionedNodes={positionedNodes}
              edges={edges}
              edgePairIndexMap={edgePairIndexMap}
              activeNode={activeNode}
              visibleSlugs={visibleSlugs}
              activeNeighborhoodSlugs={activeNeighborhoodSlugs}
              outgoingNeighborSlugs={outgoingNeighborSlugs}
              incomingNeighborSlugs={incomingNeighborSlugs}
              onSelectNode={handleSelectNode}
              focusNodeRef={focusNodeRef}
              resetFocusRef={resetFocusRef}
              zoomByRef={zoomByRef}
              onRendered={handleD3Rendered}
            />
          </div>

          <div className="graph-legend-overlay">
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
              {ENTITY_TYPES.map((t) => (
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#D8BC7A', fontWeight: 600 }}>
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

        {activeNode && (
          <GraphDetailDrawer
            activeNode={activeNode}
            outgoing={activeNodeEdges.outgoing}
            incoming={activeNodeEdges.incoming}
            nodeMap={nodeMap}
            onClose={handleCloseDrawer}
            onSelectNode={handleSelectNode}
          />
        )}
      </div>
    </div>
  );
}
