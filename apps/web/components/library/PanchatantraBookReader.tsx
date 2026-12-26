'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ScriptureReaderLayout, ScriptureSummaryInfo } from './ScriptureReaderLayout';

export interface PanchatantraBlock {
  t: 'p' | 'v';
  en?: string;
  hi?: string;
  sa?: string;
  ref?: string;
}

export interface PanchatantraEntry {
  id: string;
  code: string;
  kind: 'opening' | 'frame' | 'story';
  titleEn: string;
  titleHi: string;
  introEn?: string;
  introHi?: string;
  blocks: PanchatantraBlock[];
  verseCount: number;
  moralTitleEn?: string;
  moralTitleHi?: string;
  moralBodyEn?: string[];
  moralBodyHi?: string[];
  takeawaysEn?: string[];
  takeawaysHi?: string[];
}

export interface PanchatantraBookData {
  book: number;
  name: string;
  sanskritName: string;
  subtitle: string;
  frameCount: number;
  storyCount: number;
  entryCount: number;
  verseCount: number;
  entries: PanchatantraEntry[];
}

export interface PanchatantraBookReaderProps {
  bookNumber: number;
  bookTitle: string;
  sanskritTitle: string;
  fontSizeScale?: number;
  summaryInfo?: ScriptureSummaryInfo;
  footerActions?: React.ReactNode;
}

export const PANCHATANTRA_BOOK_MAP: Record<
  string,
  { bookNum: number; storyCount: number; frameCount: number }
> = {
  'pancha-1': { bookNum: 1, storyCount: 22, frameCount: 8 },
  'pancha-2': { bookNum: 2, storyCount: 6, frameCount: 6 },
  'pancha-3': { bookNum: 3, storyCount: 17, frameCount: 9 },
  'pancha-4': { bookNum: 4, storyCount: 14, frameCount: 5 },
  'pancha-5': { bookNum: 5, storyCount: 13, frameCount: 6 },
};

const bookDataCache: Record<number, PanchatantraBookData> = {};

export function PanchatantraBookReader({
  bookNumber,
  bookTitle,
  sanskritTitle,
  fontSizeScale = 1,
  summaryInfo,
  footerActions,
}: PanchatantraBookReaderProps) {
  const [bookData, setBookData] = useState<PanchatantraBookData | null>(
    () => bookDataCache[bookNumber] || null,
  );
  const [loading, setLoading] = useState<boolean>(!bookDataCache[bookNumber]);
  const [error, setError] = useState<string | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [translationMode, setTranslationMode] = useState<'en' | 'hi' | 'both'>('en');
  const [showShlokas, setShowShlokas] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    setQuery('');
    setSelectedEntryId('');
    setIsSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    if (bookDataCache[bookNumber]) {
      setBookData(bookDataCache[bookNumber]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(`/data/panchatantra/book-${bookNumber}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<PanchatantraBookData>;
      })
      .then((data) => {
        bookDataCache[bookNumber] = data;
        if (!cancelled) {
          setBookData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load Panchatantra book');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bookNumber]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [bookNumber]);

  const entries = useMemo(() => bookData?.entries || [], [bookData]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((entry) => {
      if (
        entry.code.toLowerCase().includes(q) ||
        entry.titleEn.toLowerCase().includes(q) ||
        entry.titleHi.toLowerCase().includes(q) ||
        (entry.moralTitleEn && entry.moralTitleEn.toLowerCase().includes(q)) ||
        (entry.moralTitleHi && entry.moralTitleHi.toLowerCase().includes(q))
      ) {
        return true;
      }
      return entry.blocks.some(
        (b) =>
          (b.sa && b.sa.toLowerCase().includes(q)) ||
          (b.en && b.en.toLowerCase().includes(q)) ||
          (b.hi && b.hi.toLowerCase().includes(q)),
      );
    });
  }, [entries, query]);

  const activeEntry = useMemo(() => {
    if (filteredEntries.length === 0) return null;
    if (selectedEntryId) {
      const found = filteredEntries.find((e) => e.id === selectedEntryId);
      if (found) return found;
    }
    return filteredEntries[0];
  }, [filteredEntries, selectedEntryId]);

  const activeIdx = useMemo(() => {
    if (!activeEntry) return -1;
    return filteredEntries.findIndex((e) => e.id === activeEntry.id);
  }, [filteredEntries, activeEntry]);

  const prevEntry = activeIdx > 0 ? filteredEntries[activeIdx - 1] : null;
  const nextEntry =
    activeIdx >= 0 && activeIdx < filteredEntries.length - 1 ? filteredEntries[activeIdx + 1] : null;

  const handleSelectEntry = (entryId: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSelectedEntryId(entryId);
  };

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !activeEntry) return;
    window.speechSynthesis.cancel();
    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const useHi = translationMode === 'hi';
    const title = useHi ? activeEntry.titleHi || activeEntry.titleEn : activeEntry.titleEn;
    const bodyText = activeEntry.blocks
      .filter((b) => b.t === 'p')
      .map((b) => (useHi ? b.hi || b.en : b.en))
      .filter(Boolean)
      .slice(0, 12)
      .join(' ');

    const utter = new SpeechSynthesisUtterance(`${title}. ${bodyText}`);
    utter.lang = useHi ? 'hi-IN' : 'en-IN';
    utter.rate = 0.94;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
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
        Loading Panchatantra Book {bookNumber} ({bookTitle}) stories &amp; shlokas...
      </div>
    );
  }

  if (error || !bookData) {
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
        Could not load Panchatantra stories ({error || 'Unknown error'}).
      </div>
    );
  }

  const badgeLabel = activeEntry
    ? activeEntry.kind === 'opening'
      ? 'Opening'
      : activeEntry.kind === 'frame'
        ? `Frame ${activeEntry.code}`
        : `Story ${activeEntry.code}`
    : `Tantra ${bookNumber}`;

  const kindTag = activeEntry
    ? activeEntry.kind === 'story'
      ? `${activeEntry.verseCount} Sanskrit Shlokas`
      : activeEntry.kind === 'frame'
        ? `Book ${bookNumber} Frame Story`
        : 'Kathāmukha Prologue'
    : undefined;

  return (
    <ScriptureReaderLayout
      contextLabel={`Tantra ${bookNumber} · ${bookTitle} (${sanskritTitle})`}
      contextBadge={`${bookData.storyCount} Fables · ${bookData.verseCount} Shlokas`}
      subChapterNav={
        entries.length > 0 ? (
          <select
            aria-label="Jump to story or frame section"
            value={activeEntry?.id || ''}
            onChange={(e) => handleSelectEntry(e.target.value)}
            style={{
              padding: '0.32rem 0.65rem',
              borderRadius: '6px',
              background: 'var(--surface-input)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-vellum)',
              fontSize: '0.78rem',
              fontWeight: 600,
              outline: 'none',
              maxWidth: '280px',
            }}
          >
            {entries.map((entry) => (
              <option
                key={entry.id}
                value={entry.id}
                style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}
              >
                {entry.code}: {translationMode === 'hi' ? entry.titleHi || entry.titleEn : entry.titleEn}
              </option>
            ))}
          </select>
        ) : undefined
      }
      shlokaBadge={badgeLabel}
      shlokaMeta={`${bookTitle} · ${bookData.subtitle}`}
      shlokaTags={
        kindTag ? (
          <span
            style={{
              fontSize: '0.68rem',
              padding: '0.14rem 0.48rem',
              borderRadius: '999px',
              background: 'var(--surface-pill)',
              border: '1px solid var(--border-soft)',
              color: 'var(--text-muted)',
            }}
          >
            {kindTag}
          </span>
        ) : undefined
      }
      isSpeaking={isSpeaking}
      onToggleSpeak={activeEntry ? handleToggleSpeak : undefined}
      hasActiveVerse={Boolean(activeEntry)}
      emptyMessage={`No stories or shlokas matched "${query}" in ${bookTitle}.`}
      verseBody={
        activeEntry ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {/* Story Heading */}
            <div>
              {translationMode !== 'hi' && (
                <h3
                  style={{
                    margin: 0,
                    fontFamily: 'var(--font-serif)',
                    fontSize: `calc(1.25rem * var(--lib-font-scale, ${fontSizeScale}))`,
                    color: 'var(--gold-radiance)',
                    fontWeight: 700,
                    lineHeight: 1.3,
                  }}
                >
                  {activeEntry.titleEn}
                </h3>
              )}
              {(translationMode === 'hi' || translationMode === 'both') && activeEntry.titleHi && (
                <h3
                  lang="hi"
                  style={{
                    margin: translationMode === 'both' ? '0.25rem 0 0' : 0,
                    fontFamily: 'var(--font-serif)',
                    fontSize: `calc(${translationMode === 'hi' ? '1.25rem' : '1.02rem'} * var(--lib-font-scale, ${fontSizeScale}))`,
                    color: translationMode === 'hi' ? 'var(--gold-radiance)' : 'var(--text-dust)',
                    fontWeight: 600,
                    lineHeight: 1.35,
                  }}
                >
                  {activeEntry.titleHi}
                </h3>
              )}
              {(translationMode !== 'hi' ? activeEntry.introEn : activeEntry.introHi) && (
                <p
                  style={{
                    margin: '0.45rem 0 0',
                    fontSize: `calc(0.84rem * var(--lib-font-scale, ${fontSizeScale}))`,
                    fontStyle: 'italic',
                    color: 'var(--text-muted)',
                    lineHeight: 1.5,
                  }}
                >
                  {translationMode === 'hi'
                    ? activeEntry.introHi || activeEntry.introEn
                    : activeEntry.introEn}
                </p>
              )}
            </div>

            {/* Sequential Narrative Paragraphs & Embedded Sanskrit Shlokas */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.72rem' }}>
              {activeEntry.blocks.map((block, idx) => {
                if (block.t === 'v') {
                  if (!showShlokas) return null;
                  return (
                    <div
                      key={`${activeEntry.id}-b-${idx}`}
                      style={{
                        padding: '0.8rem 0.95rem',
                        borderRadius: '9px',
                        background: 'var(--surface-pill)',
                        border: '1px solid var(--border-subtle)',
                        borderLeft: '3px solid var(--gold-sacred)',
                      }}
                    >
                      {block.ref && (
                        <div
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                            color: 'var(--gold-sacred)',
                            marginBottom: '0.35rem',
                          }}
                        >
                          {block.ref}
                        </div>
                      )}
                      {block.sa && (
                        <p
                          lang="sa"
                          style={{
                            margin: '0 0 0.45rem',
                            fontFamily: 'var(--font-serif)',
                            fontSize: `calc(1.06rem * var(--lib-font-scale, ${fontSizeScale}))`,
                            lineHeight: 1.65,
                            color: 'var(--gold-radiance)',
                            whiteSpace: 'pre-line',
                            fontWeight: 600,
                          }}
                        >
                          {block.sa}
                        </p>
                      )}
                      {(translationMode === 'en' || translationMode === 'both') && block.en && (
                        <p
                          lang="en"
                          style={{
                            margin: 0,
                            fontSize: `calc(0.88rem * var(--lib-font-scale, ${fontSizeScale}))`,
                            lineHeight: 1.55,
                            color: 'var(--text-vellum)',
                          }}
                        >
                          {block.en}
                        </p>
                      )}
                      {(translationMode === 'hi' || translationMode === 'both') && block.hi && (
                        <p
                          lang="hi"
                          style={{
                            margin: translationMode === 'both' ? '0.32rem 0 0' : 0,
                            fontSize: `calc(0.88rem * var(--lib-font-scale, ${fontSizeScale}))`,
                            lineHeight: 1.6,
                            color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
                          }}
                        >
                          {block.hi}
                        </p>
                      )}
                    </div>
                  );
                }

                return (
                  <div key={`${activeEntry.id}-b-${idx}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {(translationMode === 'en' || translationMode === 'both') && block.en && (
                      <p
                        lang="en"
                        style={{
                          margin: 0,
                          fontSize: `calc(0.95rem * var(--lib-font-scale, ${fontSizeScale}))`,
                          lineHeight: 1.68,
                          color: 'var(--text-vellum)',
                        }}
                      >
                        {block.en}
                      </p>
                    )}
                    {(translationMode === 'hi' || translationMode === 'both') && block.hi && (
                      <p
                        lang="hi"
                        style={{
                          margin: 0,
                          fontSize: `calc(0.94rem * var(--lib-font-scale, ${fontSizeScale}))`,
                          lineHeight: 1.72,
                          color: translationMode === 'both' ? 'var(--text-dust)' : 'var(--text-vellum)',
                        }}
                      >
                        {block.hi}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Moral & Takeaways Card */}
            {(activeEntry.moralTitleEn ||
              (activeEntry.takeawaysEn && activeEntry.takeawaysEn.length > 0)) && (
              <div
                style={{
                  marginTop: '0.35rem',
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(15, 118, 110, 0.08)',
                  border: '1px solid rgba(15, 118, 110, 0.28)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--accent-teal-text)',
                  }}
                >
                  {translationMode === 'hi' ? 'इस कथा की सीख (Moral)' : 'What This Story Shows'}
                </div>

                {(translationMode !== 'hi' ? activeEntry.moralTitleEn : activeEntry.moralTitleHi) && (
                  <div
                    style={{
                      fontSize: `calc(0.98rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      fontWeight: 700,
                      color: 'var(--text-vellum)',
                      lineHeight: 1.4,
                    }}
                  >
                    {translationMode === 'hi'
                      ? activeEntry.moralTitleHi || activeEntry.moralTitleEn
                      : activeEntry.moralTitleEn}
                  </div>
                )}

                {((translationMode === 'hi'
                  ? activeEntry.moralBodyHi
                  : activeEntry.moralBodyEn) || []
                ).map((mp, mIdx) => (
                  <p
                    key={`mp-${mIdx}`}
                    style={{
                      margin: 0,
                      fontSize: `calc(0.87rem * var(--lib-font-scale, ${fontSizeScale}))`,
                      lineHeight: 1.58,
                      color: 'var(--text-dust)',
                    }}
                  >
                    {mp}
                  </p>
                ))}

                {((translationMode === 'hi'
                  ? activeEntry.takeawaysHi
                  : activeEntry.takeawaysEn) || []
                ).length > 0 && (
                  <ul
                    style={{
                      margin: '0.2rem 0 0',
                      paddingLeft: '1.15rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                    }}
                  >
                    {(translationMode === 'hi'
                      ? activeEntry.takeawaysHi || activeEntry.takeawaysEn || []
                      : activeEntry.takeawaysEn || []
                    ).map((tk, tIdx) => (
                      <li
                        key={`tk-${tIdx}`}
                        style={{
                          fontSize: `calc(0.84rem * var(--lib-font-scale, ${fontSizeScale}))`,
                          lineHeight: 1.5,
                          color: 'var(--text-vellum)',
                        }}
                      >
                        {tk}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : null
      }
      hasPrevShloka={Boolean(prevEntry)}
      hasNextShloka={Boolean(nextEntry)}
      onPrevShloka={() => prevEntry && handleSelectEntry(prevEntry.id)}
      onNextShloka={() => nextEntry && handleSelectEntry(nextEntry.id)}
      prevButtonLabel="← Prev Story"
      nextButtonLabel="Next Story →"
      counterLabel={
        activeEntry
          ? `Viewing ${activeEntry.code}: ${activeEntry.titleEn} (${filteredEntries.length} items)`
          : '0 stories matched'
      }
      compactCounterLabel={
        activeEntry ? `${activeEntry.code} · ${activeIdx + 1}/${filteredEntries.length}` : '0/0'
      }
      searchQuery={query}
      onSearchChange={setQuery}
      searchPlaceholder="Search story # or keyword..."
      selectHeading={`Select Story / Frame (${filteredEntries.length}${query.trim() ? ` of ${entries.length}` : ''})`}
      pills={filteredEntries.map((entry) => ({
        key: entry.id,
        label: entry.code,
        title: `${entry.code}: ${entry.titleEn}`,
        isActive: activeEntry?.id === entry.id,
        onClick: () => handleSelectEntry(entry.id),
      }))}
      controlsRow={
        <>
          <button
            type="button"
            onClick={() => setShowShlokas((p) => !p)}
            style={{
              padding: '0.3rem 0.65rem',
              borderRadius: '6px',
              border: '1px solid var(--border-subtle)',
              background: showShlokas ? 'rgba(15, 118, 110, 0.14)' : 'var(--surface-pill)',
              color: showShlokas ? 'var(--accent-teal-text)' : 'var(--text-dust)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {showShlokas ? '✓ Shlokas On' : 'Shlokas Off'}
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.15rem',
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
      sourceCredit="Source: Pañcatantra · Gitagraph.com"
      footerActions={footerActions}
    />
  );
}
