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
import { useLanguage } from '../../lib/language';
import { SITE_I18N } from '../../lib/i18n';

const KnowledgeGraphD3Layer = dynamic(
  () => import('../../components/graph/KnowledgeGraphD3Layer'),
  { ssr: false }
);

const ENTITY_TYPES = Object.keys(TYPE_CONFIG) as GraphEntityType[];

interface GraphStatsBarProps {
  statistics: GraphOverviewDTO['statistics'] | null;
}

const GraphStatsBar = React.memo(function GraphStatsBar({ statistics }: GraphStatsBarProps) {
  const { lang } = useLanguage();
  const gs = SITE_I18N[lang].graph.stats;
  return (
    <div className="graph-stats-grid">
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: 'var(--gold-radiance)' }}>
          {statistics ? statistics.totalNodes : '—'}
        </div>
        <div className="graph-stat-lbl">{gs.nodes}</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#0F766E' }}>
          {statistics ? statistics.totalEdges : '—'}
        </div>
        <div className="graph-stat-lbl">{gs.edges}</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#A95023' }}>
          {statistics ? statistics.entityTypeCounts.tradition || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">{gs.darshanas}</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: '#5B4BC4' }}>
          {statistics ? statistics.entityTypeCounts.concept || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">{gs.doctrines}</div>
      </div>
      <div className="temple-card graph-stat-card">
        <div className="graph-stat-val" style={{ color: 'var(--gold-sacred)' }}>
          {statistics ? statistics.entityTypeCounts.text || 0 : '—'}
        </div>
        <div className="graph-stat-lbl">{gs.texts}</div>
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
            className="badge graph-drawer-badge"
            data-category={activeNode.entityType}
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
                  background: 'rgba(229, 188, 100, 0.2)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--gold-radiance)',
                  padding: '0.25rem 0.55rem',
                  borderRadius: '6px',
                  fontSize: '0.78rem',
                  fontWeight: 500,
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
                    background: 'var(--surface-glass-soft)',
                    borderRadius: '6px',
                    marginBottom: '0.35rem',
                    cursor: 'pointer',
                    border: '1px solid var(--border-soft)',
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
                    background: 'var(--surface-glass-soft)',
                    borderRadius: '6px',
                    marginBottom: '0.35rem',
                    cursor: 'pointer',
                    border: '1px solid rgba(15, 118, 110, 0.24)',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-vellum)' }}>
                    {sourceNode?.name || e.sourceSlug}
                  </span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--accent-teal-text)',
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
  const { lang } = useLanguage();
  const gr = SITE_I18N[lang].graph;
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
          <h1 className="graph-hero-title">
            {gr.title}
          </h1>
          <div className="graph-title-spacer" aria-hidden="true" />
        </div>
        <p className="graph-hero-desc">
          {gr.subtitle}
        </p>
      </section>

      {/* Status / Offline Banner */}
      {errorMsg && (
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: '6px',
            background: errorMsg.includes('offline mode') || errorMsg.includes('cached')
              ? 'rgba(229, 188, 100, 0.2)'
              : 'rgba(220, 38, 38, 0.1)',
            border: `1px solid ${
              errorMsg.includes('offline mode') || errorMsg.includes('cached')
                ? 'rgba(184, 144, 72, 0.4)'
                : 'rgba(220, 38, 38, 0.3)'
            }`,
            color: errorMsg.includes('offline mode') || errorMsg.includes('cached') ? '#6E4710' : '#991B1B',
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
                background: 'rgba(229, 188, 100, 0.28)',
                border: '1px solid rgba(184, 144, 72, 0.42)',
                color: '#2B1D0E',
                fontWeight: 600,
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
              borderColor: selectedType === 'all' ? 'rgba(184, 144, 72, 0.65)' : 'var(--border-subtle)',
              background: selectedType === 'all'
                ? 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)'
                : 'var(--surface-glass)',
              color: selectedType === 'all' ? '#2B1D0E' : 'var(--text-vellum)',
              '--pill-hover-bg': 'rgba(254, 240, 199, 0.92)',
              '--pill-hover-border': 'rgba(184, 144, 72, 0.55)',
              '--pill-hover-color': '#2B1D0E',
            } as React.CSSProperties}
          >
            <span>{gr.allEntities} ({nodes.length || 35})</span>
          </button>
          {ENTITY_TYPES.map((t) => {
            const isSelected = selectedType === t;
            const cfg = TYPE_CONFIG[t];
            const hoverPastels: Record<string, { bg: string; border: string; text: string }> = {
              concept: { bg: 'rgba(221, 214, 254, 0.88)', border: 'rgba(91, 75, 196, 0.5)', text: '#3730A3' },
              text: { bg: 'rgba(253, 230, 138, 0.8)', border: 'rgba(168, 121, 40, 0.55)', text: '#6E4710' },
              tradition: { bg: 'rgba(254, 215, 170, 0.86)', border: 'rgba(196, 107, 58, 0.5)', text: '#8C3E18' },
              author: { bg: 'rgba(254, 205, 211, 0.86)', border: 'rgba(184, 74, 74, 0.5)', text: '#991B1B' },
              practice: { bg: 'rgba(167, 243, 208, 0.82)', border: 'rgba(31, 122, 108, 0.5)', text: '#115E59' },
            };
            const hoverStyle = hoverPastels[t] || {
              bg: 'rgba(254, 240, 199, 0.88)',
              border: 'rgba(184, 144, 72, 0.55)',
              text: '#2B2118',
            };
            return (
              <button
                key={t}
                type="button"
                data-category={t}
                onClick={() => setSelectedType(t)}
                className={`graph-filter-pill ${isSelected ? 'active' : ''}`}
                style={{
                  borderColor: isSelected ? cfg.softBorder : 'var(--border-subtle)',
                  background: isSelected ? cfg.bg : 'var(--surface-glass)',
                  color: isSelected ? cfg.softText : 'var(--text-vellum)',
                  '--pill-hover-bg': hoverStyle.bg,
                  '--pill-hover-border': hoverStyle.border,
                  '--pill-hover-color': hoverStyle.text,
                } as React.CSSProperties}
              >
                <span>{gr.types[t as keyof typeof gr.types] || cfg.label}</span>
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
              {gr.allEntities} ({nodes.length || 35})
            </option>
            {ENTITY_TYPES.map((t) => {
              const cfg = TYPE_CONFIG[t];
              return (
                <option key={t} value={t} className="graph-dropdown-option">
                  {gr.types[t as keyof typeof gr.types] || cfg.label}
                </option>
              );
            })}
          </select>
        </div>

        <div className="graph-search-container">
          <span className="graph-search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            placeholder={gr.searchPlaceholder}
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
                  background: 'radial-gradient(circle at center, var(--surface-glass-strong) 0%, var(--surface-glass-soft) 100%)',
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
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--gold-sacred)', fontWeight: 600 }}>
                    <span>→ Outgoing</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-teal-text)', fontWeight: 600 }}>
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
