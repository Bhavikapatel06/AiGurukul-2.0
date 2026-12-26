'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface CharakaUnitItem {
  id: string;
  textId: string;
  type: 'prose' | 'verse' | string;
  sa: string;
  tr: string;
  en: string;
  hi: string;
}

export interface CharakaAdhyayaContent {
  sthana: string;
  sthanaName: string;
  adhyaya: number;
  name: string;
  nameDeva: string;
  taglineEn?: string;
  taglineHi?: string;
  summaryEn?: string;
  summaryHi?: string;
  unitCount: number;
  sourceUrl: string;
  units: CharakaUnitItem[];
}

export interface CharakaAdhyayaIndexItem {
  n: number;
  deva: string;
  iast: string;
  summary: string;
  uc: number;
  url: string;
}

export interface CharakaSthanaIndexItem {
  code: string;
  num: number;
  slug: string;
  sanskritName: string;
  iastName: string;
  translit: string;
  englishTitle: string;
  adhyayaCount: number;
  unitCount: number;
  adhyayas: CharakaAdhyayaIndexItem[];
}

export interface CharakaIndexData {
  title: string;
  sanskritTitle: string;
  source: string;
  sourceUrl: string;
  totalSthanas: number;
  totalAdhyayas: number;
  totalUnits: number;
  sthanas: CharakaSthanaIndexItem[];
}

export interface CharakaSamhitaReaderProps {
  sthanaCode: string;
  sthanaTitle: string;
  sanskritTitle: string;
  initialAdhyaya?: number;
  fontSizeScale?: number;
  onAdhyayaChange?: (adhyayaNumber: number) => void;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export const CHARAKA_STHANA_MAP: Record<
  string,
  { code: string; sthanaNum: number; adhyayaCount: number; unitCount: number; iastName: string }
> = {
  'charaka-1': { code: 'Su', sthanaNum: 1, adhyayaCount: 30, unitCount: 2450, iastName: 'Sūtrasthāna' },
  'charaka-2': { code: 'Ni', sthanaNum: 2, adhyayaCount: 8, unitCount: 416, iastName: 'Nidānasthāna' },
  'charaka-3': { code: 'Vi', sthanaNum: 3, adhyayaCount: 8, unitCount: 560, iastName: 'Vimānasthāna' },
  'charaka-4': { code: 'Sa', sthanaNum: 4, adhyayaCount: 8, unitCount: 525, iastName: 'Śārīrasthāna' },
  'charaka-5': { code: 'In', sthanaNum: 5, adhyayaCount: 12, unitCount: 382, iastName: 'Indriyasthāna' },
  'charaka-6': { code: 'Ci', sthanaNum: 6, adhyayaCount: 30, unitCount: 3849, iastName: 'Cikitsāsthāna' },
  'charaka-7': { code: 'Ka', sthanaNum: 7, adhyayaCount: 12, unitCount: 451, iastName: 'Kalpasthāna' },
  'charaka-8': { code: 'Si', sthanaNum: 8, adhyayaCount: 12, unitCount: 1031, iastName: 'Siddhisthāna' },
};

let charakaIndexCache: CharakaIndexData | null = null;
const charakaChapterCache: Record<string, CharakaAdhyayaContent> = {};

function formatCharakaSanskrit(raw: string): string {
  return raw
    .replace(/\s*\/\/\s*/g, ' ॥')
    .replace(/\s*\/\s*/g, ' ।\n')
    .trim();
}

function formatCharakaIast(raw: string): string {
  return raw
    .replace(/\s*\/\/\s*/g, ' ||')
    .replace(/\s*\/\s*/g, ' |\n')
    .trim();
}

export function CharakaSamhitaReader({
  sthanaCode,
  sthanaTitle,
  sanskritTitle,
  initialAdhyaya = 1,
  fontSizeScale = 1,
  onAdhyayaChange,
  summaryInfo,
  footerActions,
}: CharakaSamhitaReaderProps) {
  const [indexData, setIndexData] = useState<CharakaIndexData | null>(charakaIndexCache);
  const [chapterData, setChapterData] = useState<CharakaAdhyayaContent | null>(
    () => charakaChapterCache[`${sthanaCode}-${initialAdhyaya}`] || null,
  );
  const [activeAdhyayaNum, setActiveAdhyayaNum] = useState<number>(initialAdhyaya);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [readMode, setReadMode] = useState<'adhyaya' | 'single'>('adhyaya');
  const [chapterSummaryOpen, setChapterSummaryOpen] = useState<boolean>(false);
  const [showTransliteration, setShowTransliteration] = useState<boolean>(false);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('both');
  const [unitQuery, setUnitQuery] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('1');
  const [adhyayaPickerOpen, setAdhyayaPickerOpen] = useState<boolean>(false);
  const [adhyayaPickerQuery, setAdhyayaPickerQuery] = useState<string>('');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const unitRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // 1. Load index metadata
  useEffect(() => {
    let cancelled = false;
    if (charakaIndexCache) {
      setIndexData(charakaIndexCache);
      return;
    }
    fetch('/data/charaka/index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CharakaIndexData>;
      })
      .then((json) => {
        if (cancelled) return;
        charakaIndexCache = json;
        setIndexData(json);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load Charaka Samhita index');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 2. Restore saved Adhyaya when switching Sthana
  useEffect(() => {
    let startAdh = initialAdhyaya || 1;
    if (typeof window !== 'undefined') {
      try {
        const saved = Number(window.localStorage.getItem(`aigurukul_cs_last_adh_${sthanaCode}`));
        if (saved >= 1) startAdh = saved;
      } catch {
        // Ignore storage restrictions
      }
    }
    setActiveAdhyayaNum(startAdh);
    setSelectedUnitId('1');
    setUnitQuery('');
    setChapterSummaryOpen(false);
    setAdhyayaPickerOpen(false);
    setAdhyayaPickerQuery('');
    setSpeakingKey(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [sthanaCode, initialAdhyaya]);

  // 3. Load active Adhyaya JSON on demand
  useEffect(() => {
    let cancelled = false;
    const key = `${sthanaCode}-${activeAdhyayaNum}`;
    if (charakaChapterCache[key]) {
      setChapterData(charakaChapterCache[key]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/charaka/${sthanaCode}/${activeAdhyayaNum}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CharakaAdhyayaContent>;
      })
      .then((json) => {
        if (cancelled) return;
        charakaChapterCache[key] = json;
        setChapterData(json);
        setSelectedUnitId(json.units[0]?.id || '1');
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load Adhyaya content');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sthanaCode, activeAdhyayaNum]);

  const sthanaMeta = useMemo(
    () => indexData?.sthanas.find((s) => s.code === sthanaCode) || null,
    [indexData, sthanaCode],
  );

  const adhyayaList = useMemo(() => sthanaMeta?.adhyayas || [], [sthanaMeta]);
  const allUnits = useMemo(() => chapterData?.units || [], [chapterData]);

  const filteredUnits = useMemo(() => {
    const q = unitQuery.trim().toLowerCase();
    if (!q) return allUnits;
    return allUnits.filter(
      (u) =>
        u.id.toLowerCase().includes(q) ||
        `${activeAdhyayaNum}.${u.id}`.toLowerCase().includes(q) ||
        u.sa.toLowerCase().includes(q) ||
        u.tr.toLowerCase().includes(q) ||
        u.en.toLowerCase().includes(q) ||
        u.hi.toLowerCase().includes(q),
    );
  }, [allUnits, unitQuery, activeAdhyayaNum]);

  const activeUnit = useMemo(() => {
    if (filteredUnits.length === 0) return null;
    return filteredUnits.find((u) => u.id === selectedUnitId) || filteredUnits[0];
  }, [filteredUnits, selectedUnitId]);

  const activeIdx = activeUnit ? filteredUnits.findIndex((u) => u.id === activeUnit.id) : -1;
  const prevUnit = activeIdx > 0 ? filteredUnits[activeIdx - 1] : null;
  const nextUnit =
    activeIdx >= 0 && activeIdx < filteredUnits.length - 1 ? filteredUnits[activeIdx + 1] : null;

  const filteredPickerAdhyayas = useMemo(() => {
    const q = adhyayaPickerQuery.trim().toLowerCase();
    if (!q) return adhyayaList;
    return adhyayaList.filter(
      (a) =>
        String(a.n).includes(q) ||
        a.iast.toLowerCase().includes(q) ||
        a.deva.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q),
    );
  }, [adhyayaList, adhyayaPickerQuery]);

  const handleSelectAdhyaya = (num: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingKey(null);
    setActiveAdhyayaNum(num);
    setSelectedUnitId('1');
    setUnitQuery('');
    setChapterSummaryOpen(false);
    setAdhyayaPickerOpen(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`aigurukul_cs_last_adh_${sthanaCode}`, String(num));
      } catch {
        // Ignore storage restrictions
      }
    }
    onAdhyayaChange?.(num);
  };

  const handleSelectUnit = (uId: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingKey(null);
    setSelectedUnitId(uId);
    if (readMode === 'adhyaya') {
      const targetEl = unitRefs.current[uId];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSpeak = (unit: CharakaUnitItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const key = `${sthanaCode}.${activeAdhyayaNum}.${unit.id}`;
    window.speechSynthesis.cancel();
    if (speakingKey === key) {
      setSpeakingKey(null);
      return;
    }
    const clean = unit.sa.replace(/\/\/+/g, ' ').replace(/\/+/g, ' ').replace(/[|।॥]/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(clean || unit.en);
    utter.lang = unit.sa ? 'hi-IN' : 'en-US';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (unit.sa && voice) utter.voice = voice;

    utter.onend = () => setSpeakingKey(null);
    utter.onerror = () => setSpeakingKey(null);
    setSpeakingKey(key);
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
        Could not load Charaka Samhita Adhyaya ({error}).
      </div>
    );
  }

  if (loading && !chapterData) {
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
        Loading {sthanaTitle} ({sanskritTitle}) · Adhyaya {activeAdhyayaNum}...
      </div>
    );
  }

  const totalAdhyayas = sthanaMeta?.adhyayaCount || adhyayaList.length || 1;
  const activeKey = activeUnit ? `${sthanaCode}.${activeAdhyayaNum}.${activeUnit.id}` : '';
  const mergedSummaryInfo: ScriptureSummaryInfo | undefined = summaryInfo
    ? {
        ...summaryInfo,
        preview: chapterData?.name
          ? `${chapterData.name} — ${chapterData.taglineEn || summaryInfo.preview}`
          : summaryInfo.preview,
        summary: chapterData?.summaryEn || summaryInfo.summary,
      }
    : undefined;

  const renderUnitContent = (unit: CharakaUnitItem, compactMode = false) => (
    <>
      {unit.sa && (
        <p
          lang="sa"
          style={{
            margin: compactMode ? '0 0 0.45rem' : '0 0 0.75rem',
            fontFamily: 'var(--font-serif)',
            fontSize: `calc(${compactMode ? '1.12rem' : '1.24rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
            lineHeight: 1.7,
            color: 'var(--gold-radiance)',
            whiteSpace: 'pre-line',
            fontWeight: 600,
          }}
        >
          {formatCharakaSanskrit(unit.sa)}
        </p>
      )}

      {showTransliteration && unit.tr && (
        <p
          lang="sa-Latn"
          style={{
            margin: compactMode ? '0 0 0.5rem' : '0 0 0.85rem',
            fontSize: `calc(${compactMode ? '0.86rem' : '0.92rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
            lineHeight: 1.56,
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            whiteSpace: 'pre-line',
          }}
        >
          {formatCharakaIast(unit.tr)}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: compactMode ? '0.38rem' : '0.6rem',
          paddingTop: compactMode ? '0.35rem' : '0.75rem',
          borderTop: compactMode ? 'none' : '1px solid var(--border-soft)',
        }}
      >
        {(translationMode === 'en' || translationMode === 'both') && unit.en && (
          <p
            lang="en"
            style={{
              margin: 0,
              fontSize: `calc(${compactMode ? '0.93rem' : '0.98rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.64,
              color: 'var(--text-vellum)',
            }}
          >
            {unit.en}
          </p>
        )}

        {(translationMode === 'hi' || translationMode === 'both') && unit.hi && (
          <p
            lang="hi"
            style={{
              margin: 0,
              fontSize: `calc(${compactMode ? '0.92rem' : '0.97rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.68,
              color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
            }}
          >
            {unit.hi}
          </p>
        )}
      </div>
    </>
  );

  return (
    <ScriptureReaderLayout
      contextLabel={`${sthanaTitle} (${sanskritTitle}) · Adhyaya ${activeAdhyayaNum} of ${totalAdhyayas}`}
      contextBadge={chapterData?.name || undefined}
      subChapterNav={
        adhyayaList.length > 0 ? (
          <>
            <button
              type="button"
              disabled={activeAdhyayaNum <= 1}
              onClick={() => handleSelectAdhyaya(activeAdhyayaNum - 1)}
              style={{
                padding: '0.28rem 0.56rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: activeAdhyayaNum > 1 ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: activeAdhyayaNum > 1 ? 'pointer' : 'not-allowed',
                opacity: activeAdhyayaNum > 1 ? 1 : 0.45,
              }}
            >
              ← Prev
            </button>

            <select
              aria-label="Select Adhyaya"
              value={activeAdhyayaNum}
              onChange={(e) => handleSelectAdhyaya(Number(e.target.value))}
              style={{
                padding: '0.3rem 0.55rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-input)',
                color: 'var(--text-vellum)',
                fontSize: '0.74rem',
                fontWeight: 600,
                outline: 'none',
                maxWidth: '235px',
              }}
            >
              {adhyayaList.map((a) => (
                <option
                  key={a.n}
                  value={a.n}
                  style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}
                >
                  Adh. {a.n}: {a.iast} ({a.uc})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={activeAdhyayaNum >= totalAdhyayas}
              onClick={() => handleSelectAdhyaya(activeAdhyayaNum + 1)}
              style={{
                padding: '0.28rem 0.56rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: activeAdhyayaNum < totalAdhyayas ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: activeAdhyayaNum < totalAdhyayas ? 'pointer' : 'not-allowed',
                opacity: activeAdhyayaNum < totalAdhyayas ? 1 : 0.45,
              }}
            >
              Next →
            </button>

            <button
              type="button"
              onClick={() => setAdhyayaPickerOpen((p) => !p)}
              style={{
                padding: '0.28rem 0.56rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: adhyayaPickerOpen ? 'rgba(229, 188, 100, 0.24)' : 'var(--surface-pill)',
                color: 'var(--gold-radiance)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {adhyayaPickerOpen ? 'Hide Index ▴' : `All ${totalAdhyayas} Adhyayas ▾`}
            </button>
          </>
        ) : undefined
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
              placeholder={`Filter all ${totalAdhyayas} Adhyayas by # or title...`}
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
                const isActive = a.n === activeAdhyayaNum;
                return (
                  <button
                    key={a.n}
                    type="button"
                    onClick={() => handleSelectAdhyaya(a.n)}
                    style={{
                      textAlign: 'left',
                      padding: '0.45rem 0.6rem',
                      borderRadius: '7px',
                      border: isActive
                        ? '1px solid var(--gold-sacred)'
                        : '1px solid var(--border-soft)',
                      background: isActive ? 'rgba(229, 188, 100, 0.24)' : 'var(--surface-pill)',
                      color: isActive ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.15rem',
                    }}
                  >
                    <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>
                      Adhyaya {a.n} · {a.uc} units
                    </span>
                    <span
                      style={{
                        fontSize: '0.71rem',
                        color: 'var(--text-dust)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {a.iast} ({a.deva})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : undefined
      }
      shlokaBadge={
        readMode === 'adhyaya'
          ? `CS.${sthanaCode}.${activeAdhyayaNum}`
          : activeUnit
            ? `${sthanaCode} ${activeAdhyayaNum}.${activeUnit.id}`
            : `Adh. ${activeAdhyayaNum}`
      }
      shlokaMeta={
        readMode === 'adhyaya'
          ? `${sthanaTitle} · ${allUnits.length} Units`
          : chapterData
            ? `${sthanaTitle} · Adh. ${activeAdhyayaNum} (${chapterData.name})`
            : sthanaTitle
      }
      shlokaTags={
        <button
          type="button"
          onClick={() => setReadMode((m) => (m === 'adhyaya' ? 'single' : 'adhyaya'))}
          style={{
            fontSize: '0.7rem',
            padding: '0.16rem 0.54rem',
            borderRadius: '999px',
            background: readMode === 'adhyaya' ? 'rgba(212, 168, 83, 0.2)' : 'var(--surface-pill)',
            border: '1px solid var(--border-subtle)',
            color: readMode === 'adhyaya' ? 'var(--gold-radiance)' : 'var(--text-dust)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
          title="Switch between Full Adhyaya continuous view and Single Unit focus"
        >
          {readMode === 'adhyaya' ? 'Full Adhyaya View ▾' : 'Single Unit View ▾'}
        </button>
      }
      isSpeaking={Boolean(activeUnit && speakingKey === activeKey)}
      onToggleSpeak={activeUnit ? () => handleSpeak(activeUnit) : undefined}
      hasActiveVerse={Boolean(activeUnit)}
      emptyMessage={`No units matched "${unitQuery}" in Adhyaya ${activeAdhyayaNum}.`}
      verseBody={
        readMode === 'single' ? (
          activeUnit ? (
            <div>{renderUnitContent(activeUnit, false)}</div>
          ) : null
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            {/* Full Adhyaya Header Block (matching AyuReader rich opening) */}
            {chapterData && (
              <div
                style={{
                  paddingBottom: '0.85rem',
                  borderBottom: '1px solid var(--border-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {chapterData.nameDeva && (
                    <h2
                      lang="sa"
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: `calc(1.38rem * var(--lib-font-scale, ${fontSizeScale}))`,
                        color: 'var(--gold-radiance)',
                        fontWeight: 700,
                      }}
                    >
                      {chapterData.nameDeva}
                    </h2>
                  )}
                  <span
                    style={{
                      fontSize: `calc(1.06rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      color: 'var(--text-vellum)',
                      fontWeight: 600,
                    }}
                  >
                    {chapterData.name}
                  </span>
                </div>

                {(translationMode === 'en' || translationMode === 'both') && chapterData.taglineEn && (
                  <p
                    lang="en"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.94rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      lineHeight: 1.58,
                      color: 'var(--text-vellum)',
                    }}
                  >
                    {chapterData.taglineEn}
                  </p>
                )}

                {(translationMode === 'hi' || translationMode === 'both') && chapterData.taglineHi && (
                  <p
                    lang="hi"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.94rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      lineHeight: 1.62,
                      color: 'var(--gold-sacred)',
                    }}
                  >
                    {chapterData.taglineHi}
                  </p>
                )}

                {(chapterData.summaryEn || chapterData.summaryHi) && (
                  <div style={{ marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setChapterSummaryOpen((p) => !p)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.42rem 0.65rem',
                        borderRadius: '7px',
                        border: '1px solid var(--border-soft)',
                        background: 'var(--surface-pill)',
                        color: 'var(--text-vellum)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <span>Chapter Summary</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {chapterSummaryOpen ? '▴ Hide' : '▾ Read'}
                      </span>
                    </button>

                    {chapterSummaryOpen && (
                      <div
                        style={{
                          marginTop: '0.45rem',
                          padding: '0.68rem 0.85rem',
                          borderRadius: '8px',
                          background: 'var(--surface-pill)',
                          border: '1px solid var(--border-soft)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                        }}
                      >
                        {chapterData.summaryEn && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.86rem',
                              lineHeight: 1.62,
                              color: 'var(--text-vellum)',
                            }}
                          >
                            {chapterData.summaryEn}
                          </p>
                        )}
                        {chapterData.summaryHi && (
                          <p
                            lang="hi"
                            style={{
                              margin: 0,
                              fontSize: '0.85rem',
                              lineHeight: 1.65,
                              color: 'var(--text-dust)',
                            }}
                          >
                            {chapterData.summaryHi}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Sequential Numbered Unit Cards (matching AyuReader scroll flow) */}
            <div className="scripture-unit-list">
              {filteredUnits.map((unit) => {
                const isSelected = activeUnit?.id === unit.id;
                const isThisSpeaking = speakingKey === `${sthanaCode}.${activeAdhyayaNum}.${unit.id}`;
                return (
                  <div
                    key={unit.id}
                    ref={(el) => {
                      unitRefs.current[unit.id] = el;
                    }}
                    onClick={() => setSelectedUnitId(unit.id)}
                    className={`scripture-unit-card${isSelected ? ' is-selected' : ''}`}
                  >
                    <div className="scripture-unit-card-aside">
                      <span
                        className="scripture-unit-num"
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: isSelected ? 'var(--gold-radiance)' : 'var(--gold-sacred)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {unit.id}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSpeak(unit);
                        }}
                        title="Listen to this unit"
                        style={{
                          padding: '0.15rem 0.32rem',
                          borderRadius: '5px',
                          border: '1px solid var(--border-soft)',
                          background: isThisSpeaking ? 'rgba(212, 168, 83, 0.24)' : 'transparent',
                          color: isThisSpeaking ? 'var(--gold-radiance)' : 'var(--accent-teal-text)',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        {isThisSpeaking ? '■' : '♪'}
                      </button>
                    </div>

                    <div className="scripture-unit-card-body">{renderUnitContent(unit, true)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      }
      hasPrevShloka={Boolean(prevUnit)}
      hasNextShloka={Boolean(nextUnit)}
      onPrevShloka={() => prevUnit && handleSelectUnit(prevUnit.id)}
      onNextShloka={() => nextUnit && handleSelectUnit(nextUnit.id)}
      counterLabel={
        activeUnit
          ? `Unit ${sthanaCode} ${activeAdhyayaNum}.${activeUnit.id} (${allUnits.length} units)`
          : `0 of ${allUnits.length} units`
      }
      compactCounterLabel={
        activeUnit ? `${activeAdhyayaNum}.${activeUnit.id} of ${allUnits.length}` : `0 of ${allUnits.length}`
      }
      searchQuery={unitQuery}
      onSearchChange={setUnitQuery}
      searchPlaceholder={`Search unit # or keyword (${allUnits.length} units)...`}
      selectHeading={`Jump to Unit (${filteredUnits.length}${unitQuery.trim() ? ` of ${allUnits.length}` : ''} units)`}
      pills={filteredUnits.map((u) => ({
        key: `${sthanaCode}-${activeAdhyayaNum}-${u.id}`,
        label: `${activeAdhyayaNum}.${u.id}`,
        title: `Jump to ${sthanaCode} ${activeAdhyayaNum}.${u.id}`,
        isActive: activeUnit?.id === u.id,
        onClick: () => handleSelectUnit(u.id),
      }))}
      controlsRow={
        <>
          <button
            type="button"
            onClick={() => setShowTransliteration((p) => !p)}
            style={{
              padding: '0.28rem 0.6rem',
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

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.18rem',
              padding: '2px',
              borderRadius: '7px',
              background: 'var(--surface-pill)',
              border: '1px solid var(--border-soft)',
            }}
          >
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'hi', label: 'हिन्दी' },
                { id: 'both', label: 'EN + हिं' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setTranslationMode(mode.id)}
                style={{
                  padding: '0.28rem 0.56rem',
                  borderRadius: '5px',
                  border: 'none',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  background:
                    translationMode === mode.id ? 'rgba(229, 188, 100, 0.28)' : 'transparent',
                  color: translationMode === mode.id ? 'var(--gold-radiance)' : 'var(--text-dust)',
                }}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </>
      }
      summaryInfo={mergedSummaryInfo}
      sourceCredit="Source: Caraka Saṃhitā · AyuReader.in"
      footerActions={footerActions}
    />
  );
}
