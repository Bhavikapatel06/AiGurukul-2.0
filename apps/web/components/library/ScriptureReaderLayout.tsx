'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface ShlokaPillItem {
  key: string;
  label: string;
  title?: string;
  isActive: boolean;
  onClick: () => void;
}

export interface ScriptureSummaryInfo {
  heading: string;
  preview?: string;
  summary: string;
  keyShlokaSanskrit?: string;
  keyShlokaTranslation?: string;
  coreLesson?: string;
  modernConnection?: string;
}

export interface ScriptureReaderLayoutProps {
  contextLabel?: string;
  contextBadge?: string;
  subChapterNav?: React.ReactNode;
  subChapterGrid?: React.ReactNode;

  shlokaBadge: string;
  shlokaMeta?: string;
  shlokaTags?: React.ReactNode;
  isSpeaking?: boolean;
  onToggleSpeak?: () => void;
  speakLabel?: string;
  hasActiveVerse: boolean;
  emptyMessage?: string;
  verseBody: React.ReactNode;

  hasPrevShloka: boolean;
  hasNextShloka: boolean;
  onPrevShloka: () => void;
  onNextShloka: () => void;
  prevButtonLabel?: string;
  nextButtonLabel?: string;
  counterLabel: string;
  compactCounterLabel: string;

  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  selectHeading: string;
  pills: ShlokaPillItem[];

  controlsRow?: React.ReactNode;
  summaryInfo?: ScriptureSummaryInfo;
  sourceCredit?: string;
  footerActions?: React.ReactNode;
}

export function ScriptureReaderLayout({
  contextLabel,
  contextBadge,
  subChapterNav,
  subChapterGrid,
  shlokaBadge,
  shlokaMeta,
  shlokaTags,
  isSpeaking = false,
  onToggleSpeak,
  speakLabel,
  hasActiveVerse,
  emptyMessage = 'No shlokas matched your search filter.',
  verseBody,
  hasPrevShloka,
  hasNextShloka,
  onPrevShloka,
  onNextShloka,
  prevButtonLabel = '← Prev Shloka',
  nextButtonLabel = 'Next Shloka →',
  counterLabel,
  compactCounterLabel,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  selectHeading,
  pills,
  controlsRow,
  summaryInfo,
  sourceCredit,
  footerActions,
}: ScriptureReaderLayoutProps) {
  const [summaryExpanded, setSummaryExpanded] = useState<boolean>(false);
  const pillsContainerRef = useRef<HTMLDivElement | null>(null);
  const cardScrollRef = useRef<HTMLDivElement | null>(null);

  // Smoothly keep active shloka/story pill visible inside the selector grid/strip
  useEffect(() => {
    const container = pillsContainerRef.current;
    if (!container) return;
    const activeEl = container.querySelector('.is-active') as HTMLElement | null;
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
  }, [shlokaBadge]);

  // Reset card scroll to top when switching shloka/story
  useEffect(() => {
    if (cardScrollRef.current) {
      cardScrollRef.current.scrollTop = 0;
    }
  }, [shlokaBadge]);

  // On phone, use 2 compact horizontal rows when > 10 items, otherwise 1 clean horizontal row
  const mobileRowClass = pills.length > 10 ? 'is-two-rows' : 'is-single-row';

  return (
    <div className="scripture-reader-shell">
      {/* Optional Collapsible All-Sargas / All-Adhyayas Index Drawer */}
      {subChapterGrid && <div className="scripture-reader-subdrawer">{subChapterGrid}</div>}

      {/* Main Single-Frame Grid:
          Desktop >=1024px: Left Sidebar (selector -> summary -> actions) | Right Full-Height Scrollable Card
          Tablet & Phone <=1023px: Selector Top -> Full Flexible Scrollable Card Middle -> Summary -> Actions Bottom */}
      <div className="scripture-reader-layout">
        {/* 1. SELECTOR PANEL (Context Header + Search + Scrollable/Swipeable Pills + Compact Controls on <=1023px) */}
        <aside className="scripture-reader-selector-col">
          <div className="scripture-reader-panel scripture-reader-selector-panel">
            {(contextLabel || contextBadge || subChapterNav) && (
              <div className="scripture-reader-selector-head">
                <div className="scripture-reader-context-title">
                  {contextLabel && <span>{contextLabel}</span>}
                  {contextBadge && (
                    <span className="scripture-reader-context-badge">{contextBadge}</span>
                  )}
                </div>
                {subChapterNav && (
                  <div className="scripture-reader-subnav">{subChapterNav}</div>
                )}
              </div>
            )}

            <div className="scripture-reader-select-heading">
              <span>
                {selectHeading}{' '}
                <span className="scripture-reader-swipe-hint">· Swipe</span>
              </span>
            </div>

            <div className="scripture-reader-search-box">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="scripture-reader-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear filter"
                  className="scripture-reader-search-clear"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="scripture-reader-pills-scroll">
              <div
                ref={pillsContainerRef}
                className={`scripture-reader-pills-grid ${mobileRowClass}`}
              >
                {pills.map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={pill.onClick}
                    title={pill.title}
                    aria-pressed={pill.isActive}
                    className={`scripture-reader-pill-btn${pill.isActive ? ' is-active' : ''}`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compact controls inside Selector Panel on Tablet/Phone (<=1023px) */}
            {controlsRow && (
              <div className="scripture-reader-controls-compact">{controlsRow}</div>
            )}
          </div>
        </aside>

        {/* 2. ACTIVE READING CARD (Main Reading Surface, Scrollable Body + Pinned Prev/Next Footer) */}
        <section className="scripture-reader-card-col">
          <div className="scripture-reader-panel scripture-reader-shloka-card">
            {!hasActiveVerse ? (
              <div className="scripture-reader-card-empty">{emptyMessage}</div>
            ) : (
              <div className="scripture-reader-card-inner">
                {/* Card Header: Shloka/Story Pill + Meta + Tags + Listen */}
                <div className="scripture-reader-card-header">
                  <div className="scripture-reader-card-badges">
                    <span className="scripture-reader-badge">{shlokaBadge}</span>

                    {shlokaMeta && (
                      <span className="scripture-reader-meta">{shlokaMeta}</span>
                    )}

                    {shlokaTags}
                  </div>

                  {onToggleSpeak && (
                    <button
                      type="button"
                      onClick={onToggleSpeak}
                      className={`scripture-reader-listen-btn${isSpeaking ? ' is-speaking' : ''}`}
                    >
                      {speakLabel || (isSpeaking ? '■ Stop Audio' : '♪ Listen')}
                    </button>
                  )}
                </div>

                {/* Independently Scrollable Body */}
                <div ref={cardScrollRef} className="scripture-reader-card-scroll">
                  {verseBody}
                </div>
              </div>
            )}

            {/* Pinned Card Footer: Prev | Counter | Next */}
            <div className="scripture-reader-card-footer">
              <button
                type="button"
                disabled={!hasPrevShloka}
                onClick={onPrevShloka}
                className="scripture-reader-pager-btn"
              >
                {prevButtonLabel}
              </button>

              <span className="scripture-reader-counter-full">{counterLabel}</span>
              <span className="scripture-reader-counter-compact">{compactCounterLabel}</span>

              <button
                type="button"
                disabled={!hasNextShloka}
                onClick={onNextShloka}
                className="scripture-reader-pager-btn is-primary"
              >
                {nextButtonLabel}
              </button>
            </div>
          </div>
        </section>

        {/* 3. COLLAPSIBLE SUMMARY & SETTINGS PANEL */}
        {(summaryInfo || controlsRow || sourceCredit) && (
          <aside className="scripture-reader-summary-col">
            <div className="scripture-reader-panel scripture-reader-summary-panel">
              {summaryInfo && (
                <div>
                  <button
                    type="button"
                    onClick={() => setSummaryExpanded((p) => !p)}
                    className="scripture-reader-summary-toggle"
                  >
                    <span>
                      {summaryExpanded ? '▾' : '▸'} {summaryInfo.heading}
                    </span>
                    <span className="scripture-reader-summary-action">
                      {summaryExpanded ? 'Hide' : 'View'}
                    </span>
                  </button>

                  {!summaryExpanded && summaryInfo.preview && (
                    <div className="scripture-reader-summary-preview">{summaryInfo.preview}</div>
                  )}

                  {summaryExpanded && (
                    <div className="scripture-reader-summary-body">
                      <p className="scripture-reader-summary-text">{summaryInfo.summary}</p>

                      {summaryInfo.keyShlokaSanskrit && (
                        <div className="scripture-reader-summary-shloka">
                          <div className="scripture-reader-summary-sanskrit">
                            {summaryInfo.keyShlokaSanskrit}
                          </div>
                          {summaryInfo.keyShlokaTranslation && (
                            <div className="scripture-reader-summary-trans">
                              &ldquo;{summaryInfo.keyShlokaTranslation}&rdquo;
                            </div>
                          )}
                        </div>
                      )}

                      {summaryInfo.coreLesson && (
                        <div className="scripture-reader-summary-lesson">
                          <strong>Core Lesson:</strong> {summaryInfo.coreLesson}
                        </div>
                      )}

                      {summaryInfo.modernConnection && (
                        <div className="scripture-reader-summary-modern">
                          <strong>Modern Connection:</strong> {summaryInfo.modernConnection}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Controls inside Summary Panel on Desktop (>=1024px) */}
              {controlsRow && (
                <div
                  className={`scripture-reader-controls-desktop${summaryInfo ? ' has-divider' : ''}`}
                >
                  {controlsRow}
                </div>
              )}

              {sourceCredit && <div className="scripture-reader-source">{sourceCredit}</div>}
            </div>
          </aside>
        )}

        {/* 4. FOOTER ACTIONS (Ask Sage About This Shloka & Take Quiz) */}
        {footerActions && <div className="scripture-reader-actions-col">{footerActions}</div>}
      </div>
    </div>
  );
}
