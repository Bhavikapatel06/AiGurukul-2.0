'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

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

// Module-level cache so switching back to a previously opened Kanda is instant
const kandaDataCache = new Map<string, RamayanaKandaData>();

interface RamayanaSargaReaderProps {
  kandaSlug: string;
  kandaTitle: string;
  sanskritTitle: string;
  initialSarga?: number;
  fontSizeScale: number;
  onSargaChange?: (sargaNumber: number) => void;
}

export function RamayanaSargaReader({
  kandaSlug,
  kandaTitle,
  sanskritTitle,
  initialSarga = 1,
  fontSizeScale,
  onSargaChange,
}: RamayanaSargaReaderProps) {
  const [kandaData, setKandaData] = useState<RamayanaKandaData | null>(
    () => kandaDataCache.get(kandaSlug) || null
  );
  const [loading, setLoading] = useState<boolean>(() => !kandaDataCache.has(kandaSlug));
  const [error, setError] = useState<string | null>(null);
  const [activeSargaNum, setActiveSargaNum] = useState<number>(initialSarga);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('both');
  const [shlokaQuery, setShlokaQuery] = useState<string>('');
  const [showSargaGrid, setShowSargaGrid] = useState<boolean>(false);
  const [speakingVerseId, setSpeakingVerseId] = useState<string | null>(null);
  const readerTopRef = useRef<HTMLDivElement | null>(null);

  // Sync activeSargaNum when switching between Kandas
  useEffect(() => {
    setActiveSargaNum(initialSarga);
    setShlokaQuery('');
    setShowSargaGrid(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
  }, [kandaSlug, initialSarga]);

  // Fetch Kanda JSON once and cache in memory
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

  // Stop speech when unmounted
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentSarga = useMemo(() => {
    if (!kandaData || kandaData.sargas.length === 0) return null;
    return (
      kandaData.sargas.find((s) => s.sarga === activeSargaNum) || kandaData.sargas[0]
    );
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
        (sh.hi ? sh.hi.toLowerCase().includes(q) : false)
    );
  }, [currentSarga, shlokaQuery]);

  const selectSarga = (sargaNum: number) => {
    setActiveSargaNum(sargaNum);
    setShlokaQuery('');
    setShowSargaGrid(false);
    onSargaChange?.(sargaNum);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
    readerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      translationMode === 'hi' && sh.hi
        ? `${sh.sa}. ${sh.hi}`
        : `${sh.sa}. ${sh.en}`;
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

  return (
    <div ref={readerTopRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Sarga Navigation & Filter Bar */}
      <div
        style={{
          background: 'var(--surface-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
          padding: '0.95rem 1.05rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.8rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.65rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '0.72rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--gold-sacred)',
                fontWeight: 700,
              }}
            >
              {sanskritTitle} · {kandaTitle}
            </span>
            {kandaData && (
              <span
                style={{
                  fontSize: '0.72rem',
                  padding: '0.15rem 0.55rem',
                  borderRadius: '999px',
                  background: 'var(--surface-pill)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--gold-radiance)',
                  fontWeight: 600,
                }}
              >
                {kandaData.sargaCount} Sargas · {kandaData.shlokaCount.toLocaleString()} Shloka Blocks
              </span>
            )}
          </div>

          {/* Language Display Toggle */}
          <div
            style={{
              display: 'inline-flex',
              background: 'var(--surface-input)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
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
                    borderRadius: '6px',
                    border: 'none',
                    background: active ? 'var(--surface-hover-soft)' : 'transparent',
                    color: active ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    fontSize: '0.74rem',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sarga Selector Row */}
        {kandaData && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', flex: '1 1 300px' }}>
              <button
                type="button"
                disabled={prevSarga === null}
                onClick={() => prevSarga !== null && selectSarga(prevSarga)}
                style={{
                  padding: '0.38rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  background: prevSarga !== null ? 'var(--surface-pill)' : 'transparent',
                  color: prevSarga !== null ? 'var(--gold-radiance)' : 'var(--text-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: prevSarga !== null ? 'pointer' : 'not-allowed',
                  opacity: prevSarga !== null ? 1 : 0.45,
                }}
              >
                ← Prev
              </button>

              <select
                aria-label="Select Sarga"
                value={currentSarga?.sarga ?? activeSargaNum}
                onChange={(e) => selectSarga(Number(e.target.value))}
                style={{
                  padding: '0.4rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--surface-input)',
                  color: 'var(--text-vellum)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  minWidth: '185px',
                }}
              >
                {kandaData.sargas.map((s) => (
                  <option
                    key={s.sarga}
                    value={s.sarga}
                    style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}
                  >
                    Sarga {s.sarga} of {totalSargas} ({s.shlokaCount} shlokas)
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={nextSarga === null}
                onClick={() => nextSarga !== null && selectSarga(nextSarga)}
                style={{
                  padding: '0.38rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  background: nextSarga !== null ? 'var(--surface-pill)' : 'transparent',
                  color: nextSarga !== null ? 'var(--gold-radiance)' : 'var(--text-muted)',
                  fontSize: '0.78rem',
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
                  padding: '0.38rem 0.75rem',
                  borderRadius: '6px',
                  border: showSargaGrid
                    ? '1px solid var(--accent-vaidya)'
                    : '1px solid var(--border-subtle)',
                  background: showSargaGrid ? 'var(--surface-hover-soft)' : 'var(--surface-pill)',
                  color: showSargaGrid ? 'var(--accent-teal-text)' : 'var(--gold-sacred)',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {showSargaGrid ? 'Hide All Sargas' : `All ${totalSargas} Sargas`}
              </button>
            </div>

            {/* In-Sarga Filter / Verse Jump */}
            <div style={{ position: 'relative', flex: '0 1 230px', minWidth: '175px' }}>
              <input
                type="text"
                value={shlokaQuery}
                onChange={(e) => setShlokaQuery(e.target.value)}
                placeholder="Filter shloka # or text..."
                aria-label="Filter shlokas in current Sarga"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '0.38rem 1.75rem 0.38rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--surface-input)',
                  color: 'var(--text-vellum)',
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              />
              {shlokaQuery && (
                <button
                  type="button"
                  onClick={() => setShlokaQuery('')}
                  aria-label="Clear filter"
                  style={{
                    position: 'absolute',
                    right: '0.45rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-dust)',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Collapsible All-Sargas Quick Picker Grid */}
        {showSargaGrid && kandaData && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))',
              gap: '0.4rem',
              maxHeight: '210px',
              overflowY: 'auto',
              padding: '0.65rem',
              borderRadius: '8px',
              background: 'var(--surface-input)',
              border: '1px solid var(--border-soft)',
            }}
          >
            {kandaData.sargas.map((s) => {
              const isCurr = s.sarga === currentSarga?.sarga;
              return (
                <button
                  key={s.sarga}
                  type="button"
                  onClick={() => selectSarga(s.sarga)}
                  style={{
                    padding: '0.35rem 0.3rem',
                    borderRadius: '6px',
                    border: isCurr
                      ? '1px solid var(--gold-sacred)'
                      : '1px solid var(--border-soft)',
                    background: isCurr ? 'var(--surface-hover-soft)' : 'var(--surface-pill)',
                    color: isCurr ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    fontSize: '0.74rem',
                    fontWeight: isCurr ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                  title={`Sarga ${s.sarga} (${s.shlokaCount} shlokas)`}
                >
                  Sarga {s.sarga}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading / Error State */}
      {loading && (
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
      )}

      {error && (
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
          {error}
        </div>
      )}

      {/* Active Sarga Shlokas List */}
      {!loading && !error && currentSarga && (
        <>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
              paddingBottom: '0.35rem',
              borderBottom: '1px solid var(--border-soft)',
            }}
          >
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--gold-sacred)', letterSpacing: '0.04em' }}>
              {kandaTitle} · Sarga {currentSarga.sarga} ({filteredShlokas.length}
              {shlokaQuery ? ` of ${currentSarga.shlokaCount}` : ''} Shlokas)
            </div>
          </div>

          {filteredShlokas.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-dust)', fontSize: '0.88rem' }}>
              No shlokas matched &ldquo;{shlokaQuery}&rdquo; in Sarga {currentSarga.sarga}.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {filteredShlokas.map((sh, idx) => {
                const verseId = `${kandaSlug}-${currentSarga.sarga}-${sh.n}-${idx}`;
                const isSpeaking = speakingVerseId === verseId;
                return (
                  <article
                    key={verseId}
                    className="library-shloka-box"
                    style={{
                      background: 'var(--surface-inset)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '10px',
                      padding: '1.15rem 1.3rem',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    {/* Verse Pill & Recite Button */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          color: 'var(--gold-sacred)',
                          background: 'var(--surface-pill)',
                          border: '1px solid var(--border-subtle)',
                          padding: '0.16rem 0.55rem',
                          borderRadius: '999px',
                        }}
                      >
                        {kandaTitle} · {currentSarga.sarga}.{sh.n}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleSpeakShloka(sh, verseId)}
                        title={isSpeaking ? 'Stop recitation' : 'Recite shloka'}
                        style={{
                          padding: '0.22rem 0.55rem',
                          borderRadius: '6px',
                          border: isSpeaking
                            ? '1px solid var(--gold-sacred)'
                            : '1px solid var(--border-subtle)',
                          background: isSpeaking ? 'var(--surface-hover-soft)' : 'var(--surface-pill)',
                          color: isSpeaking ? 'var(--gold-radiance)' : 'var(--text-dust)',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                      >
                        <span>{isSpeaking ? '■ Stop' : '🔊 Recite'}</span>
                      </button>
                    </div>

                    {/* Devanagari Sanskrit Shloka */}
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: `calc(1.22rem * ${fontSizeScale})`,
                        lineHeight: 1.68,
                        color: 'var(--gold-radiance)',
                        whiteSpace: 'pre-line',
                        marginBottom: '0.8rem',
                      }}
                    >
                      {sh.sa}
                    </div>

                    {/* English Meaning */}
                    {(translationMode === 'en' || translationMode === 'both') && sh.en && (
                      <div
                        style={{
                          fontSize: `calc(0.95rem * ${fontSizeScale})`,
                          lineHeight: 1.62,
                          color: 'var(--text-vellum)',
                          paddingTop: '0.65rem',
                          borderTop: '1px solid var(--border-soft)',
                        }}
                      >
                        {sh.en}
                      </div>
                    )}

                    {/* Hindi Bhavartha */}
                    {(translationMode === 'hi' || translationMode === 'both') && sh.hi && (
                      <div
                        style={{
                          fontSize: `calc(0.92rem * ${fontSizeScale})`,
                          lineHeight: 1.62,
                          color: 'var(--text-dust)',
                          paddingTop: translationMode === 'both' ? '0.55rem' : '0.65rem',
                          marginTop: translationMode === 'both' ? '0.55rem' : 0,
                          borderTop: '1px solid var(--border-soft)',
                        }}
                      >
                        {sh.hi}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Prev/Next Sarga Navigation & Source Credit */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              disabled={prevSarga === null}
              onClick={() => prevSarga !== null && selectSarga(prevSarga)}
              className="btn-outline-sacred"
              style={{
                padding: '0.45rem 0.95rem',
                fontSize: '0.82rem',
                opacity: prevSarga === null ? 0.45 : 1,
                cursor: prevSarga === null ? 'not-allowed' : 'pointer',
              }}
            >
              ← Previous Sarga
            </button>

            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Source: Valmiki Ramayana · Ramayana.com (Ved Vyas Foundation)
            </span>

            <button
              type="button"
              disabled={nextSarga === null}
              onClick={() => nextSarga !== null && selectSarga(nextSarga)}
              className="btn-sacred"
              style={{
                padding: '0.45rem 1.05rem',
                fontSize: '0.82rem',
                opacity: nextSarga === null ? 0.45 : 1,
                cursor: nextSarga === null ? 'not-allowed' : 'pointer',
              }}
            >
              Next Sarga →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
