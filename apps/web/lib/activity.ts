'use client';

import { ActivityEventType, ActivityFeature, DeviceCategory } from '@ai-gurukul/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface TrackActivityPayload {
  eventType: ActivityEventType;
  feature: ActivityFeature;
  path?: string;
  entityId?: string;
  entityTitle?: string;
  metadata?: Record<string, unknown>;
  durationSeconds?: number;
}

const recentClientEvents = new Map<string, number>();

function getClientDeviceType(): DeviceCategory {
  if (typeof window === 'undefined') return 'unknown';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

/**
 * Fires a lightweight, non-blocking activity event to POST /api/v1/activity.
 * Automatically deduplicates rapid identical events within a 4-second window.
 */
export function trackActivity(payload: TrackActivityPayload): void {
  if (typeof window === 'undefined') return;

  const resolvedPath = payload.path || window.location.pathname || '/';
  const dedupKey = `${payload.eventType}:${payload.feature}:${resolvedPath}:${payload.entityId || ''}`;
  const now = Date.now();
  const lastSent = recentClientEvents.get(dedupKey);

  if (lastSent && now - lastSent < 4000) {
    return;
  }
  recentClientEvents.set(dedupKey, now);

  if (recentClientEvents.size > 200) {
    for (const [k, ts] of recentClientEvents.entries()) {
      if (now - ts > 15000) recentClientEvents.delete(k);
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  try {
    const token = localStorage.getItem('aigurukul_access_token');
    const storedUser = localStorage.getItem('aigurukul_user');
    if (!token || !storedUser) {
      return;
    }
    headers['Authorization'] = `Bearer ${token}`;
  } catch {
    return;
  }

  const body = JSON.stringify({
    eventType: payload.eventType,
    feature: payload.feature,
    path: resolvedPath,
    entityId: payload.entityId,
    entityTitle: payload.entityTitle,
    metadata: payload.metadata,
    durationSeconds: payload.durationSeconds,
    deviceType: getClientDeviceType(),
  });

  try {
    void fetch(`${API_BASE_URL}/activity`, {
      method: 'POST',
      headers,
      body,
      credentials: 'include',
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never interrupt UX on telemetry failure
  }
}
