'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface YogaSutraItem {
  id: string;
  v: number;
  section?: string;
  sa: string;
  en: string;
  simpleEn?: string;
  hi: string;
  simpleHi?: string;
}

export interface YogaPadaData {
  pada: number;
  sanskritName: string;
  iastName: string;
  englishTitle: string;
  headingEn?: string;
  headingHi?: string;
  summaryEn?: string;
  summaryHi?: string;
  keyPointsEn?: string[];
  keyPointsHi?: string[];
  sourceUrl: string;
  sutraCount: number;
  sutras: YogaSutraItem[];
}

export interface YogaSutraReaderProps {
  padaNumber: number;
  padaTitle: string;
  sanskritTitle: string;
  fontSizeScale?: number;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export const YOGA_PADA_MAP: Record<string, { padaNum: number; sutraCount: number }> = {
  'yoga-1': { padaNum: 1, sutraCount: 51 },
  'yoga-2': { padaNum: 2, sutraCount: 55 },
  'yoga-3': { padaNum: 3, sutraCount: 55 },
  'yoga-4': { padaNum: 4, sutraCount: 34 },
};

const padaDataCache: Record<number, YogaPadaData> = {};

export function YogaSutraReader({
  padaNumber,
  padaTitle,
  sanskritTitle,
  fontSizeScale = 1,
  summaryInfo,
  footerActions,
}: YogaSutraReaderProps) {
  const [padaData, setPadaData] = useState<YogaPadaData | null>(
    () => padaDataCache[padaNumber] || null,
  );
  const [loading, setLoading] = useState<boolean>(!padaDataCache[padaNumber]);
  const [error, setError] = useState<string | null>(null);
  const [readMode, setReadMode] = useState<'pada' | 'single'>('pada');
  const [keyPointsOpen, setKeyPointsOpen] = useState<boolean>(false);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('both');
  const [sutraQuery, setSutraQuery] = useState<string>('');
  const [selectedSutraNum, setSelectedSutraNum] = useState<number>(1);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const sutraRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    let cancelled = false;
    setSutraQuery('');
    setSelectedSutraNum(1);
    setKeyPointsOpen(false);
    setSpeakingId(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (padaDataCache[padaNumber]) {
      setPadaData(padaDataCache[padaNumber]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/yogasutras/pada-${padaNumber}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<YogaPadaData>;
      })
      .then((json) => {
        if (cancelled) return;
        padaDataCache[padaNumber] = json;
        setPadaData(json);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load Yoga Sutras');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [padaNumber]);

  const sutras = useMemo(() => padaData?.sutras || [], [padaData]);
  const totalCount = sutras.length || YOGA_PADA_MAP[`yoga-${padaNumber}`]?.sutraCount || 0;

  const filteredSutras = useMemo(() => {
    const q = sutraQuery.trim().toLowerCase();
    if (!q) return sutras;
    return sutras.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        String(s.v) === q ||
        (s.section && s.section.toLowerCase().includes(q)) ||
        s.sa.toLowerCase().includes(q) ||
        s.en.toLowerCase().includes(q) ||
        (s.simpleEn && s.simpleEn.toLowerCase().includes(q)) ||
        s.hi.toLowerCase().includes(q) ||
        (s.simpleHi && s.simpleHi.toLowerCase().includes(q)),
    );
  }, [sutras, sutraQuery]);

  const activeSutra = useMemo(() => {
    if (filteredSutras.length === 0) return null;
    return filteredSutras.find((s) => s.v === selectedSutraNum) || filteredSutras[0];
  }, [filteredSutras, selectedSutraNum]);

  const activeFilteredIdx = activeSutra
    ? filteredSutras.findIndex((s) => s.id === activeSutra.id)
    : -1;
  const prevSutra = activeFilteredIdx > 0 ? filteredSutras[activeFilteredIdx - 1] : null;
  const nextSutra =
    activeFilteredIdx >= 0 && activeFilteredIdx < filteredSutras.length - 1
      ? filteredSutras[activeFilteredIdx + 1]
      : null;

  const handleSelectSutra = (vNum: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setSelectedSutraNum(vNum);
    if (readMode === 'pada') {
      const targetEl = sutraRefs.current[vNum];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleSpeak = (sutra: YogaSutraItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingId === sutra.id) {
      setSpeakingId(null);
      return;
    }
    const cleanText = (sutra.sa || sutra.en)
      .replace(/\|\|[\d१-९०-]+\|\|/g, '')
      .replace(/[|।॥]/g, ' ')
      .trim();
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = sutra.sa ? 'hi-IN' : 'en-US';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (sutra.sa && voice) utter.voice = voice;

    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(sutra.id);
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
        Could not load Patanjali Yoga Sutras Pada {padaNumber} ({error}).
      </div>
    );
  }

  if (loading && !padaData) {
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
        Loading {padaTitle} ({sanskritTitle}) sutras...
      </div>
    );
  }

  const renderSutraBody = (sutra: YogaSutraItem, compactMode = false) => (
    <>
      {sutra.section && (
        <div
          lang="sa"
          style={{
            display: 'inline-block',
            marginBottom: compactMode ? '0.35rem' : '0.5rem',
            padding: '0.12rem 0.48rem',
            borderRadius: '999px',
            background: 'var(--surface-inset)',
            border: '1px solid var(--border-soft)',
            fontSize: '0.71rem',
            color: 'var(--text-muted)',
            fontWeight: 600,
          }}
        >
          {sutra.section}
        </div>
      )}

      {sutra.sa && (
        <p
          lang="sa"
          style={{
            margin: compactMode ? '0 0 0.45rem' : '0 0 0.85rem',
            fontFamily: 'var(--font-serif)',
            fontSize: `calc(${compactMode ? '1.16rem' : '1.32rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
            lineHeight: 1.72,
            color: 'var(--gold-radiance)',
            whiteSpace: 'pre-line',
            fontWeight: 600,
          }}
        >
          {sutra.sa}
        </p>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: compactMode ? '0.45rem' : '0.65rem',
          paddingTop: !compactMode && sutra.sa ? '0.8rem' : 0,
          borderTop: !compactMode && sutra.sa ? '1px solid var(--border-soft)' : 'none',
        }}
      >
        {(translationMode === 'en' || translationMode === 'both') && sutra.en && (
          <p
            lang="en"
            style={{
              margin: 0,
              fontSize: `calc(${compactMode ? '0.94rem' : '1.02rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.66,
              color: 'var(--text-vellum)',
            }}
          >
            {translationMode === 'both' && (
              <strong style={{ color: 'var(--gold-sacred)', marginRight: '0.4rem', fontSize: '0.78rem' }}>
                EN:
              </strong>
            )}
            {sutra.en}
          </p>
        )}

        {(translationMode === 'en' || translationMode === 'both') && sutra.simpleEn && (
          <div
            style={{
              padding: compactMode ? '0.42rem 0.62rem' : '0.58rem 0.78rem',
              borderRadius: '7px',
              background: compactMode ? 'var(--surface-inset)' : 'var(--surface-pill)',
              border: '1px solid var(--border-soft)',
              fontSize: `calc(${compactMode ? '0.85rem' : '0.92rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.5,
              color: 'var(--text-dust)',
            }}
          >
            <strong style={{ color: 'var(--accent-teal-text)', marginRight: '0.35rem' }}>
              Simple Meaning:
            </strong>
            {sutra.simpleEn}
          </div>
        )}

        {(translationMode === 'hi' || translationMode === 'both') && sutra.hi && (
          <p
            lang="hi"
            style={{
              margin: 0,
              fontSize: `calc(${compactMode ? '0.93rem' : '1.0rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.68,
              color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
            }}
          >
            {translationMode === 'both' && (
              <strong style={{ color: 'var(--gold-sacred)', marginRight: '0.4rem', fontSize: '0.78rem' }}>
                हिन्दी:
              </strong>
            )}
            {sutra.hi}
          </p>
        )}

        {(translationMode === 'hi' || translationMode === 'both') && sutra.simpleHi && (
          <div
            lang="hi"
            style={{
              padding: compactMode ? '0.42rem 0.62rem' : '0.58rem 0.78rem',
              borderRadius: '7px',
              background: compactMode ? 'var(--surface-inset)' : 'var(--surface-pill)',
              border: '1px solid var(--border-soft)',
              fontSize: `calc(${compactMode ? '0.85rem' : '0.92rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
              lineHeight: 1.54,
              color: 'var(--text-dust)',
            }}
          >
            <strong style={{ color: 'var(--accent-teal-text)', marginRight: '0.35rem' }}>
              सरल अर्थ:
            </strong>
            {sutra.simpleHi}
          </div>
        )}
      </div>
    </>
  );

  const hasKeyPoints =
    (padaData?.keyPointsEn && padaData.keyPointsEn.length > 0) ||
    (padaData?.keyPointsHi && padaData.keyPointsHi.length > 0);

  return (
    <ScriptureReaderLayout
      contextLabel={`${padaTitle} (${sanskritTitle}) · Pada ${padaNumber} of 4`}
      contextBadge={`${totalCount} Sutras`}
      shlokaBadge={
        readMode === 'pada'
          ? `YS Pada ${padaNumber}`
          : activeSutra
            ? `YS ${activeSutra.id}`
            : `YS ${padaNumber}`
      }
      shlokaMeta={
        readMode === 'pada'
          ? `${padaTitle} · ${totalCount} Sutras`
          : activeSutra
            ? `Sutra ${activeSutra.v} of ${totalCount}`
            : undefined
      }
      shlokaTags={
        <button
          type="button"
          onClick={() => setReadMode((m) => (m === 'pada' ? 'single' : 'pada'))}
          style={{
            fontSize: '0.7rem',
            padding: '0.16rem 0.54rem',
            borderRadius: '999px',
            background: readMode === 'pada' ? 'rgba(212, 168, 83, 0.2)' : 'var(--surface-pill)',
            border: '1px solid var(--border-subtle)',
            color: readMode === 'pada' ? 'var(--gold-radiance)' : 'var(--text-dust)',
            fontWeight: 600,
            cursor: 'pointer',
          }}
          title="Switch between Full Pada continuous reading and Single Sutra focus"
        >
          {readMode === 'pada' ? 'Full Pada ▾' : 'Single Unit ▾'}
        </button>
      }
      isSpeaking={Boolean(activeSutra && speakingId === activeSutra.id)}
      onToggleSpeak={activeSutra ? () => handleSpeak(activeSutra) : undefined}
      hasActiveVerse={Boolean(activeSutra)}
      emptyMessage={`No sutras matched "${sutraQuery}" in Pada ${padaNumber}.`}
      verseBody={
        readMode === 'single' ? (
          activeSutra ? (
            <div>{renderSutraBody(activeSutra, false)}</div>
          ) : null
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
            {/* Full Pada Intro Header */}
            {padaData && (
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
                  <h2
                    lang="sa"
                    style={{
                      margin: 0,
                      fontFamily: 'var(--font-serif)',
                      fontSize: `calc(1.36rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      color: 'var(--gold-radiance)',
                      fontWeight: 700,
                    }}
                  >
                    {padaData.sanskritName}
                  </h2>
                  <span
                    style={{
                      fontSize: `calc(1.04rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      color: 'var(--text-vellum)',
                      fontWeight: 600,
                    }}
                  >
                    {padaData.iastName}
                    {padaData.headingEn ? ` · ${padaData.headingEn}` : ''}
                  </span>
                </div>

                {(translationMode === 'en' || translationMode === 'both') && padaData.summaryEn && (
                  <p
                    lang="en"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.94rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      lineHeight: 1.58,
                      color: 'var(--text-vellum)',
                    }}
                  >
                    {padaData.summaryEn}
                  </p>
                )}

                {(translationMode === 'hi' || translationMode === 'both') && padaData.summaryHi && (
                  <p
                    lang="hi"
                    style={{
                      margin: 0,
                      fontSize: `calc(0.94rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      lineHeight: 1.62,
                      color: 'var(--gold-sacred)',
                    }}
                  >
                    {padaData.summaryHi}
                  </p>
                )}

                {hasKeyPoints && (
                  <div style={{ marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setKeyPointsOpen((p) => !p)}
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
                      <span>Key Teachings in This Pada</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {keyPointsOpen ? '▴ Hide' : '▾ Read'}
                      </span>
                    </button>

                    {keyPointsOpen && (
                      <div
                        style={{
                          marginTop: '0.45rem',
                          padding: '0.68rem 0.85rem',
                          borderRadius: '8px',
                          background: 'var(--surface-pill)',
                          border: '1px solid var(--border-soft)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.4rem',
                        }}
                      >
                        {(translationMode === 'en' || translationMode === 'both') &&
                          padaData.keyPointsEn?.map((pt, i) => (
                            <p
                              key={`kp-en-${i}`}
                              style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.55, color: 'var(--text-vellum)' }}
                            >
                              • {pt}
                            </p>
                          ))}
                        {(translationMode === 'hi' || translationMode === 'both') &&
                          padaData.keyPointsHi?.map((pt, i) => (
                            <p
                              key={`kp-hi-${i}`}
                              lang="hi"
                              style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.58, color: 'var(--text-dust)' }}
                            >
                              • {pt}
                            </p>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Sequential Numbered Sutra Cards */}
            <div className="scripture-unit-list">
              {filteredSutras.map((sutra) => {
                const isSelected = activeSutra?.v === sutra.v;
                const isThisSpeaking = speakingId === sutra.id;
                return (
                  <div
                    key={sutra.id}
                    ref={(el) => {
                      sutraRefs.current[sutra.v] = el;
                    }}
                    onClick={() => setSelectedSutraNum(sutra.v)}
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
                        {sutra.id}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSpeak(sutra);
                        }}
                        title="Listen to this sutra"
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

                    <div className="scripture-unit-card-body">{renderSutraBody(sutra, true)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      }
      hasPrevShloka={Boolean(prevSutra)}
      hasNextShloka={Boolean(nextSutra)}
      onPrevShloka={() => prevSutra && handleSelectSutra(prevSutra.v)}
      onNextShloka={() => nextSutra && handleSelectSutra(nextSutra.v)}
      prevButtonLabel="← Prev Sutra"
      nextButtonLabel="Next Sutra →"
      counterLabel={
        activeSutra
          ? `Sutra ${activeSutra.id} (${totalCount} sutras)`
          : `0 of ${totalCount} sutras`
      }
      compactCounterLabel={
        activeSutra ? `${activeSutra.id} of ${totalCount}` : `0 of ${totalCount}`
      }
      searchQuery={sutraQuery}
      onSearchChange={setSutraQuery}
      searchPlaceholder={`Search sutra # or keyword (${totalCount} sutras)...`}
      selectHeading={`Jump to Sutra (${filteredSutras.length}${sutraQuery.trim() ? ` of ${totalCount}` : ''} units)`}
      pills={filteredSutras.map((s) => ({
        key: s.id,
        label: s.id,
        title: `Jump to Sutra ${s.id}`,
        isActive: activeSutra?.v === s.v,
        onClick: () => handleSelectSutra(s.v),
      }))}
      controlsRow={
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
                padding: '0.28rem 0.58rem',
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
      }
      summaryInfo={summaryInfo}
      sourceCredit="Source: Pātañjala Yoga Sūtra · VedicPupil.in"
      footerActions={footerActions}
    />
  );
}
