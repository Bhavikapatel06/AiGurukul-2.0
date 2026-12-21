'use client';

import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import {
  KnowledgeNodeDTO,
  KnowledgeEdgeDTO,
  GraphEntityType,
} from '@ai-gurukul/types';
import {
  TYPE_CONFIG,
  GRAPH_VIEWBOX_WIDTH,
  GRAPH_VIEWBOX_HEIGHT,
  GRAPH_CENTER_X,
  GRAPH_CENTER_Y,
  PositionedNode,
  formatRelationshipLabel,
} from '../../lib/graph-cache';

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

interface EdgeDomRefs {
  groupEl: SVGGElement;
  strokeEl: SVGLineElement | SVGPathElement;
  pillEl: SVGGElement;
  pillRectEl: SVGRectElement;
  pillTextEl: SVGTextElement;
}

interface NodeDomRefs {
  groupEl: SVGGElement;
  neighborRingEl: SVGCircleElement;
  activeHaloEl: SVGCircleElement;
  mainCircleEl: SVGCircleElement;
  nameLabelEl: SVGTextElement;
  sanskritLabelEl: SVGTextElement | null;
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

function getNodeRadius(entityType: GraphEntityType): number {
  if (entityType === 'tradition') return 25;
  if (entityType === 'text') return 22;
  return 18;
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

export interface KnowledgeGraphD3LayerProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  positionedNodes: PositionedNode[];
  edges: KnowledgeEdgeDTO[];
  edgePairIndexMap: Map<string, number>;
  activeNode: KnowledgeNodeDTO | null;
  visibleSlugs: Set<string>;
  activeNeighborhoodSlugs: Set<string> | null;
  outgoingNeighborSlugs: Set<string>;
  incomingNeighborSlugs: Set<string>;
  onSelectNode: (node: KnowledgeNodeDTO) => void;
  focusNodeRef: React.MutableRefObject<((slug: string) => void) | null>;
  resetFocusRef: React.MutableRefObject<(() => void) | null>;
  zoomByRef: React.MutableRefObject<((factor: number) => void) | null>;
  onRendered?: () => void;
}

export default function KnowledgeGraphD3Layer({
  svgRef,
  positionedNodes,
  edges,
  edgePairIndexMap,
  activeNode,
  visibleSlugs,
  activeNeighborhoodSlugs,
  outgoingNeighborSlugs,
  incomingNeighborSlugs,
  onSelectNode,
  focusNodeRef,
  resetFocusRef,
  zoomByRef,
  onRendered,
}: KnowledgeGraphD3LayerProps) {
  const updateVisualStateRef = useRef<(() => void) | null>(null);
  const onSelectNodeRef = useRef(onSelectNode);
  onSelectNodeRef.current = onSelectNode;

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

  useEffect(() => {
    if (positionedNodes.length === 0) return;
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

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

    appendArrowMarker('arrowhead-default', 8, 6, 7, 'rgba(168, 121, 40, 0.55)');
    appendArrowMarker('arrowhead-outgoing', 10, 8, 9, '#A87928');
    appendArrowMarker('arrowhead-incoming', 10, 8, 9, '#0F766E');

    const g = svg.append('g').attr('class', 'graph-viewport');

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
    for (const n of simNodes) {
      simNodeBySlug.set(n.slug, n);
    }

    const simLinks: SimLink[] = [];
    for (const e of edges) {
      if (simNodeBySlug.has(e.sourceSlug) && simNodeBySlug.has(e.targetSlug)) {
        const edgeKey = `${e.sourceSlug}->${e.targetSlug}->${e.relationship}`;
        simLinks.push({
          source: e.sourceSlug,
          target: e.targetSlug,
          edge: e,
          sourceSlug: e.sourceSlug,
          targetSlug: e.targetSlug,
          curveOffset: edgePairIndexMap.get(edgeKey) || 0,
        });
      }
    }

    // Settle cleanly with finite cooling so CPU & DOM mutations drop to 0 at rest
    const preTickCount = simNodes.length > 60 ? 36 : 45;
    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .velocityDecay(0.32)
      .alphaDecay(0.055)
      .alphaMin(0.008)
      .alphaTarget(0)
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

    simulation.stop();
    for (let i = 0; i < preTickCount; i++) {
      simulation.tick();
    }

    const edgesLayer = g
      .append('g')
      .attr('class', 'edges-layer')
      .style('pointer-events', 'none');

    const linkGroupSel = edgesLayer
      .selectAll<SVGGElement, SimLink>('g.edge-item')
      .data(simLinks, (d) => `${d.sourceSlug}->${d.targetSlug}->${d.edge.relationship}`)
      .join('g')
      .attr('class', 'edge-item');

    linkGroupSel.append('title').text((d) => {
      const sName = simNodeBySlug.get(d.sourceSlug)?.name || d.sourceSlug;
      const tName = simNodeBySlug.get(d.targetSlug)?.name || d.targetSlug;
      return `${sName} —[${formatRelationshipLabel(d.edge.relationship)}]→ ${tName}`;
    });

    const edgeDomList: Array<{ data: SimLink; refs: EdgeDomRefs }> = [];

    linkGroupSel.each(function (d) {
      const grp = d3.select(this);
      const dash = d.edge.relationship === 'critiques' ? '5,4' : null;

      const strokeSel =
        d.curveOffset === 0
          ? grp.append('line').attr('class', 'edge-stroke').attr('stroke-dasharray', dash)
          : grp.append('path').attr('class', 'edge-stroke').attr('fill', 'none').attr('stroke-dasharray', dash);

      const relLabel = formatRelationshipLabel(d.edge.relationship);
      const pillWidth = Math.max(58, relLabel.length * 5.8 + 14);
      const pill = grp
        .append('g')
        .attr('class', 'edge-label-pill')
        .style('pointer-events', 'none')
        .style('display', 'none');
      const pillRect = pill
        .append('rect')
        .attr('x', -pillWidth / 2)
        .attr('y', -9)
        .attr('width', pillWidth)
        .attr('height', 18)
        .attr('rx', 9)
        .attr('fill', 'var(--surface-modal)')
        .attr('stroke-width', 1);
      const pillText = pill
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '3.5')
        .attr('font-size', 9.5)
        .attr('font-weight', 600)
        .attr('font-family', 'var(--font-sans)')
        .text(relLabel);

      edgeDomList.push({
        data: d,
        refs: {
          groupEl: this,
          strokeEl: strokeSel.node()!,
          pillEl: pill.node()!,
          pillRectEl: pillRect.node()!,
          pillTextEl: pillText.node()!,
        },
      });
    });

    const nodesLayer = g.append('g').attr('class', 'nodes-layer');

    const dragBehavior = d3
      .drag<SVGGElement, SimNode>()
      .clickDistance(6)
      .on('start', (event, d) => {
        if (event.sourceEvent) event.sourceEvent.stopPropagation();
        if (!event.active) simulation.alphaTarget(0.25).restart();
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
        if (!event.active) simulation.alphaTarget(0);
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

    nodeSel
      .append('circle')
      .attr('r', (d) => d.radius + 7)
      .attr('fill', 'transparent')
      .attr('stroke', 'none');

    const nodeDomMap = new Map<SVGGElement, NodeDomRefs>();
    const nodeItemsList: Array<{ data: SimNode; refs: NodeDomRefs }> = [];

    nodeSel.each(function (d) {
      const grp = d3.select(this);
      const neighborRing = grp
        .append('circle')
        .attr('class', 'node-neighbor-ring')
        .attr('r', d.radius + 5)
        .attr('fill', 'none')
        .attr('stroke-width', 2)
        .attr('opacity', 0.9)
        .style('display', 'none');

      const activeHalo = grp
        .append('circle')
        .attr('class', 'node-active-halo')
        .attr('r', d.radius + 10)
        .attr('fill', 'rgba(200, 150, 62, 0.2)')
        .attr('stroke', '#A87928')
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

      const mainCircle = grp
        .append('circle')
        .attr('class', 'node-main-circle')
        .attr('r', d.radius);

      grp
        .append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '5')
        .attr('font-size', d.radius > 20 ? 14 : 11)
        .style('pointer-events', 'none')
        .style('user-select', 'none')
        .text((TYPE_CONFIG[d.entityType] || TYPE_CONFIG.concept).icon);

      const nameLabel = grp
        .append('text')
        .attr('class', 'node-name-label')
        .attr('text-anchor', 'middle')
        .attr('dy', d.radius + 14)
        .attr('font-size', 11.5)
        .attr('font-family', 'var(--font-sans)')
        .style('user-select', 'none')
        .style('pointer-events', 'none')
        .style('paint-order', 'stroke fill')
        .style('stroke', 'var(--surface-modal)')
        .style('stroke-width', '4px')
        .style('stroke-linejoin', 'round')
        .style('text-shadow', 'none')
        .text(d.name);

      let sanskritLabelEl: SVGTextElement | null = null;
      if (d.sanskritName) {
        const skt = grp
          .append('text')
          .attr('class', 'node-sanskrit-label')
          .attr('text-anchor', 'middle')
          .attr('dy', d.radius + 26)
          .attr('font-size', 9.5)
          .attr('font-family', 'var(--font-serif)')
          .style('user-select', 'none')
          .style('pointer-events', 'none')
          .style('paint-order', 'stroke fill')
          .style('stroke', 'var(--surface-modal)')
          .style('stroke-width', '3px')
          .style('stroke-linejoin', 'round')
          .style('text-shadow', 'none')
          .text(d.sanskritName);
        sanskritLabelEl = skt.node();
      }

      const refs: NodeDomRefs = {
        groupEl: this,
        neighborRingEl: neighborRing.node()!,
        activeHaloEl: activeHalo.node()!,
        mainCircleEl: mainCircle.node()!,
        nameLabelEl: nameLabel.node()!,
        sanskritLabelEl,
      };
      nodeDomMap.set(this, refs);
      nodeItemsList.push({ data: d, refs });
    });

    nodeSel.on('click', (event, d) => {
      event.stopPropagation();
      onSelectNodeRef.current(d);
    });

    nodeSel.on('keydown', (event, d) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelectNodeRef.current(d);
      }
    });

    const updatePositions = () => {
      const { activeSlug, activeNeighborhoodSlugs: nbSlugs } = liveVisualRef.current;

      for (let i = 0; i < nodeItemsList.length; i++) {
        const { data: d, refs } = nodeItemsList[i];
        refs.groupEl.setAttribute('transform', `translate(${d.x},${d.y})`);
      }

      for (let i = 0; i < edgeDomList.length; i++) {
        const { data: d, refs } = edgeDomList[i];
        const s = d.source as SimNode;
        const t = d.target as SimNode;
        const sIsSelected = activeSlug === s.slug;
        const tIsSelected = activeSlug === t.slug;
        const tIsNeighbor = nbSlugs?.has(t.slug) ?? false;
        const startPad = s.radius + (sIsSelected ? 6 : 2);
        const endPad = t.radius + (tIsSelected ? 9 : tIsNeighbor ? 7 : 4);

        const geom = computeEdgeGeometry(s.x, s.y, t.x, t.y, startPad, endPad, d.curveOffset);
        if (!geom) {
          refs.strokeEl.setAttribute('visibility', 'hidden');
          refs.pillEl.style.display = 'none';
          continue;
        }
        refs.strokeEl.setAttribute('visibility', 'visible');
        if (d.curveOffset === 0) {
          refs.strokeEl.setAttribute('x1', String(geom.x1));
          refs.strokeEl.setAttribute('y1', String(geom.y1));
          refs.strokeEl.setAttribute('x2', String(geom.x2));
          refs.strokeEl.setAttribute('y2', String(geom.y2));
        } else {
          refs.strokeEl.setAttribute(
            'd',
            `M ${geom.x1} ${geom.y1} Q ${geom.midX} ${geom.midY} ${geom.x2} ${geom.y2}`
          );
        }
        refs.pillEl.setAttribute('transform', `translate(${geom.labelX}, ${geom.labelY})`);
      }
    };

    const updateVisualState = () => {
      const {
        activeSlug,
        visibleSlugs: vSlugs,
        activeNeighborhoodSlugs: nbSlugs,
        outgoingNeighborSlugs: outSlugs,
        incomingNeighborSlugs: inSlugs,
      } = liveVisualRef.current;

      linkGroupSel.sort((a, b) => {
        const aAct = activeSlug && (a.sourceSlug === activeSlug || a.targetSlug === activeSlug) ? 1 : 0;
        const bAct = activeSlug && (b.sourceSlug === activeSlug || b.targetSlug === activeSlug) ? 1 : 0;
        return aAct - bAct;
      });

      for (let i = 0; i < edgeDomList.length; i++) {
        const { data: d, refs } = edgeDomList[i];
        const isOutgoing = activeSlug === d.sourceSlug;
        const isIncoming = activeSlug === d.targetSlug;
        const isConnected = isOutgoing || isIncoming;
        const bothVisible = vSlugs.has(d.sourceSlug) && vSlugs.has(d.targetSlug);

        let strokeColor = 'rgba(168, 121, 40, 0.35)';
        let strokeWidth = '1.4';
        let markerId = 'url(#arrowhead-default)';
        let edgeOpacity = bothVisible ? '0.9' : '0.12';

        if (activeSlug) {
          if (isOutgoing) {
            strokeColor = '#A87928';
            strokeWidth = '2.5';
            markerId = 'url(#arrowhead-outgoing)';
            edgeOpacity = '1';
          } else if (isIncoming) {
            strokeColor = '#0F766E';
            strokeWidth = '2.5';
            markerId = 'url(#arrowhead-incoming)';
            edgeOpacity = '1';
          } else {
            edgeOpacity = '0.1';
          }
        }

        refs.groupEl.setAttribute('opacity', edgeOpacity);
        refs.strokeEl.setAttribute('stroke', strokeColor);
        refs.strokeEl.setAttribute('stroke-width', strokeWidth);
        refs.strokeEl.setAttribute('marker-end', markerId);

        if (isConnected) {
          refs.pillEl.style.display = 'inline';
          refs.pillRectEl.setAttribute(
            'stroke',
            isOutgoing ? 'rgba(168, 121, 40, 0.65)' : 'rgba(15, 118, 110, 0.65)'
          );
          refs.pillTextEl.setAttribute('fill', isOutgoing ? 'var(--gold-radiance)' : 'var(--accent-teal-text)');
        } else {
          refs.pillEl.style.display = 'none';
        }
      }

      nodeSel.sort((a, b) => {
        const rank = (n: SimNode) => {
          if (activeSlug === n.slug) return 3;
          if (nbSlugs?.has(n.slug)) return 2;
          if (vSlugs.has(n.slug)) return 1;
          return 0;
        };
        return rank(a) - rank(b);
      });

      const pastelFillMap: Record<string, string> = {
        concept: '#EDE9FE',
        text: '#FCEFC7',
        tradition: '#FCE8DE',
        author: '#FEE2E2',
        practice: '#CCFBF1',
      };

      for (let i = 0; i < nodeItemsList.length; i++) {
        const { data: d, refs } = nodeItemsList[i];
        const cfg = TYPE_CONFIG[d.entityType] || TYPE_CONFIG.concept;
        const pastelFill = pastelFillMap[d.entityType] || '#FAF6EC';
        const isVisible = vSlugs.has(d.slug);
        const isSelected = activeSlug === d.slug;
        const isOutTarget = outSlugs.has(d.slug);
        const isInSource = inSlugs.has(d.slug);
        const isNeighbor = isOutTarget || isInSource;
        const neighborRingColor = isOutTarget && !isInSource ? '#A87928' : '#0F766E';

        let opacity = '1';
        if (activeSlug) {
          if (isSelected || isNeighbor) {
            opacity = '1';
          } else {
            opacity = isVisible ? '0.26' : '0.14';
          }
        } else if (!isVisible) {
          opacity = '0.16';
        }

        refs.groupEl.setAttribute('opacity', opacity);
        refs.neighborRingEl.style.display = !isSelected && isNeighbor ? 'inline' : 'none';
        refs.neighborRingEl.setAttribute('stroke', neighborRingColor);
        refs.activeHaloEl.style.display = isSelected ? 'inline' : 'none';

        refs.mainCircleEl.setAttribute('fill', isSelected ? '#F5D689' : pastelFill);
        refs.mainCircleEl.setAttribute(
          'stroke',
          isSelected ? '#A87928' : isNeighbor ? neighborRingColor : cfg.color
        );
        refs.mainCircleEl.setAttribute('stroke-width', isSelected ? '3.5' : isNeighbor ? '2.5' : '2');
        refs.mainCircleEl.setAttribute(
          'filter',
          isSelected ? 'url(#selected-node-glow)' : 'drop-shadow(0 2px 6px rgba(92, 67, 28, 0.16))'
        );

        refs.nameLabelEl.setAttribute(
          'fill',
          isSelected ? 'var(--gold-radiance)' : isNeighbor ? 'var(--text-vellum)' : 'var(--text-vellum)'
        );
        refs.nameLabelEl.setAttribute('font-weight', isSelected ? '700' : isNeighbor ? '600' : '600');

        if (refs.sanskritLabelEl) {
          refs.sanskritLabelEl.setAttribute(
            'fill',
            isSelected ? 'var(--gold-radiance)' : isNeighbor ? 'var(--text-dust)' : 'var(--text-dust)'
          );
        }
      }

      updatePositions();
    };

    const fitGraph = (animate: boolean) => {
      if (simNodes.length === 0) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (let i = 0; i < simNodes.length; i++) {
        const d = simNodes[i];
        minX = Math.min(minX, d.x - d.radius - 50);
        maxX = Math.max(maxX, d.x + d.radius + 50);
        minY = Math.min(minY, d.y - d.radius - 20);
        maxY = Math.max(maxY, d.y + d.radius + 45);
      }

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

    simulation.on('tick', updatePositions);

    updateVisualStateRef.current = updateVisualState;

    focusNodeRef.current = (slug: string) => {
      const target = simNodeBySlug.get(slug);
      if (!target) return;
      const currentTransform = d3.zoomTransform(svgEl);
      const targetScale = Math.max(currentTransform.k, 1.15);
      const clampedScale = Math.min(1.65, targetScale);
      const tx = GRAPH_CENTER_X - target.x * clampedScale;
      const ty = GRAPH_CENTER_Y - target.y * clampedScale;

      svg
        .transition()
        .duration(750)
        .ease(d3.easeCubicInOut)
        .call(zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(clampedScale));
    };

    resetFocusRef.current = () => {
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
    // Let D3 complete a brief subtle settle after initial paint and naturally stop at alphaMin
    simulation.alpha(0.08).restart();
    onRendered?.();

    return () => {
      simulation.stop();
      svg.on('.zoom', null);
      updateVisualStateRef.current = null;
      focusNodeRef.current = null;
      resetFocusRef.current = null;
      zoomByRef.current = null;
    };
  }, [positionedNodes, edges, edgePairIndexMap, svgRef, focusNodeRef, resetFocusRef, zoomByRef, onRendered]);

  useEffect(() => {
    updateVisualStateRef.current?.();
  }, [activeNode, visibleSlugs, activeNeighborhoodSlugs, outgoingNeighborSlugs, incomingNeighborSlugs]);

  return null;
}
