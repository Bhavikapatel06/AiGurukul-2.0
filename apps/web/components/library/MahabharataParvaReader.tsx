'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface MahabharataVerseItem {
  n: number;
  u?: string;
  p?: number;
  vg?: number;
  sa: string;
  tr: string;
  en: string;
}

export interface MahabharataAdhyayaMeta {
  n: number;
  td: string;
  te: string;
  up: string;
  vc: number;
  f: string;
}

export interface MahabharataParvaIndexItem {
  num: number;
  roman: string;
  slug: string;
  dev: string;
  iast: string;
  eng: string;
  adhyayaCount: number;
  verseCount: number;
  adhyayas: MahabharataAdhyayaMeta[];
}

export interface MahabharataIndexData {
  source: string;
  totalParvas: number;
  totalAdhyayas: number;
  totalVerses: number;
  parvas: MahabharataParvaIndexItem[];
}

export interface MahabharataAdhyayaContent {
  n: number;
  td: string;
  te: string;
  up: string;
  vs: MahabharataVerseItem[];
}

export interface MahabharataChunkPayload {
  parva: number;
  name: string;
  dev: string;
  adhyayas: Record<string, MahabharataAdhyayaContent>;
}

export interface MahabharataParvaReaderProps {
  parvaNumber: number;
  parvaTitle: string;
  sanskritTitle: string;
  initialAdhyaya?: number;
  fontSizeScale?: number;
  onAdhyayaChange?: (adhyayaNumber: number) => void;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export const MAHABHARATA_PARVA_MAP: Record<
  string,
  { parvaNum: number; adhyayaCount: number; verseCount: number; iastName: string }
> = {
  'maha-parva-1': { parvaNum: 1, adhyayaCount: 260, verseCount: 10961, iastName: 'Ādiparva' },
  'maha-parva-2': { parvaNum: 2, adhyayaCount: 103, verseCount: 4383, iastName: 'Sabhāparva' },
  'maha-parva-3': { parvaNum: 3, adhyayaCount: 315, verseCount: 12211, iastName: 'Vanaparva' },
  'maha-parva-4': { parvaNum: 4, adhyayaCount: 78, verseCount: 3482, iastName: 'Virāṭaparva' },
  'maha-parva-5': { parvaNum: 5, adhyayaCount: 196, verseCount: 6713, iastName: 'Udyogaparva' },
  'maha-parva-6': { parvaNum: 6, adhyayaCount: 122, verseCount: 5958, iastName: 'Bhīṣmaparva' },
  'maha-parva-7': { parvaNum: 7, adhyayaCount: 203, verseCount: 10020, iastName: 'Droṇaparva' },
  'maha-parva-8': { parvaNum: 8, adhyayaCount: 100, verseCount: 4955, iastName: 'Karṇaparva' },
  'maha-parva-9': { parvaNum: 9, adhyayaCount: 66, verseCount: 3606, iastName: 'Śalyaparva' },
  'maha-parva-10': { parvaNum: 10, adhyayaCount: 18, verseCount: 817, iastName: 'Sauptikaparva' },
  'maha-parva-11': { parvaNum: 11, adhyayaCount: 27, verseCount: 814, iastName: 'Strīparva' },
  'maha-parva-12': { parvaNum: 12, adhyayaCount: 371, verseCount: 14831, iastName: 'Śāntiparva' },
  'maha-parva-13': { parvaNum: 13, adhyayaCount: 274, verseCount: 11197, iastName: 'Anuśāsanaparva' },
  'maha-parva-14': { parvaNum: 14, adhyayaCount: 118, verseCount: 4547, iastName: 'Āśvamedhikaparva' },
  'maha-parva-15': { parvaNum: 15, adhyayaCount: 41, verseCount: 1109, iastName: 'Āśramavāsikaparva' },
  'maha-parva-16': { parvaNum: 16, adhyayaCount: 9, verseCount: 307, iastName: 'Mausalaparva' },
  'maha-parva-17': { parvaNum: 17, adhyayaCount: 3, verseCount: 116, iastName: 'Mahāprasthānikaparva' },
  'maha-parva-18': { parvaNum: 18, adhyayaCount: 6, verseCount: 336, iastName: 'Svargārohaṇaparva' },
};

let indexCache: MahabharataIndexData | null = null;
const chunkCache: Record<string, MahabharataChunkPayload> = {};

export function MahabharataParvaReader({
  parvaNumber,
  parvaTitle,
  sanskritTitle,
  initialAdhyaya = 1,
  fontSizeScale = 1,
  onAdhyayaChange,
  summaryInfo,
  footerActions,
}: MahabharataParvaReaderProps) {
  const [indexData, setIndexData] = useState<MahabharataIndexData | null>(indexCache);
  const [chunkData, setChunkData] = useState<MahabharataChunkPayload | null>(null);
  const [activeAdhyayaNum, setActiveAdhyayaNum] = useState<number>(initialAdhyaya);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [showTransliteration, setShowTransliteration] = useState<boolean>(true);
  const [boriOnly, setBoriOnly] = useState<boolean>(false);
  const [shlokaQuery, setShlokaQuery] = useState<string>('');
  const [selectedShlokaNum, setSelectedShlokaNum] = useState<number>(1);
  const [adhyayaPickerOpen, setAdhyayaPickerOpen] = useState<boolean>(false);
  const [adhyayaPickerQuery, setAdhyayaPickerQuery] = useState<string>('');
  const [speakingVerseKey, setSpeakingVerseKey] = useState<string | null>(null);

  useEffect(() => {
    let restored = initialAdhyaya || 1;
    if (typeof window !== 'undefined') {
      try {
        const saved = Number(window.localStorage.getItem(`aigurukul_maha_last_adh_p${parvaNumber}`));
        if (saved >= 1) restored = saved;
      } catch {
        // Ignore storage restrictions
      }
    }
    setActiveAdhyayaNum(restored);
    setShlokaQuery('');
    setSelectedShlokaNum(1);
    setAdhyayaPickerOpen(false);
    setAdhyayaPickerQuery('');
    setSpeakingVerseKey(null);
  }, [parvaNumber, initialAdhyaya]);

  useEffect(() => {
    let cancelled = false;
    if (indexCache) {
      setIndexData(indexCache);
      return;
    }

    setLoading(true);
    setError(null);
    fetch('/data/mahabharata/index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MahabharataIndexData>;
      })
      .then((data) => {
        indexCache = data;
        if (!cancelled) setIndexData(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Mahabharata index');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const parvaMeta = useMemo(
    () => indexData?.parvas.find((p) => p.num === parvaNumber) || null,
    [indexData, parvaNumber],
  );

  const adhyayaList = useMemo(() => parvaMeta?.adhyayas || [], [parvaMeta]);

  const activeAdhyayaMeta = useMemo(() => {
    if (adhyayaList.length === 0) return null;
    return adhyayaList.find((a) => a.n === activeAdhyayaNum) || adhyayaList[0];
  }, [adhyayaList, activeAdhyayaNum]);

  const activeChunkFile = activeAdhyayaMeta?.f || '';

  useEffect(() => {
    if (!activeChunkFile) return;
    let cancelled = false;

    if (chunkCache[activeChunkFile]) {
      setChunkData(chunkCache[activeChunkFile]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/mahabharata/${activeChunkFile}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<MahabharataChunkPayload>;
      })
      .then((payload) => {
        chunkCache[activeChunkFile] = payload;
        if (!cancelled) {
          setChunkData(payload);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Adhyaya text');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeChunkFile]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [parvaNumber, activeAdhyayaNum]);

  const activeAdhyayaContent = useMemo(() => {
    if (!chunkData || !activeAdhyayaMeta) return null;
    return chunkData.adhyayas[String(activeAdhyayaMeta.n)] || null;
  }, [chunkData, activeAdhyayaMeta]);

  const allVerses = useMemo(() => activeAdhyayaContent?.vs || [], [activeAdhyayaContent]);
  const hasVulgateVerses = useMemo(() => allVerses.some((v) => v.vg === 1), [allVerses]);

  const filteredVerses = useMemo(() => {
    const q = shlokaQuery.trim().toLowerCase();
    return allVerses.filter((v) => {
      if (boriOnly && v.vg === 1) return false;
      if (!q) return true;
      return (
        String(v.n) === q ||
        `${parvaNumber}.${activeAdhyayaNum}.${v.n}` === q ||
        v.sa.toLowerCase().includes(q) ||
        v.tr.toLowerCase().includes(q) ||
        v.en.toLowerCase().includes(q) ||
        (v.u && v.u.toLowerCase().includes(q))
      );
    });
  }, [allVerses, boriOnly, shlokaQuery, parvaNumber, activeAdhyayaNum]);

  const activeVerse = useMemo(() => {
    if (filteredVerses.length === 0) return null;
    return filteredVerses.find((v) => v.n === selectedShlokaNum) || filteredVerses[0];
  }, [filteredVerses, selectedShlokaNum]);

  const activeFilteredIdx = useMemo(() => {
    if (!activeVerse) return -1;
    return filteredVerses.findIndex((v) => v.n === activeVerse.n);
  }, [filteredVerses, activeVerse]);

  const prevVerse = activeFilteredIdx > 0 ? filteredVerses[activeFilteredIdx - 1] : null;
  const nextVerse =
    activeFilteredIdx >= 0 && activeFilteredIdx < filteredVerses.length - 1
      ? filteredVerses[activeFilteredIdx + 1]
      : null;

  const filteredPickerAdhyayas = useMemo(() => {
    const q = adhyayaPickerQuery.trim().toLowerCase();
    if (!q) return adhyayaList;
    return adhyayaList.filter(
      (a) =>
        String(a.n) === q ||
        a.te.toLowerCase().includes(q) ||
        a.td.toLowerCase().includes(q) ||
        a.up.toLowerCase().includes(q),
    );
  }, [adhyayaList, adhyayaPickerQuery]);

  const handleSelectVerse = (verseNum: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseKey(null);
    setSelectedShlokaNum(verseNum);
  };

  const handleSelectAdhyaya = (num: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseKey(null);
    setActiveAdhyayaNum(num);
    setSelectedShlokaNum(1);
    setShlokaQuery('');
    setAdhyayaPickerOpen(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`aigurukul_maha_last_adh_p${parvaNumber}`, String(num));
      } catch {
        // Ignore storage restrictions
      }
    }
    onAdhyayaChange?.(num);
  };

  const handleSpeakVerse = (verse: MahabharataVerseItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const key = `${parvaNumber}.${activeAdhyayaNum}.${verse.n}`;
    window.speechSynthesis.cancel();
    if (speakingVerseKey === key) {
      setSpeakingVerseKey(null);
      return;
    }

    const cleanSanskrit = `${verse.u ? `${verse.u} ` : ''}${verse.sa}`
      .replace(/\|\|[\d१-९०-]*\|\|/g, '')
      .replace(/[|।॥]/g, ' ')
      .trim();

    const utter = new SpeechSynthesisUtterance(cleanSanskrit || verse.tr);
    utter.lang = 'hi-IN';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const saVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (saVoice) utter.voice = saVoice;

    utter.onend = () => setSpeakingVerseKey(null);
    utter.onerror = () => setSpeakingVerseKey(null);
    setSpeakingVerseKey(key);
    window.speechSynthesis.speak(utter);
  };

  if (error) {
    return (
      <div
        style={{
          padding: '1.5rem',
          borderRadius: '12px',
          background: 'rgba(220, 38, 38, 0.08)',
          border: '1px solid rgba(220, 38, 38, 0.35)',
          color: 'var(--accent-red-text)',
        }}
      >
        Could not load Mahabharata Adhyaya ({error}).
      </div>
    );
  }

  if (loading && !activeAdhyayaMeta) {
    return (
      <div
        style={{
          padding: '2.25rem 1.25rem',
          textAlign: 'center',
          color: 'var(--text-dust)',
          background: 'var(--surface-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
        }}
      >
        Loading {parvaTitle} ({sanskritTitle}) index...
      </div>
    );
  }

  const totalAdhyayas = parvaMeta?.adhyayaCount || adhyayaList.length || 0;
  const currentIdx = adhyayaList.findIndex(
    (a) => a.n === (activeAdhyayaMeta?.n || activeAdhyayaNum),
  );
  const prevAdhyaya = currentIdx > 0 ? adhyayaList[currentIdx - 1] : null;
  const nextAdhyaya =
    currentIdx >= 0 && currentIdx < adhyayaList.length - 1 ? adhyayaList[currentIdx + 1] : null;

  const activeKey = activeVerse ? `${parvaNumber}.${activeAdhyayaNum}.${activeVerse.n}` : '';
  const mergedSummaryInfo: ScriptureSummaryInfo | undefined = summaryInfo
    ? {
        ...summaryInfo,
        preview: activeAdhyayaMeta?.te || summaryInfo.preview,
      }
    : undefined;

  return (
    <ScriptureReaderLayout
      contextLabel={`${parvaTitle} (${sanskritTitle}) · Adhyaya ${activeAdhyayaMeta?.n || activeAdhyayaNum} of ${totalAdhyayas}`}
      contextBadge={activeAdhyayaMeta?.up || undefined}
      subChapterNav={
        <>
          <button
            type="button"
            disabled={!prevAdhyaya}
            onClick={() => prevAdhyaya && handleSelectAdhyaya(prevAdhyaya.n)}
            style={{
              padding: '0.32rem 0.6rem',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--surface-pill)',
              color: prevAdhyaya ? 'var(--gold-radiance)' : 'var(--text-muted)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: prevAdhyaya ? 'pointer' : 'not-allowed',
              opacity: prevAdhyaya ? 1 : 0.45,
            }}
          >
            ← Prev
          </button>

          <select
            aria-label="Select Mahabharata Adhyaya"
            value={activeAdhyayaMeta?.n || activeAdhyayaNum}
            onChange={(e) => handleSelectAdhyaya(Number(e.target.value))}
            style={{
              padding: '0.34rem 0.6rem',
              borderRadius: '6px',
              background: 'var(--surface-input)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-vellum)',
              fontSize: '0.78rem',
              fontWeight: 600,
              outline: 'none',
              maxWidth: '235px',
            }}
          >
            {adhyayaList.map((a) => (
              <option key={a.n} value={a.n} style={{ background: 'var(--surface-select-option)' }}>
                Adh. {a.n}: {a.up || a.te} ({a.vc})
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!nextAdhyaya}
            onClick={() => nextAdhyaya && handleSelectAdhyaya(nextAdhyaya.n)}
            style={{
              padding: '0.32rem 0.6rem',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--surface-pill)',
              color: nextAdhyaya ? 'var(--gold-radiance)' : 'var(--text-muted)',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: nextAdhyaya ? 'pointer' : 'not-allowed',
              opacity: nextAdhyaya ? 1 : 0.45,
            }}
          >
            Next →
          </button>

          <button
            type="button"
            onClick={() => setAdhyayaPickerOpen((p) => !p)}
            style={{
              padding: '0.32rem 0.62rem',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              background: adhyayaPickerOpen ? 'rgba(229, 188, 100, 0.24)' : 'var(--surface-pill)',
              color: 'var(--gold-radiance)',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {adhyayaPickerOpen ? 'Hide Index ▴' : `All ${totalAdhyayas} Adhyayas ▾`}
          </button>
        </>
      }
      subChapterGrid={
        adhyayaPickerOpen ? (
          <div
            style={{
              padding: '0.85rem',
              borderRadius: '10px',
              background: 'var(--surface-inset)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <input
              type="text"
              value={adhyayaPickerQuery}
              onChange={(e) => setAdhyayaPickerQuery(e.target.value)}
              placeholder={`Filter all ${totalAdhyayas} Adhyayas by # or Upaparva...`}
              style={{
                width: '100%',
                maxWidth: '380px',
                boxSizing: 'border-box',
                padding: '0.4rem 0.75rem',
                borderRadius: '7px',
                background: 'var(--surface-input)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-vellum)',
                fontSize: '0.8rem',
                outline: 'none',
              }}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                gap: '0.4rem',
                maxHeight: '220px',
                overflowY: 'auto',
              }}
            >
              {filteredPickerAdhyayas.map((a) => {
                const isActive = a.n === (activeAdhyayaMeta?.n || activeAdhyayaNum);
                return (
                  <button
                    key={a.n}
                    type="button"
                    onClick={() => handleSelectAdhyaya(a.n)}
                    style={{
                      textAlign: 'left',
                      padding: '0.45rem 0.6rem',
                      borderRadius: '7px',
                      border: isActive ? '1px solid var(--gold-sacred)' : '1px solid var(--border-soft)',
                      background: isActive ? 'rgba(229, 188, 100, 0.22)' : 'var(--surface-pill)',
                      color: isActive ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                      fontSize: '0.74rem',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      Adh. {a.n} · {a.vc} units
                    </div>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        color: 'var(--text-dust)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {a.te || a.up}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : undefined
      }
      shlokaBadge={activeKey || `${parvaNumber}.${activeAdhyayaNum}`}
      shlokaMeta={`${parvaTitle} · Adhyaya ${activeAdhyayaNum}`}
      shlokaTags={
        activeVerse ? (
          <>
            {activeVerse.vg === 1 && (
              <span
                style={{
                  fontSize: '0.68rem',
                  padding: '0.14rem 0.45rem',
                  borderRadius: '999px',
                  background: 'var(--surface-pill)',
                  border: '1px solid var(--border-soft)',
                  color: 'var(--text-muted)',
                }}
              >
                Vulgate
              </span>
            )}
            {activeVerse.p === 1 && (
              <span
                style={{
                  fontSize: '0.68rem',
                  padding: '0.14rem 0.45rem',
                  borderRadius: '999px',
                  background: 'var(--surface-pill)',
                  border: '1px solid var(--border-soft)',
                  color: 'var(--text-muted)',
                }}
              >
                Prose
              </span>
            )}
          </>
        ) : undefined
      }
      isSpeaking={Boolean(activeVerse && speakingVerseKey === activeKey)}
      onToggleSpeak={activeVerse ? () => handleSpeakVerse(activeVerse) : undefined}
      hasActiveVerse={!loading && Boolean(activeVerse)}
      emptyMessage={
        loading
          ? `Loading ${parvaTitle} Adhyaya ${activeAdhyayaNum} shlokas...`
          : `No shlokas matched "${shlokaQuery}" in Adhyaya ${activeAdhyayaNum}.`
      }
      verseBody={
        activeVerse ? (
          <div>
            {activeVerse.u && (
              <div
                lang="sa"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: `calc(0.98rem * var(--lib-font-scale, ${fontSizeScale}))`,
                  color: 'var(--text-dust)',
                  fontWeight: 600,
                  marginBottom: '0.45rem',
                }}
              >
                {activeVerse.u}
              </div>
            )}

            {activeVerse.sa && (
              <p
                lang="sa"
                style={{
                  margin: '0 0 0.6rem',
                  fontFamily: 'var(--font-serif)',
                  fontSize: `calc(1.18rem * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.72,
                  color: 'var(--gold-radiance)',
                  whiteSpace: 'pre-line',
                  fontWeight: 600,
                }}
              >
                {activeVerse.sa}
              </p>
            )}

            {showTransliteration && activeVerse.tr && (
              <p
                lang="sa-Latn"
                style={{
                  margin: '0 0 0.85rem',
                  fontSize: `calc(0.88rem * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.56,
                  color: 'var(--text-muted)',
                  fontStyle: 'italic',
                  whiteSpace: 'pre-line',
                }}
              >
                {activeVerse.tr}
              </p>
            )}

            {activeVerse.en && (
              <p
                lang="en"
                style={{
                  margin: 0,
                  paddingTop: '0.7rem',
                  borderTop: '1px solid var(--border-soft)',
                  fontSize: `calc(0.96rem * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.68,
                  color: 'var(--text-vellum)',
                }}
              >
                {activeVerse.en}
              </p>
            )}
          </div>
        ) : null
      }
      hasPrevShloka={Boolean(prevVerse)}
      hasNextShloka={Boolean(nextVerse)}
      onPrevShloka={() => prevVerse && handleSelectVerse(prevVerse.n)}
      onNextShloka={() => nextVerse && handleSelectVerse(nextVerse.n)}
      counterLabel={
        activeVerse
          ? `Viewing Shloka ${activeKey} (${filteredVerses.length} units)`
          : `0 units matched`
      }
      compactCounterLabel={
        activeVerse
          ? `${activeKey} of ${filteredVerses.length}`
          : `0 of ${activeAdhyayaMeta?.vc || 0}`
      }
      searchQuery={shlokaQuery}
      onSearchChange={setShlokaQuery}
      searchPlaceholder={`Search shloka # or keyword (${activeAdhyayaMeta?.vc || allVerses.length} units)...`}
      selectHeading={`Select Shloka (${filteredVerses.length}${shlokaQuery.trim() ? ` of ${allVerses.length}` : ''} units)`}
      pills={filteredVerses.map((vItem) => ({
        key: `${parvaNumber}-${activeAdhyayaNum}-${vItem.n}`,
        label: `${activeAdhyayaNum}.${vItem.n}`,
        title: `View Shloka ${parvaNumber}.${activeAdhyayaNum}.${vItem.n}`,
        isActive: activeVerse?.n === vItem.n,
        onClick: () => handleSelectVerse(vItem.n),
      }))}
      controlsRow={
        <>
          {hasVulgateVerses && (
            <button
              type="button"
              onClick={() => setBoriOnly((p) => !p)}
              style={{
                padding: '0.28rem 0.62rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: boriOnly ? 'rgba(229, 188, 100, 0.22)' : 'var(--surface-pill)',
                color: boriOnly ? 'var(--gold-radiance)' : 'var(--text-dust)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
              title="Toggle between Complete (CE + Vulgate) and BORI Critical Edition only"
            >
              {boriOnly ? 'Edition: BORI CE' : 'Edition: Complete (CE + Vulgate)'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowTransliteration((p) => !p)}
            style={{
              padding: '0.28rem 0.62rem',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              background: showTransliteration ? 'rgba(15, 118, 110, 0.14)' : 'var(--surface-pill)',
              color: showTransliteration ? 'var(--accent-teal-text)' : 'var(--text-dust)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {showTransliteration ? '✓ IAST On' : 'IAST Off'}
          </button>
        </>
      }
      summaryInfo={mergedSummaryInfo}
      sourceCredit="Source: Śrīman-Mahābhāratam · Itihasa.io"
      footerActions={footerActions}
    />
  );
}
