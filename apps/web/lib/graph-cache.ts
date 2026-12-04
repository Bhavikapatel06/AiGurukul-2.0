import {
  KnowledgeNodeDTO,
  KnowledgeEdgeDTO,
  GraphOverviewDTO,
  GraphEntityType,
} from '@ai-gurukul/types';
import { FALLBACK_GRAPH_OVERVIEW } from './knowledge-graph-fallback';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
const STORAGE_KEY = 'aigurukul_graph_overview_v1';
const MEMORY_FRESH_MS = 60_000;
const SESSION_TTL_MS = 5 * 60_000;
const REQUEST_TIMEOUT_MS = 12_000;

export const GRAPH_VIEWBOX_WIDTH = 1200;
export const GRAPH_VIEWBOX_HEIGHT = 760;
export const GRAPH_CENTER_X = GRAPH_VIEWBOX_WIDTH / 2;
export const GRAPH_CENTER_Y = GRAPH_VIEWBOX_HEIGHT / 2;

export const TYPE_CONFIG: Record<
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

export interface PositionedNode extends KnowledgeNodeDTO {
  x: number;
  y: number;
}

export interface GraphFetchResult {
  overview: GraphOverviewDTO;
  fromFallback: boolean;
  errorMessage: string | null;
}

interface StoredOverviewEntry {
  data: GraphOverviewDTO;
  savedAt: number;
}

let memoryCache: StoredOverviewEntry | null = null;
let inFlightOverviewPromise: Promise<GraphFetchResult> | null = null;

export function formatRelationshipLabel(rel: string): string {
  return rel.replace(/_/g, ' ');
}

export function getCachedGraphOverview(): { data: GraphOverviewDTO; isFresh: boolean } | null {
  const now = Date.now();
  if (memoryCache && now - memoryCache.savedAt < SESSION_TTL_MS) {
    return {
      data: memoryCache.data,
      isFresh: now - memoryCache.savedAt < MEMORY_FRESH_MS,
    };
  }

  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredOverviewEntry;
    if (
      !parsed?.data ||
      !Array.isArray(parsed.data.nodes) ||
      parsed.data.nodes.length === 0 ||
      now - parsed.savedAt >= SESSION_TTL_MS
    ) {
      return null;
    }
    memoryCache = parsed;
    return {
      data: parsed.data,
      isFresh: now - parsed.savedAt < MEMORY_FRESH_MS,
    };
  } catch {
    return null;
  }
}

function writeOverviewCache(data: GraphOverviewDTO): void {
  const entry: StoredOverviewEntry = { data, savedAt: Date.now() };
  memoryCache = entry;
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors
    }
  }
}

/**
 * Fetches `/graph/overview` using a simple CORS GET (no preflight OPTIONS round-trip)
 * with request deduplication and bounded timeout.
 */
export async function fetchGraphOverviewCached(forceRefresh = false): Promise<GraphFetchResult> {
  if (!forceRefresh) {
    const cached = getCachedGraphOverview();
    if (cached && cached.isFresh) {
      return { overview: cached.data, fromFallback: false, errorMessage: null };
    }
  }

  if (inFlightOverviewPromise) {
    return inFlightOverviewPromise;
  }

  inFlightOverviewPromise = (async (): Promise<GraphFetchResult> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(`${API_BASE_URL}/graph/overview`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const payload = (await res.json()) as {
        success?: boolean;
        data?: GraphOverviewDTO;
      };

      if (payload.success && payload.data && Array.isArray(payload.data.nodes) && payload.data.nodes.length > 0) {
        writeOverviewCache(payload.data);
        return {
          overview: payload.data,
          fromFallback: false,
          errorMessage: null,
        };
      }
      throw new Error('Empty knowledge graph payload');
    } catch {
      const stale = getCachedGraphOverview();
      if (stale) {
        return {
          overview: stale.data,
          fromFallback: false,
          errorMessage: 'Showing cached Knowledge Graph (live API refresh failed).',
        };
      }
      return {
        overview: FALLBACK_GRAPH_OVERVIEW,
        fromFallback: true,
        errorMessage:
          'Operating in offline mode with full canonical Vedic dataset (API server on port 5000 not connected).',
      };
    } finally {
      clearTimeout(timer);
      inFlightOverviewPromise = null;
    }
  })();

  return inFlightOverviewPromise;
}

/**
 * Computes fast deterministic initial coordinates in O(N) + light relaxation on small graphs,
 * replacing the legacy 160-iteration O(N^2) blocking layout pass.
 */
export function computeFastInitialPositions(
  nodes: KnowledgeNodeDTO[],
  edges: KnowledgeEdgeDTO[]
): PositionedNode[] {
  if (nodes.length === 0) return [];

  const centerX = GRAPH_VIEWBOX_WIDTH / 2;
  const centerY = 365;

  const typeLayoutConfig: Record<GraphEntityType, { rx: number; ry: number; offset: number }> = {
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

  for (const n of nodes) {
    grouped[n.entityType]?.push(n);
  }

  const working: PositionedNode[] = [];
  const bySlug = new Map<string, PositionedNode>();

  (Object.keys(grouped) as GraphEntityType[]).forEach((type) => {
    const list = grouped[type];
    const cfg = typeLayoutConfig[type];
    const count = list.length;
    if (count === 0) return;

    const angleStep = (2 * Math.PI) / count;
    const useSpiral = count > 14;

    for (let idx = 0; idx < count; idx++) {
      const node = list[idx];
      const angle = idx * angleStep + cfg.offset;
      const bandScale = useSpiral ? 0.72 + (idx % 3) * 0.18 : 1;
      const item: PositionedNode = {
        ...node,
        x: Math.round(
          Math.max(95, Math.min(GRAPH_VIEWBOX_WIDTH - 95, centerX + cfg.rx * bandScale * Math.cos(angle)))
        ),
        y: Math.round(
          Math.max(55, Math.min(GRAPH_VIEWBOX_HEIGHT - 78, centerY + cfg.ry * bandScale * Math.sin(angle)))
        ),
      };
      working.push(item);
      bySlug.set(node.slug, item);
    }
  });

  // Only run light relaxation for small graphs; larger datasets let D3 Barnes-Hut quadtree settle them
  if (working.length <= 50) {
    for (let iter = 0; iter < 24; iter++) {
      for (let i = 0; i < working.length; i++) {
        const a = working[i];
        for (let j = i + 1; j < working.length; j++) {
          const b = working[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const nx = dx / 146;
          const ny = dy / 92;
          const d = Math.hypot(nx, ny);
          if (d < 1 && d > 0.0001) {
            const push = (1 - d) * 0.55;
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
          const pull = (d - 330) * 0.006;
          const fx = (dx / d) * pull;
          const fy = (dy / d) * pull;
          a.x += fx;
          a.y += fy;
          b.x -= fx;
          b.y -= fy;
        }
      }

      for (const p of working) {
        p.x = Math.round(Math.max(95, Math.min(GRAPH_VIEWBOX_WIDTH - 95, p.x)));
        p.y = Math.round(Math.max(55, Math.min(GRAPH_VIEWBOX_HEIGHT - 78, p.y)));
      }
    }
  }

  return working;
}
