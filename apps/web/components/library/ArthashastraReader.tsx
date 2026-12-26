'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface ArthashastraUnit {
  id: string;
  page: number;
  heading?: string;
  sa: string[];
  tr?: string[];
  en?: string[];
  hi: string[];
}

export interface ArthashastraAdhyaya {
  n: number;
  prakarana?: string;
  titleSa: string;
  titleIast?: string;
  titleEn?: string;
  titleHi?: string;
  pageStart: number;
  pageEnd: number;
  sourceUrl: string;
  units: ArthashastraUnit[];
}

export interface ArthashastraAdhikaranaData {
  adhikarana: number;
  sanskritName: string;
  iastName: string;
  translit: string;
  englishTitle: string;
  sourceUrl: string;
  adhyayaCount: number;
  adhyayas: ArthashastraAdhyaya[];
}

export interface ArthashastraReaderProps {
  adhikaranaNumber: number;
  adhikaranaTitle: string;
  sanskritTitle: string;
  initialAdhyaya?: number;
  fontSizeScale?: number;
  onAdhyayaChange?: (adhyayaNum: number) => void;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export const ARTHASHASTRA_BOOK_MAP: Record<
  string,
  { adhikaranaNum: number; adhyayaCount: number; pageCount: number; iastName: string }
> = {
  'artha-1': { adhikaranaNum: 1, adhyayaCount: 14, pageCount: 57, iastName: 'Vinayādhikārikam' },
  'artha-2': { adhikaranaNum: 2, adhyayaCount: 34, pageCount: 176, iastName: 'Adhyakṣapracāraḥ' },
  'artha-3': { adhikaranaNum: 3, adhyayaCount: 21, pageCount: 89, iastName: 'Dharmasthīyam' },
  'artha-4': { adhikaranaNum: 4, adhyayaCount: 12, pageCount: 59, iastName: 'Kaṇṭakaśodhanam' },
  'artha-5': { adhikaranaNum: 5, adhyayaCount: 4, pageCount: 35, iastName: 'Yogavṛttam' },
  'artha-6': { adhikaranaNum: 6, adhyayaCount: 3, pageCount: 11, iastName: 'Maṇḍalayoniḥ' },
  'artha-7': { adhikaranaNum: 7, adhyayaCount: 18, pageCount: 99, iastName: 'Ṣāḍguṇyam' },
  'artha-8': { adhikaranaNum: 8, adhyayaCount: 6, pageCount: 33, iastName: 'Vyasanādhikārikam' },
  'artha-9': { adhikaranaNum: 9, adhyayaCount: 8, pageCount: 47, iastName: 'Abhiyāsyatkarma' },
  'artha-10': { adhikaranaNum: 10, adhyayaCount: 7, pageCount: 31, iastName: 'Sāṅgrāmikam' },
  'artha-11': { adhikaranaNum: 11, adhyayaCount: 1, pageCount: 9, iastName: 'Saṅghavṛttam' },
  'artha-12': { adhikaranaNum: 12, adhyayaCount: 6, pageCount: 25, iastName: 'Ābalīyasam' },
  'artha-13': { adhikaranaNum: 13, adhyayaCount: 6, pageCount: 30, iastName: 'Durgalambhopāyaḥ' },
  'artha-14': { adhikaranaNum: 14, adhyayaCount: 3, pageCount: 27, iastName: 'Aupaniṣadikam' },
  'artha-15': { adhikaranaNum: 15, adhyayaCount: 2, pageCount: 37, iastName: 'Tantrayuktiḥ' },
};

const adhikaranaCache: Record<number, ArthashastraAdhikaranaData> = {};

export function ArthashastraReader({
  adhikaranaNumber,
  adhikaranaTitle,
  sanskritTitle,
  initialAdhyaya = 1,
  fontSizeScale = 1,
  onAdhyayaChange,
  summaryInfo,
  footerActions,
}: ArthashastraReaderProps) {
  const [bookData, setBookData] = useState<ArthashastraAdhikaranaData | null>(
    () => adhikaranaCache[adhikaranaNumber] || null,
  );
  const [activeAdhyayaNum, setActiveAdhyayaNum] = useState<number>(initialAdhyaya);
  const [loading, setLoading] = useState<boolean>(!adhikaranaCache[adhikaranaNumber]);
  const [error, setError] = useState<string | null>(null);

  const [readMode, setReadMode] = useState<'adhyaya' | 'single'>('adhyaya');
  const [showTransliteration, setShowTransliteration] = useState<boolean>(false);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('both');
  const [unitQuery, setUnitQuery] = useState<string>('');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('1');
  const [adhyayaPickerOpen, setAdhyayaPickerOpen] = useState<boolean>(false);
  const [adhyayaPickerQuery, setAdhyayaPickerQuery] = useState<string>('');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const unitRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    let startAdh = initialAdhyaya || 1;
    if (typeof window !== 'undefined') {
      try {
        const saved = Number(window.localStorage.getItem(`aigurukul_artha_last_adh_${adhikaranaNumber}`));
        if (saved >= 1) startAdh = saved;
      } catch {
        // Ignore storage restrictions
      }
    }
    setActiveAdhyayaNum(startAdh);
    setUnitQuery('');
    setAdhyayaPickerOpen(false);
    setAdhyayaPickerQuery('');
    setSpeakingKey(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [adhikaranaNumber, initialAdhyaya]);

  useEffect(() => {
    let cancelled = false;
    if (adhikaranaCache[adhikaranaNumber]) {
      const cached = adhikaranaCache[adhikaranaNumber];
      setBookData(cached);
      const targetAdh = cached.adhyayas.find((a) => a.n === activeAdhyayaNum) || cached.adhyayas[0];
      if (targetAdh) {
        setActiveAdhyayaNum(targetAdh.n);
        setSelectedUnitId(targetAdh.units[0]?.id || '1');
      }
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/arthashastra/adhikarana-${adhikaranaNumber}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ArthashastraAdhikaranaData>;
      })
      .then((json) => {
        if (cancelled) return;
        adhikaranaCache[adhikaranaNumber] = json;
        setBookData(json);
        const firstAdh = json.adhyayas.find((a) => a.n === activeAdhyayaNum) || json.adhyayas[0];
        if (firstAdh) {
          setActiveAdhyayaNum(firstAdh.n);
          setSelectedUnitId(firstAdh.units[0]?.id || '1');
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load Arthashastra');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adhikaranaNumber, activeAdhyayaNum]);

  const adhyayaList = useMemo(() => bookData?.adhyayas || [], [bookData]);
  const activeAdhyaya = useMemo(
    () => adhyayaList.find((a) => a.n === activeAdhyayaNum) || adhyayaList[0] || null,
    [adhyayaList, activeAdhyayaNum],
  );
  const allUnits = useMemo(() => activeAdhyaya?.units || [], [activeAdhyaya]);

  const filteredUnits = useMemo(() => {
    const q = unitQuery.trim().toLowerCase();
    if (!q) return allUnits;
    return allUnits.filter(
      (u) =>
        u.id.toLowerCase().includes(q) ||
        String(u.page).includes(q) ||
        (u.heading && u.heading.toLowerCase().includes(q)) ||
        u.sa.some((line) => line.toLowerCase().includes(q)) ||
        (u.tr && u.tr.some((line) => line.toLowerCase().includes(q))) ||
        (u.en && u.en.some((line) => line.toLowerCase().includes(q))) ||
        u.hi.some((line) => line.toLowerCase().includes(q)),
    );
  }, [allUnits, unitQuery]);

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
        a.titleSa.toLowerCase().includes(q) ||
        (a.titleIast && a.titleIast.toLowerCase().includes(q)) ||
        (a.titleEn && a.titleEn.toLowerCase().includes(q)) ||
        (a.titleHi && a.titleHi.toLowerCase().includes(q)) ||
        (a.prakarana && a.prakarana.toLowerCase().includes(q)),
    );
  }, [adhyayaList, adhyayaPickerQuery]);

  const handleSelectAdhyaya = (num: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingKey(null);
    setActiveAdhyayaNum(num);
    const nextAdh = adhyayaList.find((a) => a.n === num);
    setSelectedUnitId(nextAdh?.units[0]?.id || '1');
    setUnitQuery('');
    setAdhyayaPickerOpen(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(`aigurukul_artha_last_adh_${adhikaranaNumber}`, String(num));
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
      const el = unitRefs.current[uId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSpeak = (unit: ArthashastraUnit) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const key = `${adhikaranaNumber}.${activeAdhyayaNum}.${unit.id}`;
    window.speechSynthesis.cancel();
    if (speakingKey === key) {
      setSpeakingKey(null);
      return;
    }
    const enParas = unit.en || [];
    const hiParas = unit.hi || [];
    const speechBody =
      translationMode === 'hi'
        ? hiParas
        : translationMode === 'en'
          ? enParas
          : [...unit.sa, ...enParas];
    const text = (speechBody.length > 0 ? speechBody : unit.sa)
      .join(' ')
      .replace(/[|।॥]/g, ' ')
      .trim();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = translationMode === 'en' ? 'en-IN' : 'hi-IN';
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      translationMode === 'en'
        ? voices.find((v) => v.lang.toLowerCase().startsWith('en'))
        : voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (voice) utter.voice = voice;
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
        Could not load Arthashastra Adhikarana {adhikaranaNumber} ({error}).
      </div>
    );
  }

  if (loading && !bookData) {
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
        Loading {adhikaranaTitle} ({sanskritTitle})...
      </div>
    );
  }

  const totalAdhyayas = adhyayaList.length || 1;
  const activeIdxAdh = adhyayaList.findIndex((a) => a.n === (activeAdhyaya?.n || activeAdhyayaNum));
  const prevAdh = activeIdxAdh > 0 ? adhyayaList[activeIdxAdh - 1] : null;
  const nextAdh =
    activeIdxAdh >= 0 && activeIdxAdh < adhyayaList.length - 1 ? adhyayaList[activeIdxAdh + 1] : null;

  const renderUnitContent = (unit: ArthashastraUnit, compact = false) => {
    const enList = unit.en || [];
    const trList = unit.tr || [];
    const hiList = unit.hi || [];
    const showEn = (translationMode === 'en' || translationMode === 'both') && enList.length > 0;
    const showHi = (translationMode === 'hi' || translationMode === 'both') && hiList.length > 0;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '0.45rem' : '0.65rem' }}>
        {unit.heading && (
          <div
            lang="hi"
            style={{
              fontSize: `calc(0.92rem * var(--lib-font-scale, ${fontSizeScale}))`,
              fontWeight: 700,
              color: 'var(--gold-sacred)',
            }}
          >
            {unit.heading}
          </div>
        )}

        {unit.sa.length > 0 && (
          <div
            lang="sa"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: `calc(${compact ? '1.08rem' : '1.2rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.72,
              color: 'var(--gold-radiance)',
              fontWeight: 600,
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem',
            }}
          >
            {unit.sa.map((para, idx) => (
              <p key={`sa-${unit.id}-${idx}`} style={{ margin: 0 }}>
                {para}
              </p>
            ))}
          </div>
        )}

        {showTransliteration && trList.length > 0 && (
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: `calc(${compact ? '0.88rem' : '0.95rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.56,
              color: 'var(--text-dust)',
              fontStyle: 'italic',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.28rem',
            }}
          >
            {trList.map((para, idx) => (
              <p key={`tr-${unit.id}-${idx}`} style={{ margin: 0 }}>
                {para}
              </p>
            ))}
          </div>
        )}

        {(showEn || showHi) && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: compact ? '0.45rem' : '0.55rem',
              paddingTop: unit.sa.length > 0 ? '0.45rem' : 0,
              borderTop: unit.sa.length > 0 ? '1px solid var(--border-soft)' : 'none',
            }}
          >
            {showEn && (
              <div
                lang="en"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.38rem',
                  fontSize: `calc(${compact ? '0.93rem' : '0.99rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.65,
                  color: 'var(--text-vellum)',
                }}
              >
                {enList.map((para, idx) => (
                  <p key={`en-${unit.id}-${idx}`} style={{ margin: 0 }}>
                    {para}
                  </p>
                ))}
              </div>
            )}

            {showHi && (
              <div
                lang="hi"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.38rem',
                  fontSize: `calc(${compact ? '0.91rem' : '0.97rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.68,
                  color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
                }}
              >
                {hiList.map((para, idx) => (
                  <p key={`hi-${unit.id}-${idx}`} style={{ margin: 0 }}>
                    {para}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const activeKey = activeUnit ? `${adhikaranaNumber}.${activeAdhyayaNum}.${activeUnit.id}` : '';

  return (
    <ScriptureReaderLayout
      contextLabel={`${adhikaranaTitle} (${sanskritTitle}) · Adhikarana ${adhikaranaNumber} of 15`}
      contextBadge={
        activeAdhyaya
          ? `${totalAdhyayas} Sections · pp. ${activeAdhyaya.pageStart}–${activeAdhyaya.pageEnd}`
          : `${totalAdhyayas} Sections`
      }
      subChapterNav={
        adhyayaList.length > 0 ? (
          <>
            <button
              type="button"
              disabled={!prevAdh}
              onClick={() => prevAdh && handleSelectAdhyaya(prevAdh.n)}
              style={{
                padding: '0.28rem 0.56rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: prevAdh ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: prevAdh ? 'pointer' : 'not-allowed',
                opacity: prevAdh ? 1 : 0.45,
              }}
            >
              ← Prev
            </button>

            <select
              aria-label="Select Adhyaya"
              value={activeAdhyaya?.n || activeAdhyayaNum}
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
                  Adh. {a.n}: {a.titleSa} ({a.units.length})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!nextAdh}
              onClick={() => nextAdh && handleSelectAdhyaya(nextAdh.n)}
              style={{
                padding: '0.28rem 0.56rem',
                borderRadius: '6px',
                border: '1px solid var(--border-subtle)',
                background: 'var(--surface-pill)',
                color: nextAdh ? 'var(--gold-radiance)' : 'var(--text-muted)',
                fontSize: '0.73rem',
                fontWeight: 600,
                cursor: nextAdh ? 'pointer' : 'not-allowed',
                opacity: nextAdh ? 1 : 0.45,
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
              {adhyayaPickerOpen ? 'Hide Index ▴' : `All ${totalAdhyayas} Sections ▾`}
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
              placeholder={`Filter all ${totalAdhyayas} sections...`}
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
                const isActive = a.n === (activeAdhyaya?.n || activeAdhyayaNum);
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
                      Adh. {a.n} · pp. {a.pageStart}–{a.pageEnd}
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
                      {a.titleSa}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : undefined
      }
      shlokaBadge={
        activeAdhyaya ? `KA ${adhikaranaNumber}.${activeAdhyaya.n}` : `KA ${adhikaranaNumber}`
      }
      shlokaMeta={
        activeAdhyaya
          ? `${activeAdhyaya.titleSa} · pp. ${activeAdhyaya.pageStart}–${activeAdhyaya.pageEnd}`
          : adhikaranaTitle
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
        >
          {readMode === 'adhyaya' ? 'Full Adhyaya ▾' : 'Single Page ▾'}
        </button>
      }
      isSpeaking={Boolean(activeUnit && speakingKey === activeKey)}
      onToggleSpeak={activeUnit ? () => handleSpeak(activeUnit) : undefined}
      hasActiveVerse={Boolean(activeUnit)}
      emptyMessage={`No sections matched "${unitQuery}" in this Adhyaya.`}
      verseBody={
        readMode === 'single' ? (
          activeUnit ? (
            <div>{renderUnitContent(activeUnit, false)}</div>
          ) : null
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {activeAdhyaya && (
              <div
                style={{
                  paddingBottom: '0.7rem',
                  borderBottom: '1px solid var(--border-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.3rem',
                }}
              >
                {activeAdhyaya.prakarana && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {activeAdhyaya.prakarana}
                  </span>
                )}
                <h2
                  lang="sa"
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-serif)',
                    fontSize: `calc(1.28rem * var(--lib-font-scale, ${fontSizeScale}))`,
                    color: 'var(--gold-radiance)',
                    fontWeight: 700,
                  }}
                >
                  {activeAdhyaya.titleSa}
                </h2>
                {activeAdhyaya.titleEn && (
                  <p
                    lang="en"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.95rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      color: 'var(--text-vellum)',
                      fontWeight: 600,
                    }}
                  >
                    {activeAdhyaya.titleEn}
                  </p>
                )}
                {activeAdhyaya.titleHi && activeAdhyaya.titleHi !== activeAdhyaya.titleSa && (
                  <p
                    lang="hi"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.92rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      color: 'var(--gold-sacred)',
                    }}
                  >
                    {activeAdhyaya.titleHi}
                  </p>
                )}
              </div>
            )}

            <div className="scripture-unit-list">
              {filteredUnits.map((unit) => {
                const isSelected = activeUnit?.id === unit.id;
                const isThisSpeaking =
                  speakingKey === `${adhikaranaNumber}.${activeAdhyayaNum}.${unit.id}`;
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
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: isSelected ? 'var(--gold-radiance)' : 'var(--gold-sacred)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        p.{unit.page}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSpeak(unit);
                        }}
                        title="Listen to this section"
                        style={{
                          padding: '0.15rem 0.34rem',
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
          ? `Page ${activeUnit.page} (${allUnits.length} pages in section)`
          : `0 of ${allUnits.length} pages`
      }
      compactCounterLabel={
        activeUnit ? `p.${activeUnit.page}` : `0/${allUnits.length}`
      }
      searchQuery={unitQuery}
      onSearchChange={setUnitQuery}
      searchPlaceholder={`Search page # or keyword (${allUnits.length} pages)...`}
      selectHeading={`Jump to Page (${filteredUnits.length}${unitQuery.trim() ? ` of ${allUnits.length}` : ''} pages)`}
      pills={filteredUnits.map((u) => ({
        key: `${adhikaranaNumber}-${activeAdhyayaNum}-${u.id}`,
        label: `p.${u.page}`,
        title: `Jump to Page ${u.page}`,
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
      summaryInfo={summaryInfo}
      sourceCredit="Source: Kauṭilīya Arthaśāstra (Gairola) · SarvaKosh.com"
      footerActions={footerActions}
    />
  );
}
