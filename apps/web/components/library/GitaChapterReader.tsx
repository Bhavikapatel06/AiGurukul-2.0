'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface GitaWordMeaning {
  w: string;
  en: string;
  hi?: string;
}

export interface GitaVerseItem {
  id: string;
  v: number;
  sa: string;
  tr: string;
  en: string;
  hi: string;
  words?: GitaWordMeaning[];
}

export interface GitaChapterData {
  number: number;
  sanskritName: string;
  englishName: string;
  summaryEn: string;
  verseCount: number;
  verses: GitaVerseItem[];
}

export interface GitaChapterReaderProps {
  chapterNumber: number;
  chapterTitle: string;
  sanskritTitle: string;
  fontSizeScale?: number;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

// Updesh edition chapter verse counts (total 701 verses across 18 chapters)
export const GITA_CHAPTER_VERSE_COUNTS: Record<number, number> = {
  1: 47,
  2: 72,
  3: 43,
  4: 42,
  5: 29,
  6: 47,
  7: 30,
  8: 28,
  9: 34,
  10: 42,
  11: 55,
  12: 20,
  13: 35,
  14: 27,
  15: 20,
  16: 24,
  17: 28,
  18: 78,
};

const chapterDataCache: Record<number, GitaChapterData> = {};

export function GitaChapterReader({
  chapterNumber,
  chapterTitle,
  sanskritTitle,
  fontSizeScale = 1,
  summaryInfo,
  footerActions,
}: GitaChapterReaderProps) {
  const [chapterData, setChapterData] = useState<GitaChapterData | null>(
    () => chapterDataCache[chapterNumber] || null,
  );
  const [loading, setLoading] = useState<boolean>(!chapterDataCache[chapterNumber]);
  const [error, setError] = useState<string | null>(null);
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('en');
  const [showTransliteration, setShowTransliteration] = useState<boolean>(true);
  const [expandedWordsMap, setExpandedWordsMap] = useState<Record<string, boolean>>({});
  const [verseQuery, setVerseQuery] = useState<string>('');
  const [selectedVerseNum, setSelectedVerseNum] = useState<number>(1);
  const [speakingVerseId, setSpeakingVerseId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setVerseQuery('');
    setSelectedVerseNum(1);
    setExpandedWordsMap({});
    setSpeakingVerseId(null);

    if (chapterDataCache[chapterNumber]) {
      setChapterData(chapterDataCache[chapterNumber]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/gita/chapter-${chapterNumber}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<GitaChapterData>;
      })
      .then((data) => {
        chapterDataCache[chapterNumber] = data;
        if (!cancelled) {
          setChapterData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Bhagavad Gita chapter');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chapterNumber]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [chapterNumber]);

  const verses = useMemo(() => chapterData?.verses || [], [chapterData]);

  const filteredVerses = useMemo(() => {
    const q = verseQuery.trim().toLowerCase();
    if (!q) return verses;
    return verses.filter(
      (item) =>
        String(item.v) === q ||
        item.id.toLowerCase() === q ||
        item.sa.toLowerCase().includes(q) ||
        item.tr.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.hi.toLowerCase().includes(q),
    );
  }, [verses, verseQuery]);

  const activeVerse = useMemo(() => {
    if (filteredVerses.length === 0) return null;
    return filteredVerses.find((item) => item.v === selectedVerseNum) || filteredVerses[0];
  }, [filteredVerses, selectedVerseNum]);

  const activeFilteredIdx = useMemo(() => {
    if (!activeVerse) return -1;
    return filteredVerses.findIndex((item) => item.v === activeVerse.v);
  }, [filteredVerses, activeVerse]);

  const prevVerse = activeFilteredIdx > 0 ? filteredVerses[activeFilteredIdx - 1] : null;
  const nextVerse =
    activeFilteredIdx >= 0 && activeFilteredIdx < filteredVerses.length - 1
      ? filteredVerses[activeFilteredIdx + 1]
      : null;

  const handleSelectVerse = (verseNum: number) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingVerseId(null);
    setSelectedVerseNum(verseNum);
  };

  const handleSpeakVerse = (verse: GitaVerseItem) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingVerseId === verse.id) {
      setSpeakingVerseId(null);
      return;
    }

    const cleanSanskrit = verse.sa.replace(/\|\|[\d१-९०-]+\|\|/g, '').replace(/\|/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(cleanSanskrit || verse.tr);
    utter.lang = 'hi-IN';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const saVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('sa')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
    if (saVoice) utter.voice = saVoice;

    utter.onend = () => setSpeakingVerseId(null);
    utter.onerror = () => setSpeakingVerseId(null);
    setSpeakingVerseId(verse.id);
    window.speechSynthesis.speak(utter);
  };

  if (loading) {
    return (
      <div
        style={{
          padding: '2.2rem 1.25rem',
          textAlign: 'center',
          color: 'var(--text-dust)',
          background: 'var(--surface-inset)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '12px',
        }}
      >
        Loading Bhagavad Gita Chapter {chapterNumber} ({chapterTitle}) shlokas...
      </div>
    );
  }

  if (error || !chapterData) {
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
        Could not load chapter shlokas ({error || 'Unknown error'}).
      </div>
    );
  }

  const totalCount = chapterData.verseCount || verses.length;
  const wordsOpen = activeVerse ? Boolean(expandedWordsMap[activeVerse.id]) : false;
  const hasWords = Boolean(activeVerse?.words && activeVerse.words.length > 0);

  return (
    <ScriptureReaderLayout
      contextLabel={`${chapterTitle} (${sanskritTitle}) · Adhyaya ${chapterNumber} of 18`}
      contextBadge={`${totalCount} Shlokas`}
      shlokaBadge={activeVerse ? `BG ${activeVerse.id}` : `BG ${chapterNumber}`}
      shlokaMeta={activeVerse ? `Shloka ${activeVerse.v} of ${totalCount}` : undefined}
      shlokaTags={
        activeVerse && hasWords ? (
          <button
            type="button"
            onClick={() =>
              setExpandedWordsMap((prev) => ({ ...prev, [activeVerse.id]: !prev[activeVerse.id] }))
            }
            style={{
              padding: '0.24rem 0.65rem',
              borderRadius: '6px',
              border: '1px solid var(--border-soft)',
              background: wordsOpen ? 'rgba(229, 188, 100, 0.22)' : 'var(--surface-pill)',
              color: wordsOpen ? 'var(--gold-radiance)' : 'var(--text-dust)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {wordsOpen ? 'Hide Word Meanings ▴' : `Word Meanings (${activeVerse.words?.length}) ▾`}
          </button>
        ) : undefined
      }
      isSpeaking={Boolean(activeVerse && speakingVerseId === activeVerse.id)}
      onToggleSpeak={activeVerse ? () => handleSpeakVerse(activeVerse) : undefined}
      hasActiveVerse={Boolean(activeVerse)}
      emptyMessage={`No shlokas matched "${verseQuery}" in Chapter ${chapterNumber}.`}
      verseBody={
        activeVerse ? (
          <div>
            <p
              lang="sa"
              style={{
                margin: '0 0 0.85rem',
                fontFamily: 'var(--font-serif)',
                fontSize: `calc(1.36rem * var(--lib-font-scale, ${fontSizeScale}))`,
                lineHeight: 1.78,
                color: 'var(--gold-radiance)',
                whiteSpace: 'pre-line',
                fontWeight: 600,
              }}
            >
              {activeVerse.sa}
            </p>

            {showTransliteration && activeVerse.tr && (
              <p
                lang="sa-Latn"
                style={{
                  margin: '0 0 1rem',
                  fontSize: `calc(0.98rem * var(--lib-font-scale, ${fontSizeScale}))`,
                  lineHeight: 1.65,
                  color: 'var(--text-muted)',
                  fontStyle: 'italic',
                  whiteSpace: 'pre-line',
                }}
              >
                {activeVerse.tr}
              </p>
            )}

            {wordsOpen && activeVerse.words && activeVerse.words.length > 0 && (
              <div
                style={{
                  marginBottom: '0.85rem',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  background: 'var(--surface-pill)',
                  border: '1px solid var(--border-soft)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                  gap: '0.5rem',
                }}
              >
                {activeVerse.words.map((wm, idx) => (
                  <div
                    key={`${activeVerse.id}-w-${idx}`}
                    style={{
                      padding: '0.4rem 0.55rem',
                      borderRadius: '6px',
                      background: 'var(--surface-inset)',
                      border: '1px solid var(--border-soft)',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--gold-sacred)' }}>
                      {wm.w}
                    </div>
                    {translationMode !== 'hi' && (
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-vellum)', lineHeight: 1.4 }}>
                        {wm.en}
                      </div>
                    )}
                    {(translationMode === 'hi' || translationMode === 'both') && wm.hi && (
                      <div lang="hi" style={{ fontSize: '0.74rem', color: 'var(--text-dust)', lineHeight: 1.4 }}>
                        {wm.hi}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
                paddingTop: '0.9rem',
                borderTop: '1px solid var(--border-soft)',
              }}
            >
              {(translationMode === 'en' || translationMode === 'both') && activeVerse.en && (
                <p
                  lang="en"
                  style={{
                    margin: 0,
                    fontSize: `calc(1.04rem * var(--lib-font-scale, ${fontSizeScale}))`,
                    lineHeight: 1.72,
                    color: 'var(--text-vellum)',
                  }}
                >
                  {translationMode === 'both' && (
                    <strong style={{ color: 'var(--gold-sacred)', marginRight: '0.4rem', fontSize: '0.82rem' }}>
                      EN:
                    </strong>
                  )}
                  {activeVerse.en}
                </p>
              )}

              {(translationMode === 'hi' || translationMode === 'both') && activeVerse.hi && (
                <p
                  lang="hi"
                  style={{
                    margin: 0,
                    fontSize: `calc(1.02rem * var(--lib-font-scale, ${fontSizeScale}))`,
                    lineHeight: 1.74,
                    color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
                  }}
                >
                  {translationMode === 'both' && (
                    <strong style={{ color: 'var(--gold-sacred)', marginRight: '0.4rem', fontSize: '0.82rem' }}>
                      हिन्दी:
                    </strong>
                  )}
                  {activeVerse.hi}
                </p>
              )}
            </div>
          </div>
        ) : null
      }
      hasPrevShloka={Boolean(prevVerse)}
      hasNextShloka={Boolean(nextVerse)}
      onPrevShloka={() => prevVerse && handleSelectVerse(prevVerse.v)}
      onNextShloka={() => nextVerse && handleSelectVerse(nextVerse.v)}
      counterLabel={
        activeVerse
          ? `Viewing Shloka ${activeVerse.id} (${totalCount} units)`
          : `0 of ${totalCount} shlokas`
      }
      compactCounterLabel={
        activeVerse ? `${activeVerse.id} of ${totalCount}` : `0 of ${totalCount}`
      }
      searchQuery={verseQuery}
      onSearchChange={setVerseQuery}
      searchPlaceholder={`Search shloka # or keyword (${totalCount} units)...`}
      selectHeading={`Select Shloka (${filteredVerses.length}${verseQuery.trim() ? ` of ${totalCount}` : ''} units)`}
      pills={filteredVerses.map((vItem) => ({
        key: vItem.id,
        label: `${chapterNumber}.${vItem.v}`,
        title: `View Shloka ${chapterNumber}.${vItem.v}`,
        isActive: activeVerse?.v === vItem.v,
        onClick: () => handleSelectVerse(vItem.v),
      }))}
      controlsRow={
        <>
          <button
            type="button"
            onClick={() => setShowTransliteration((p) => !p)}
            style={{
              padding: '0.3rem 0.65rem',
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
      sourceCredit="Source: Śrīmad Bhagavad Gītā · Updesh"
      footerActions={footerActions}
    />
  );
}
