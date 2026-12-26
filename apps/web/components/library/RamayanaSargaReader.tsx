'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface RamayanaShloka {
  n: string;
  sa: string;
  en: string;
  hi?: string;
}

export interface RamayanaSarga {
  sarga: number;
  shlokaCount: number;
  shlokas: RamayanaShloka[];
}

export interface RamayanaKandaData {
  kanda: string;
  number: number;
  title: string;
  sanskritTitle: string;
  sargaCount: number;
  shlokaCount: number;
  sourceUrl: string;
  sargas: RamayanaSarga[];
}

export const RAMAYANA_KANDA_MAP: Record<
  string,
  { slug: string; sargaCount: number; shlokaCount: number }
> = {
  'ram-kanda-1': { slug: 'bala-kanda', sargaCount: 77, shlokaCount: 1638 },
  'ram-kanda-2': { slug: 'ayodhya-kanda', sargaCount: 119, shlokaCount: 3806 },
  'ram-kanda-3': { slug: 'aranya-kanda', sargaCount: 76, shlokaCount: 1846 },
  'ram-kanda-4': { slug: 'kishkindha-kanda', sargaCount: 67, shlokaCount: 1966 },
  'ram-kanda-5': { slug: 'sundara-kanda', sargaCount: 68, shlokaCount: 2219 },
  'ram-kanda-6': { slug: 'yuddha-kanda', sargaCount: 128, shlokaCount: 4716 },
  'ram-kanda-7': { slug: 'uttara-kanda', sargaCount: 113, shlokaCount: 2718 },
};

const kandaDataCache = new Map<string, RamayanaKandaData>();

function formatShlokaLabel(rawN: string): string {
  const parts = rawN
    .split(/[\s,]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length <= 1) return (parts[0] || rawN).replace(/-/g, '–');
  return `${parts[0]}–${parts[parts.length - 1]}`;
}

interface RamayanaSargaReaderProps {
  kandaSlug: string;
  kandaTitle: string;
  sanskritTitle: string;
  initialSarga?: number;
  fontSizeScale: number;
  onSargaChange?: (sargaNumber: number) => void;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export function RamayanaSargaReader({
  kandaSlug,
  kandaTitle,
  sanskritTitle,
  initialSarga = 1,
  fontSizeScale,
  onSargaChange,
  summaryInfo,
  footerActions,
}: RamayanaSargaReaderProps) {
  const [kandaData, setKandaData] = useState<RamayanaKandaData | null>(
    () => kandaDataCache.get(kandaSlug) || null,
  );
  const [loading, setLoading] = useState<boolean>(() => !kandaDataCache.has(kandaSlug));
  const [error, setError] = useState<string | null>(null);
  const [activeSargaNum, setActiveSargaNum] = useState<number>(initialSarga);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('both');
  const [shlokaQuery, setShlokaQuery] = useState<string>('');
  const [selectedShlokaN, setSelectedShlokaN] = useState<string | null>(null);
  const [showSargaGrid, setShowSargaGrid] = useState<boolean>(false);
  const [speakingVerseId, setSpeakingVerseId] = useState<string | null>(null);
  const readerTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveSargaNum(initialSarga);
    setShlokaQuery('');
    setSelectedShlokaN(null);
    setShowSargaGrid(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
  }, [kandaSlug, initialSarga]);

  useEffect(() => {
    const cached = kandaDataCache.get(kandaSlug);
    if (cached) {
      setKandaData(cached);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/data/ramayana/${kandaSlug}.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Unable to load ${kandaTitle} (${res.status})`);
        }
        return res.json() as Promise<RamayanaKandaData>;
      })
      .then((data) => {
        if (cancelled) return;
        kandaDataCache.set(kandaSlug, data);
        setKandaData(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load Sargas');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [kandaSlug, kandaTitle]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentSarga = useMemo(() => {
    if (!kandaData || kandaData.sargas.length === 0) return null;
    return kandaData.sargas.find((s) => s.sarga === activeSargaNum) || kandaData.sargas[0];
  }, [kandaData, activeSargaNum]);

  const filteredShlokas = useMemo(() => {
    if (!currentSarga) return [];
    const q = shlokaQuery.trim().toLowerCase();
    if (!q) return currentSarga.shlokas;
    return currentSarga.shlokas.filter(
      (sh) =>
        sh.n.toLowerCase().includes(q) ||
        sh.sa.toLowerCase().includes(q) ||
        sh.en.toLowerCase().includes(q) ||
        (sh.hi ? sh.hi.toLowerCase().includes(q) : false),
    );
  }, [currentSarga, shlokaQuery]);

  const activeShloka = useMemo(() => {
    if (filteredShlokas.length === 0) return null;
    if (selectedShlokaN) {
      const match = filteredShlokas.find((s) => s.n === selectedShlokaN);
      if (match) return match;
    }
    return filteredShlokaDefault(filteredShlokas);
  }, [filteredShlokas, selectedShlokaN]);

  const activeShlokaIdx = useMemo(() => {
    if (!activeShloka) return -1;
    return filteredShlokas.findIndex((s) => s.n === activeShloka.n);
  }, [filteredShlokas, activeShloka]);

  const prevShloka = activeShlokaIdx > 0 ? filteredShlokas[activeShlokaIdx - 1] : null;
  const nextShloka =
    activeShlokaIdx >= 0 && activeShlokaIdx < filteredShlokas.length - 1
      ? filteredShlokas[activeShlokaIdx + 1]
      : null;

  const handleSelectShloka = (shlokaNum: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
    setSelectedShlokaN(shlokaNum);
  };

  const selectSarga = (sargaNum: number) => {
    setActiveSargaNum(sargaNum);
    setShlokaQuery('');
    setSelectedShlokaN(null);
    setShowSargaGrid(false);
    onSargaChange?.(sargaNum);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
  };

  const toggleSpeakShloka = (sh: RamayanaShloka, verseId: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingVerseId === verseId) {
      window.speechSynthesis.cancel();
      setSpeakingVerseId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText =
      translationMode === 'hi' && sh.hi ? `${sh.sa}. ${sh.hi}` : `${sh.sa}. ${sh.en}`;
    const utt = new SpeechSynthesisUtterance(spokenText);
    utt.rate = 0.88;
    utt.pitch = 0.96;
    utt.onend = () => setSpeakingVerseId(null);
    utt.onerror = () => setSpeakingVerseId(null);
    window.speechSynthesis.speak(utt);
    setSpeakingVerseId(verseId);
  };

  const totalSargas = kandaData?.sargaCount ?? 0;
  const sargaIndex = kandaData
    ? kandaData.sargas.findIndex((s) => s.sarga === (currentSarga?.sarga ?? activeSargaNum))
    : -1;
  const prevSarga =
    kandaData && sargaIndex > 0 ? kandaData.sargas[sargaIndex - 1].sarga : null;
  const nextSarga =
    kandaData && sargaIndex >= 0 && sargaIndex < kandaData.sargas.length - 1
      ? kandaData.sargas[sargaIndex + 1].sarga
      : null;

  if (loading) {
    return (
      <div
        style={{
          padding: '2.5rem 1.5rem',
          textAlign: 'center',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          background: 'var(--surface-inset)',
          color: 'var(--gold-sacred)',
          fontSize: '0.92rem',
        }}
      >
        Loading all {kandaTitle} Sargas &amp; Sanskrit Shlokas...
      </div>
    );
  }

  if (error || !kandaData || !currentSarga) {
    return (
      <div
        style={{
          padding: '1.5rem',
          textAlign: 'center',
          borderRadius: '10px',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          background: 'rgba(239, 68, 68, 0.08)',
          color: 'var(--accent-red-text)',
          fontSize: '0.9rem',
        }}
      >
        {error || 'Unable to load Sargas'}
      </div>
    );
  }

  const activeShortLabel = activeShloka ? formatShlokaLabel(activeShloka.n) : '';
  const activeVerseId = activeShloka
    ? `${kandaSlug}-${currentSarga.sarga}-${activeShloka.n}-${activeShlokaIdx}`
    : '';

  return (
    <div
      ref={readerTopRef}
      style={{ flex: '1 1 0%', minHeight: 0, display: 'flex', flexDirection: 'column' }}
    >
      <ScriptureReaderLayout
        contextLabel={`${kandaTitle} (${sanskritTitle}) · Sarga ${currentSarga.sarga} of ${totalSargas}`}
        contextBadge={`${currentSarga.shlokaCount} Blocks`}
        subChapterNav={
          <>
            <button
              type="button"
              disabled={prevSarga === null}
              onClick={() => prevSarga !== null && selectSarga(prevSarga)}
              style={{
                padding: '0.32rem 0.62rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: prevSarga !== null ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: prevSarga !== null ? 'pointer' : 'not-allowed',
                opacity: prevSarga !== null ? 1 : 0.45,
              }}
            >
              ← Prev
            </button>

            <select
              aria-label="Select Sarga"
              value={currentSarga.sarga}
              onChange={(e) => selectSarga(Number(e.target.value))}
              style={{
                padding: '0.34rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-input)',
                color: 'var(--text-vellum)',
                fontSize: '0.78rem',
                fontWeight: 600,
                outline: 'none',
                maxWidth: '215px',
              }}
            >
              {kandaData.sargas.map((s) => (
                <option
                  key={s.sarga}
                  value={s.sarga}
                  style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}
                >
                  Sarga {s.sarga} ({s.shlokaCount} blocks)
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={nextSarga === null}
              onClick={() => nextSarga !== null && selectSarga(nextSarga)}
              style={{
                padding: '0.32rem 0.62rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: nextSarga !== null ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: nextSarga !== null ? 'pointer' : 'not-allowed',
                opacity: nextSarga !== null ? 1 : 0.45,
              }}
            >
              Next →
            </button>

            <button
              type="button"
              onClick={() => setShowSargaGrid((p) => !p)}
              style={{
                padding: '0.32rem 0.62rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: showSargaGrid ? 'rgba(229, 188, 100, 0.24)' : 'var(--surface-pill)',
                color: 'var(--gold-radiance)',
                fontSize: '0.74rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {showSargaGrid ? 'Hide Sargas ▴' : `All ${totalSargas} Sargas ▾`}
            </button>
          </>
        }
        subChapterGrid={
          showSargaGrid ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(78px, 1fr))',
                gap: '0.38rem',
                maxHeight: '200px',
                overflowY: 'auto',
                padding: '0.75rem',
                borderRadius: '10px',
                background: 'var(--surface-inset)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {kandaData.sargas.map((s) => {
                const isCurr = s.sarga === currentSarga.sarga;
                return (
                  <button
                    key={s.sarga}
                    type="button"
                    onClick={() => selectSarga(s.sarga)}
                    style={{
                      padding: '0.34rem 0.28rem',
                      borderRadius: '6px',
                      border: isCurr
                        ? '1px solid var(--gold-sacred)'
                        : '1px solid var(--border-soft)',
                      background: isCurr ? 'rgba(229, 188, 100, 0.25)' : 'var(--surface-pill)',
                      color: isCurr ? 'var(--gold-radiance)' : 'var(--text-dust)',
                      fontSize: '0.74rem',
                      fontWeight: isCurr ? 700 : 500,
                      cursor: 'pointer',
                    }}
                    title={`Sarga ${s.sarga} (${s.shlokaCount} shlokas)`}
                  >
                    Sarga {s.sarga}
                  </button>
                );
              })}
            </div>
          ) : undefined
        }
        shlokaBadge={activeShloka ? `${currentSarga.sarga}.${activeShortLabel}` : `Sarga ${currentSarga.sarga}`}
        shlokaMeta={`${kandaTitle} · Sarga ${currentSarga.sarga}`}
        isSpeaking={Boolean(activeShloka && speakingVerseId === activeVerseId)}
        onToggleSpeak={
          activeShloka ? () => toggleSpeakShloka(activeShloka, activeVerseId) : undefined
        }
        hasActiveVerse={Boolean(activeShloka)}
        emptyMessage={`No shlokas matched "${shlokaQuery}" in Sarga ${currentSarga.sarga}.`}
        verseBody={
          activeShloka ? (
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: `calc(1.22rem * ${fontSizeScale})`,
                  lineHeight: 1.68,
                  color: 'var(--gold-radiance)',
                  whiteSpace: 'pre-line',
                  marginBottom: '0.85rem',
                  fontWeight: 600,
                }}
              >
                {activeShloka.sa}
              </div>

              {(translationMode === 'en' || translationMode === 'both') && activeShloka.en && (
                <div
                  style={{
                    fontSize: `calc(0.95rem * ${fontSizeScale})`,
                    lineHeight: 1.64,
                    color: 'var(--text-vellum)',
                    paddingTop: '0.7rem',
                    borderTop: '1px solid var(--border-soft)',
                  }}
                >
                  {activeShloka.en}
                </div>
              )}

              {(translationMode === 'hi' || translationMode === 'both') && activeShloka.hi && (
                <div
                  style={{
                    fontSize: `calc(0.93rem * ${fontSizeScale})`,
                    lineHeight: 1.64,
                    color: 'var(--text-dust)',
                    paddingTop: translationMode === 'both' ? '0.55rem' : '0.7rem',
                    marginTop: translationMode === 'both' ? '0.55rem' : 0,
                    borderTop: '1px solid var(--border-soft)',
                  }}
                >
                  {activeShloka.hi}
                </div>
              )}
            </div>
          ) : null
        }
        hasPrevShloka={Boolean(prevShloka)}
        hasNextShloka={Boolean(nextShloka)}
        onPrevShloka={() => prevShloka && handleSelectShloka(prevShloka.n)}
        onNextShloka={() => nextShloka && handleSelectShloka(nextShloka.n)}
        counterLabel={
          activeShloka
            ? `Viewing Shloka ${currentSarga.sarga}.${activeShortLabel} (${filteredShlokas.length} blocks)`
            : `0 blocks matched`
        }
        compactCounterLabel={
          activeShloka
            ? `${currentSarga.sarga}.${activeShortLabel} · ${activeShlokaIdx + 1}/${filteredShlokas.length}`
            : `0/${currentSarga.shlokaCount}`
        }
        searchQuery={shlokaQuery}
        onSearchChange={setShlokaQuery}
        searchPlaceholder="Search shloka # or keyword..."
        selectHeading={`Select Shloka (${filteredShlokas.length}${shlokaQuery.trim() ? ` of ${currentSarga.shlokaCount}` : ''} blocks)`}
        pills={filteredShlokas.map((sh) => ({
          key: `${currentSarga.sarga}-${sh.n}`,
          label: `${currentSarga.sarga}.${formatShlokaLabel(sh.n)}`,
          title: `View Shloka ${currentSarga.sarga}.${sh.n}`,
          isActive: activeShloka?.n === sh.n,
          onClick: () => handleSelectShloka(sh.n),
        }))}
        controlsRow={
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--surface-pill)',
              border: '1px solid var(--border-soft)',
              borderRadius: '7px',
              padding: '2px',
              gap: '2px',
            }}
          >
            {(
              [
                { id: 'both', label: 'EN + हिं' },
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिन्दी' },
              ] as const
            ).map((opt) => {
              const active = translationMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTranslationMode(opt.id)}
                  style={{
                    padding: '0.28rem 0.62rem',
                    borderRadius: '5px',
                    border: 'none',
                    background: active ? 'rgba(229, 188, 100, 0.28)' : 'transparent',
                    color: active ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    fontSize: '0.78rem',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        }
        summaryInfo={summaryInfo}
        sourceCredit="Source: Vālmīki Rāmāyaṇa · Ramayana.com"
        footerActions={footerActions}
      />
    </div>
  );
}

function filteredShlokaDefault(list: RamayanaShloka[]): RamayanaShloka | null {
  return list.length > 0 ? list[0] : null;
}
