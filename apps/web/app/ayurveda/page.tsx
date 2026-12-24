'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { AYURVEDIC_PLANTS, AyurvedicPlant } from '../../lib/ayurvedic-plants';
import { useLanguage } from '../../lib/language';
import { SITE_I18N } from '../../lib/i18n';

const HOMEPAGE_ACCENTS = [
  '#8FAF9B', // Soft Sage (Lord Krishna)
  '#C9939B', // Muted Rose (Chanakya Pandit)
  '#7EB4B0', // Soft Teal (Vaidya Charaka)
  '#C2A074', // Warm Gold (Sage Vyasa)
  '#A79EC9', // Soft Lavender (Sage Patanjali)
];

function getAyurvedaDarkBorder(plant: AyurvedicPlant): { accent: string; hover: string } {
  if (plant.doshaMatrix.pitta === 'reduces' && plant.doshaMatrix.vata !== 'reduces') {
    return { accent: 'rgba(164, 96, 68, 0.50)', hover: 'rgba(186, 112, 82, 0.68)' };
  }
  if (
    plant.doshaMatrix.vata === 'reduces' &&
    (plant.doshaMatrix.kapha !== 'reduces' || plant.categoryKey === 'brain')
  ) {
    return { accent: 'rgba(110, 126, 152, 0.50)', hover: 'rgba(130, 148, 178, 0.68)' };
  }
  return { accent: 'rgba(92, 134, 104, 0.50)', hover: 'rgba(110, 156, 124, 0.68)' };
}

export default function AyurvedaPage() {
  const { lang } = useLanguage();
  const a = SITE_I18N[lang].ayurveda;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDosha, setSelectedDosha] = useState<'all' | 'vata' | 'pitta' | 'kapha' | 'tridosha'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeModalPlant, setActiveModalPlant] = useState<AyurvedicPlant | null>(null);
  const [benefitsOpen, setBenefitsOpen] = useState<boolean>(true);
  const [timingOpen, setTimingOpen] = useState<boolean>(false);

  const openPlantModal = (plant: AyurvedicPlant) => {
    setBenefitsOpen(true);
    setTimingOpen(false);
    setActiveModalPlant(plant);
  };

  useEffect(() => {
    if (!activeModalPlant) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModalPlant(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModalPlant]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDosha('all');
    setSelectedCategory('all');
  };

  const filteredPlants = useMemo(() => {
    return AYURVEDIC_PLANTS.filter((plant) => {
      const query = searchQuery.trim().toLowerCase();
      if (query) {
        const matchesName = plant.name.toLowerCase().includes(query);
        const matchesSanskrit = plant.sanskritName.toLowerCase().includes(query);
        const matchesBotanical = plant.botanicalName.toLowerCase().includes(query);
        const matchesCategory = plant.category.toLowerCase().includes(query);
        const matchesBenefits = plant.benefits.some((b) => b.toLowerCase().includes(query));
        const matchesSymptoms = plant.whereAndWhen.symptomsAddressed.some((s) =>
          s.toLowerCase().includes(query)
        );
        const matchesHow =
          plant.preparationRecipe.title.toLowerCase().includes(query) ||
          plant.preparationRecipe.note.toLowerCase().includes(query) ||
          plant.preparationRecipe.steps.some((step) => step.toLowerCase().includes(query));

        if (
          !matchesName &&
          !matchesSanskrit &&
          !matchesBotanical &&
          !matchesCategory &&
          !matchesBenefits &&
          !matchesSymptoms &&
          !matchesHow
        ) {
          return false;
        }
      }

      if (selectedDosha === 'vata') {
        if (plant.doshaMatrix.vata !== 'reduces') return false;
      } else if (selectedDosha === 'pitta') {
        if (plant.doshaMatrix.pitta !== 'reduces') return false;
      } else if (selectedDosha === 'kapha') {
        if (plant.doshaMatrix.kapha !== 'reduces') return false;
      } else if (selectedDosha === 'tridosha') {
        const isTridoshic =
          (plant.doshaMatrix.vata === 'reduces' || plant.doshaMatrix.vata === 'neutral') &&
          (plant.doshaMatrix.pitta === 'reduces' || plant.doshaMatrix.pitta === 'neutral') &&
          (plant.doshaMatrix.kapha === 'reduces' || plant.doshaMatrix.kapha === 'neutral');
        if (!isTridoshic) return false;
      }

      if (selectedCategory !== 'all') {
        if (plant.categoryKey !== selectedCategory) return false;
      }

      return true;
    });
  }, [searchQuery, selectedDosha, selectedCategory]);

  return (
    <div
      className="ayurveda-page-root"
      style={{
        minHeight: '100vh',
        background: 'transparent',
        color: 'var(--text-vellum)',
        paddingBottom: '4rem',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .ayurveda-plant-grid.ag-ayu-cards-grid {
              align-items: stretch !important;
            }

            .ag-ayu-card {
              border-top: 1px solid var(--border-subtle);
              border-right: 1px solid var(--border-subtle);
              border-bottom: 1px solid var(--border-subtle);
              border-radius: 14px;
              padding: 1.5rem;
              height: 100%;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              box-shadow: var(--shadow-card);
              cursor: pointer;
              box-sizing: border-box;
            }

            .ag-ayu-card-desc {
              color: var(--text-dust);
              font-size: 0.92rem;
              line-height: 1.6;
              margin: 0;
              display: -webkit-box;
              -webkit-line-clamp: 3;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }

            .ag-ayu-modal-shell {
              max-width: 1080px;
              width: 100%;
              max-height: 90vh;
              overflow-y: auto;
              background: var(--surface-modal);
              backdrop-filter: blur(18px) saturate(135%);
              -webkit-backdrop-filter: blur(18px) saturate(135%);
              border: 1px solid var(--border-strong);
              border-radius: 16px;
              padding: 1.75rem 1.65rem 1.45rem;
              position: relative;
              box-shadow: var(--shadow-elevated);
              box-sizing: border-box;
            }

            .ag-ayu-modal-split {
              display: grid;
              grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
              gap: 1.35rem;
              align-items: stretch;
            }

            .ag-ayu-modal-col {
              min-width: 0;
              display: flex;
              flex-direction: column;
              gap: 0.9rem;
              height: 100%;
            }

            .ag-ayu-modal-stretch {
              flex: 1 1 auto;
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
            }

            .ag-ayu-dropdown-btn {
              width: 100%;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 0.5rem;
              padding: 0.72rem 0.95rem;
              background: transparent;
              border: none;
              cursor: pointer;
              font-family: inherit;
              text-align: left;
              transition: background-color 0.16s ease;
            }

            .ag-ayu-dropdown-btn:hover {
              background: rgba(198, 164, 92, 0.06);
            }

            @media (max-width: 820px) {
              .ag-ayu-modal-shell {
                padding: 1.35rem 1.15rem 1.25rem;
              }

              .ag-ayu-modal-split {
                gap: 1rem;
              }
            }

            @media (max-width: 600px) {
              .ag-ayu-modal-shell {
                padding: 1.25rem 0.95rem 1.2rem;
              }

              .ag-ayu-modal-split {
                grid-template-columns: 1fr;
                gap: 1rem;
              }

              .ag-ayu-modal-col {
                height: auto;
              }

              .ag-ayu-modal-stretch {
                flex: 0 0 auto;
              }
            }
          `,
        }}
      />
      {/* ── 1. PAGE HEADER WITH TOP-LEFT BACK ARROW ────────────── */}
      <main className="ayurveda-main-container" style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.25rem 1.25rem 3.5rem', position: 'relative', zIndex: 10 }}>
        <section
          className="ayurveda-page-header"
          style={{
            textAlign: 'center',
            padding: '0 0 0.5rem',
            marginBottom: '1.25rem',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '40px 1fr 40px',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.55rem',
              width: '100%',
            }}
          >
            <div style={{ justifySelf: 'start' }}>
              <Link
                href="/"
                aria-label="Back to Sanctum Home"
                title="Back to Sanctum Home"
                className="ayurveda-heading-back-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--gold-sacred)',
                  textDecoration: 'none',
                  fontSize: '1.35rem',
                  lineHeight: 1,
                  padding: '0.2rem 0.25rem',
                  background: 'transparent',
                  border: 'none',
                  transition: 'color 0.18s ease, transform 0.18s ease',
                }}
              >
                <span aria-hidden="true">←</span>
              </Link>
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.4rem, 3.2vw, 2.2rem)',
                letterSpacing: '0.03em',
                lineHeight: 1.2,
                color: 'var(--gold-sacred)',
                margin: 0,
                fontWeight: 600,
                textAlign: 'center',
              }}
            >
              {a.title}
            </h1>

            <span aria-hidden="true" />
          </div>

          <p
            style={{
              color: 'var(--text-vellum)',
              maxWidth: '680px',
              margin: '0 auto',
              fontSize: '0.92rem',
              lineHeight: 1.6,
              fontWeight: 500,
              textShadow: 'var(--text-shadow-hero)',
            }}
          >
            {a.subtitle}
          </p>
        </section>

        {/* ── 2. COMPACT SEARCH & FILTER CONTROLS ───────────── */}
        <section
          className="ayurveda-filter-section"
          style={{
            marginBottom: '1.35rem',
            padding: '0.85rem 1rem',
            background: 'var(--surface-glass)',
            backdropFilter: 'blur(14px) saturate(135%)',
            WebkitBackdropFilter: 'blur(14px) saturate(135%)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {/* Row 1: Full-width Search Input */}
          <div style={{ marginBottom: '0.7rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'var(--surface-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '8px',
                padding: '0.42rem 0.8rem',
                gap: '0.5rem',
              }}
            >
              <span style={{ fontSize: '0.9rem', color: 'var(--gold-sacred)', flexShrink: 0 }}>⌕</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={a.searchPlaceholder}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-vellum)',
                  fontSize: '0.85rem',
                  fontFamily: 'inherit',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-dust)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    padding: '0.1rem',
                    flexShrink: 0,
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Compact Horizontal Dosha Action + Target System + Count */}
          <div className="ayurveda-compact-controls">
            {/* Dosha Action */}
            <div className="ayurveda-filter-group ayurveda-dosha-group">
              <span className="ayurveda-filter-label">{a.doshaAction}</span>
              <div className="ayurveda-filter-chips">
                {[
                  { id: 'all', label: a.allPlants },
                  { id: 'vata', label: a.vata },
                  { id: 'pitta', label: a.pitta },
                  { id: 'kapha', label: a.kapha },
                  { id: 'tridosha', label: a.tridosha },
                ].map((tab) => {
                  const isActive = selectedDosha === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedDosha(tab.id as any)}
                      className={`ayurveda-chip ${isActive ? 'active dosha-active' : ''}`}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        borderBottom: isActive
                          ? '2px solid var(--gold-sacred)'
                          : '2px solid transparent',
                        color: isActive ? 'var(--gold-radiance)' : 'var(--text-dust)',
                        padding: '0.22rem 0.45rem',
                        borderRadius: 0,
                        fontSize: '0.78rem',
                        fontWeight: isActive ? 600 : 400,
                        cursor: 'pointer',
                        transition: 'color 0.15s ease, border-color 0.15s ease',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        outline: 'none',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target System */}
            <div className="ayurveda-filter-group ayurveda-system-group">
              <label
                htmlFor="target-system-select"
                className="ayurveda-filter-label"
              >
                {a.targetSystem}
              </label>
              <div className="ayurveda-system-select-wrap" style={{ position: 'relative' }}>
                <select
                  id="target-system-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="input-sacred"
                  style={{
                    width: '100%',
                    padding: '0.32rem 1.85rem 0.32rem 0.65rem',
                    fontSize: '0.8rem',
                    borderRadius: '6px',
                    background: 'var(--surface-input)',
                    border: '1px solid var(--border-subtle)',
                    color: selectedCategory === 'all' ? 'var(--text-vellum)' : 'var(--gold-radiance)',
                    cursor: 'pointer',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    textAlign: 'center',
                    textAlignLast: 'center',
                    outline: 'none',
                    fontFamily: 'inherit',
                  }}
                >
                  <option value="all" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.allTargetSystems}</option>
                  <option value="vitality" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.vitality}</option>
                  <option value="brain" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.brain}</option>
                  <option value="immunity" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.immunity}</option>
                  <option value="digestion" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.digestion}</option>
                  <option value="skin" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.skin}</option>
                  <option value="joints" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.joints}</option>
                  <option value="heart" style={{ background: 'var(--surface-select-option)', color: 'var(--text-vellum)' }}>{a.systems.heart}</option>
                </select>
                <span
                  style={{
                    position: 'absolute',
                    right: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    color: 'var(--gold-sacred)',
                    fontSize: '0.65rem',
                  }}
                >
                  ▼
                </span>
              </div>
            </div>

            {/* Count + Reset */}
            <div className="ayurveda-filter-meta">
              <span style={{ color: 'var(--text-dust)', fontSize: '0.76rem', whiteSpace: 'nowrap' }}>
                {a.showing} <strong style={{ color: 'var(--text-vellum)', fontWeight: 600 }}>{filteredPlants.length}</strong> {a.of}{' '}
                {AYURVEDIC_PLANTS.length} {a.medicinalPlants}
              </span>
              {(searchQuery || selectedDosha !== 'all' || selectedCategory !== 'all') && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--gold-sacred)',
                    cursor: 'pointer',
                    fontSize: '0.76rem',
                    textDecoration: 'underline',
                    padding: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {a.resetFilters}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── 4. PLANT CARDS GRID ───────────────────────────── */}
        {filteredPlants.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '3.5rem 2rem',
              color: 'var(--text-dust)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              background: 'var(--surface-glass)',
              backdropFilter: 'blur(14px)',
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '1rem', opacity: 0.6 }}>⌕</div>
            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-vellum)', marginBottom: '0.5rem', fontWeight: 600 }}>
              {a.noPlantsFound}
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              No herbs matched &ldquo;{searchQuery}&rdquo; with the current filters.
            </p>
            <button
              onClick={resetFilters}
              style={{
                padding: '0.55rem 1.25rem',
                background: 'rgba(15, 118, 110, 0.12)',
                border: '1px solid rgba(15, 118, 110, 0.35)',
                color: '#0F766E',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            >
              {a.showAll}
            </button>
          </div>
        ) : (
          <div className="ayurveda-plant-grid ag-ayu-cards-grid">
            {filteredPlants.map((plant, index) => {
              const accentColor = HOMEPAGE_ACCENTS[index % HOMEPAGE_ACCENTS.length];
              const darkBorder = getAyurvedaDarkBorder(plant);
              const shortCategory = plant.category.split('(')[0].trim();
              const shortSanskrit = plant.sanskritName.split('(')[0].trim();
              return (
                <div
                  key={plant.id}
                  onClick={() => openPlantModal(plant)}
                  className="temple-card temple-card-interactive ayurveda-plant-card ag-ayu-card"
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    borderRight: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                    borderLeft: `4px solid ${accentColor}`,
                    '--ayu-left-accent-dark': darkBorder.accent,
                    '--ayu-left-accent-hover-dark': darkBorder.hover,
                  } as React.CSSProperties}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        marginBottom: '0.55rem',
                        flexWrap: 'wrap',
                        gap: '0.4rem',
                      }}
                    >
                      <span
                        className="ag-ayu-category-badge"
                        style={{
                          color: 'var(--gold-sacred)',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          background: 'rgba(198, 164, 92, 0.08)',
                          padding: '0.2rem 0.62rem',
                          borderRadius: '9999px',
                          border: '1px solid rgba(198, 164, 92, 0.25)',
                          maxWidth: '68%',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                        title={plant.category}
                      >
                        {shortCategory}
                      </span>
                      <span
                        style={{
                          fontSize: '0.82rem',
                          color: 'var(--gold-sacred)',
                          fontStyle: 'italic',
                          fontWeight: 500,
                        }}
                      >
                        {shortSanskrit}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.45rem',
                        margin: '0.55rem 0 0.55rem',
                        color: 'var(--text-vellum)',
                        fontWeight: 700,
                        lineHeight: 1.25,
                      }}
                    >
                      {plant.name}
                    </h3>

                    <p className="ag-ayu-card-desc">
                      {plant.doshaMatrix.summary}. {plant.benefits[0]}.
                    </p>
                  </div>

                  <div style={{ marginTop: '1.5rem' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPlantModal(plant);
                      }}
                      className="btn-outline-sacred card-action-link"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        padding: '0.55rem 1.15rem',
                        fontSize: '0.85rem',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--gold-radiance)',
                        background: 'rgba(229, 188, 100, 0.16)',
                      }}
                    >
                      <span>{a.exploreRemedy}</span>
                      <span className="action-arrow">→</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── 5. EDUCATIONAL PRIMER ─────────────────────────── */}
        <section
          style={{
            marginTop: '3.5rem',
            padding: '2.25rem 1.75rem',
            background: 'var(--surface-glass)',
            backdropFilter: 'blur(14px) saturate(135%)',
            WebkitBackdropFilter: 'blur(14px) saturate(135%)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '14px',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div
              style={{
                fontSize: '0.65rem',
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                color: 'var(--gold-sacred)',
                fontWeight: 600,
                marginBottom: '0.5rem',
              }}
            >
              द्रव्यगुण रहस्य · The Classical Science of Ayurvedic Herbs
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(1.3rem, 2.5vw, 1.7rem)',
                color: 'var(--gold-radiance)',
                fontWeight: 600,
                marginBottom: '0.5rem',
              }}
            >
              {a.primerTitle}
            </h2>
            <p
              style={{
                color: 'var(--text-dust)',
                maxWidth: '680px',
                margin: '0 auto',
                fontSize: '0.9rem',
                lineHeight: 1.6,
                fontWeight: 400,
              }}
            >
              {a.primerSubtitle}
            </p>
          </div>

          <div className="ayurveda-pillars-grid">
            {[
              {
                label: 'Rasa',
                subtitle: 'Taste on Tongue',
                body: 'The 6 tastes (Sweet, Sour, Salty, Pungent, Bitter, Astringent) signal the nervous system immediately upon contact, triggering specific enzymatic cascades.',
              },
              {
                label: 'Virya',
                subtitle: 'Thermal Potency',
                body: 'Whether an herb is Ushna (heating) or Sheeta (cooling) determines whether it kindles digestive fire or calms inflammatory burning within the channels.',
              },
              {
                label: 'Vipaka',
                subtitle: 'Post-Digestive Effect',
                body: 'The transformation the herb undergoes after absorption — determining its long-term tissue-building (Madhura) or tissue-clearing (Katu) impact.',
              },
              {
                label: 'Anupana',
                subtitle: 'Sacred Carrier',
                body: 'Milk, ghee, warm water, and raw honey act as Yogavahi vehicles that transport active botanicals across tissue barriers directly into target organs.',
              },
            ].map((pillar) => (
              <div
                key={pillar.label}
                style={{
                  background: 'var(--surface-inset)',
                  padding: '1.1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-soft)',
                }}
              >
                <div
                  style={{
                    fontSize: '0.65rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    color: 'var(--gold-sacred)',
                    fontWeight: 600,
                    marginBottom: '0.2rem',
                  }}
                >
                  {pillar.subtitle}
                </div>
                <h4
                  style={{
                    fontFamily: 'var(--font-serif)',
                    color: 'var(--gold-radiance)',
                    marginBottom: '0.5rem',
                    fontSize: '1rem',
                    fontWeight: 600,
                  }}
                >
                  {pillar.label}
                </h4>
                <p style={{ color: 'var(--text-dust)', fontSize: '0.84rem', lineHeight: 1.55, margin: 0, fontWeight: 400 }}>
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── 6. TWO-COLUMN SPLIT DETAIL MODAL ─────────────────────── */}
      {activeModalPlant && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeModalPlant.name} Classical Preparation and Benefits`}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--surface-overlay)',
            backdropFilter: 'blur(8px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.15rem',
          }}
          onClick={() => setActiveModalPlant(null)}
        >
          <div
            className="ayurveda-modal ag-ayu-modal-shell"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setActiveModalPlant(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'var(--surface-pill)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-vellum)',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                cursor: 'pointer',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Close modal"
            >
              ✕
            </button>

            {/* Full-Width Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                marginBottom: '1.2rem',
                paddingBottom: '0.9rem',
                paddingRight: '2.5rem',
                borderBottom: '1px solid rgba(198, 164, 92, 0.18)',
              }}
            >
              <div
                style={{
                  fontSize: '1.9rem',
                  background: 'rgba(198, 164, 92, 0.08)',
                  padding: '0.55rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(198, 164, 92, 0.25)',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                {activeModalPlant.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', color: '#0F766E', fontWeight: 600, marginBottom: '0.18rem' }}>
                  {activeModalPlant.sanskritName} · <em>{activeModalPlant.botanicalName}</em>
                </div>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(1.2rem, 2.6vw, 1.55rem)',
                    color: 'var(--gold-radiance)',
                    margin: 0,
                    fontWeight: 600,
                  }}
                >
                  {activeModalPlant.name}
                </h2>
              </div>
            </div>

            {/* Two-Column Equal-Height Split Content */}
            <div className="ag-ayu-modal-split">
              {/* LEFT COLUMN: 1. Shastra Verse, 2. Combined Classical Preparation, 3. Precautions (Stretches) */}
              <div className="ag-ayu-modal-col">
                {/* 1. Shastra Verse Card */}
                {activeModalPlant.classicalCitation.verse && activeModalPlant.classicalCitation.source && (
                  <div
                    style={{
                      background: 'var(--surface-inset)',
                      padding: '0.95rem 1.05rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.66rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        color: 'var(--gold-sacred)',
                        fontWeight: 600,
                        marginBottom: '0.45rem',
                      }}
                    >
                      Shastra Verse · {activeModalPlant.classicalCitation.source}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '0.96rem',
                        color: 'var(--gold-radiance)',
                        lineHeight: 1.55,
                        marginBottom: '0.45rem',
                        fontWeight: 500,
                      }}
                    >
                      &ldquo;{activeModalPlant.classicalCitation.verse}&rdquo;
                    </div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-dust)', lineHeight: 1.5 }}>
                      {activeModalPlant.classicalCitation.translation}
                    </div>
                  </div>
                )}

                {/* 2. Combined Classical Preparation & Dosage Card */}
                <div
                  style={{
                    background: 'rgba(15, 118, 110, 0.06)',
                    border: '1px solid rgba(15, 118, 110, 0.25)',
                    borderRadius: '10px',
                    padding: '0.95rem 1.05rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.66rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: 'var(--accent-teal-text)',
                      fontWeight: 700,
                      marginBottom: '0.35rem',
                    }}
                  >
                    Classical Preparation &amp; Dose
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.02rem',
                      color: 'var(--gold-radiance)',
                      margin: '0 0 0.6rem',
                      fontWeight: 600,
                    }}
                  >
                    {activeModalPlant.preparationRecipe.title}
                  </h3>
                  <ol
                    style={{
                      margin: '0 0 0.65rem 1.2rem',
                      padding: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      fontSize: '0.85rem',
                      color: 'var(--text-vellum)',
                      lineHeight: 1.5,
                    }}
                  >
                    {activeModalPlant.preparationRecipe.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--accent-teal-text)',
                      paddingTop: '0.5rem',
                      borderTop: '1px solid rgba(15, 118, 110, 0.18)',
                    }}
                  >
                    {activeModalPlant.preparationRecipe.note}
                  </div>
                </div>

                {/* 3. Precautions & Contraindications (Stretches to match right column bottom) */}
                <div
                  className="ag-ayu-modal-stretch"
                  style={{
                    background: 'rgba(220, 38, 38, 0.08)',
                    border: '1px solid rgba(220, 38, 38, 0.25)',
                    padding: '0.95rem 1.05rem',
                    borderRadius: '10px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.68rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      color: 'var(--accent-red-title)',
                      fontWeight: 700,
                      marginBottom: '0.4rem',
                    }}
                  >
                    Precautions &amp; Contraindications
                  </div>
                  <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--accent-red-text)', lineHeight: 1.55 }}>
                    {activeModalPlant.preparationRecipe.precautions}
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN: 1. Tri-Dosha Action, 2. Health Benefits (Open), 3. Timing & Application (Closed), 4. Rasa/Virya/Vipaka (Stretches) */}
              <div className="ag-ayu-modal-col">
                {/* 1. Tri-Dosha Action */}
                <div
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--surface-inset)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.68rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.09em',
                      color: 'var(--gold-sacred)',
                      fontWeight: 700,
                      marginBottom: '0.35rem',
                    }}
                  >
                    Tri-Dosha Action
                  </div>
                  <p style={{ margin: '0 0 0.6rem', fontSize: '0.82rem', color: 'var(--text-dust)', lineHeight: 1.45 }}>
                    {activeModalPlant.doshaMatrix.summary}
                  </p>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {(
                      [
                        { name: 'Vata', status: activeModalPlant.doshaMatrix.vata },
                        { name: 'Pitta', status: activeModalPlant.doshaMatrix.pitta },
                        { name: 'Kapha', status: activeModalPlant.doshaMatrix.kapha },
                      ] as const
                    ).map((d) => {
                      const badgeStyle =
                        d.status === 'reduces'
                          ? {
                              background: 'rgba(15, 118, 110, 0.14)',
                              border: '1px solid rgba(15, 118, 110, 0.34)',
                              color: 'var(--accent-teal-text)',
                              label: '↓ Pacifies',
                            }
                          : d.status === 'increases'
                          ? {
                              background: 'rgba(220, 38, 38, 0.12)',
                              border: '1px solid rgba(220, 38, 38, 0.32)',
                              color: 'var(--accent-red-title)',
                              label: '↑ Increases',
                            }
                          : {
                              background: 'rgba(229, 188, 100, 0.18)',
                              border: '1px solid var(--border-subtle)',
                              color: 'var(--gold-radiance)',
                              label: '= Neutral',
                            };
                      return (
                        <span
                          key={d.name}
                          className="ag-ayu-dosha-badge"
                          data-status={d.status}
                          style={{
                            fontSize: '0.73rem',
                            padding: '0.22rem 0.6rem',
                            borderRadius: '999px',
                            background: badgeStyle.background,
                            border: badgeStyle.border,
                            color: badgeStyle.color,
                            fontWeight: 500,
                          }}
                        >
                          {d.name}: {badgeStyle.label}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Health Benefits Dropdown (Open by default) */}
                <div
                  style={{
                    background: 'var(--surface-inset)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={benefitsOpen}
                    onClick={() => setBenefitsOpen((prev) => !prev)}
                    className="ag-ayu-dropdown-btn"
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.09em',
                        color: 'var(--gold-sacred)',
                        fontWeight: 700,
                      }}
                    >
                      Health Benefits
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--gold-radiance)',
                        transform: benefitsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        display: 'inline-block',
                      }}
                    >
                      ▾
                    </span>
                  </button>

                  {benefitsOpen && (
                    <ul
                      style={{
                        listStyle: 'none',
                        padding: '0.1rem 0.95rem 0.85rem',
                        margin: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.42rem',
                      }}
                    >
                      {activeModalPlant.benefits.map((b, idx) => (
                        <li
                          key={idx}
                          style={{
                            fontSize: '0.84rem',
                            color: 'var(--text-vellum)',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.5rem',
                            lineHeight: 1.48,
                          }}
                        >
                          <span style={{ color: 'var(--accent-teal-text)', flexShrink: 0, fontSize: '0.78rem', marginTop: '0.12em' }}>✓</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* 3. Timing & Application Dropdown (Closed by default) */}
                <div
                  style={{
                    background: 'var(--surface-inset)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={timingOpen}
                    onClick={() => setTimingOpen((prev) => !prev)}
                    className="ag-ayu-dropdown-btn"
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.09em',
                        color: 'var(--gold-sacred)',
                        fontWeight: 700,
                      }}
                    >
                      Timing &amp; Application
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        fontSize: '0.82rem',
                        color: 'var(--gold-radiance)',
                        transform: timingOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        display: 'inline-block',
                      }}
                    >
                      ▾
                    </span>
                  </button>

                  {timingOpen && (
                    <div
                      style={{
                        padding: '0.1rem 0.95rem 0.85rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.38rem',
                        fontSize: '0.83rem',
                        color: 'var(--text-vellum)',
                        lineHeight: 1.5,
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--gold-radiance)', fontWeight: 600 }}>When:</strong>{' '}
                        {activeModalPlant.whereAndWhen.whenToUse}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--gold-radiance)', fontWeight: 600 }}>Season:</strong>{' '}
                        {activeModalPlant.whereAndWhen.seasonalRitucharya}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--gold-radiance)', fontWeight: 600 }}>Body Areas:</strong>{' '}
                        {activeModalPlant.whereAndWhen.whereToUse}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.32rem', marginTop: '0.3rem' }}>
                        {activeModalPlant.whereAndWhen.symptomsAddressed.map((symptom) => (
                          <span
                            key={symptom}
                            style={{
                              fontSize: '0.71rem',
                              padding: '0.16rem 0.5rem',
                              borderRadius: '999px',
                              background: 'rgba(15, 118, 110, 0.12)',
                              border: '1px solid rgba(15, 118, 110, 0.3)',
                              color: 'var(--accent-teal-text)',
                            }}
                          >
                            {symptom}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Rasa, Virya & Vipaka Card (Stretches to match left column bottom) */}
                <div
                  className="ag-ayu-modal-stretch"
                  style={{
                    background: 'var(--surface-inset)',
                    padding: '0.95rem 1.05rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(15, 118, 110, 0.25)',
                    gap: '0.65rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.68rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.09em',
                      color: 'var(--accent-teal-text)',
                      fontWeight: 700,
                    }}
                  >
                    Rasa, Virya &amp; Vipaka (Classical Properties)
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                      gap: '0.75rem',
                      fontSize: '0.82rem',
                      lineHeight: 1.45,
                    }}
                  >
                    <div>
                      <div style={{ color: 'var(--gold-sacred)', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.2rem', fontWeight: 600 }}>
                        Rasa (Taste)
                      </div>
                      <div style={{ color: 'var(--text-vellum)' }}>{activeModalPlant.rasaGuna.rasa}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--gold-sacred)', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.2rem', fontWeight: 600 }}>
                        Virya (Thermal Potency)
                      </div>
                      <div style={{ color: 'var(--text-vellum)' }}>{activeModalPlant.rasaGuna.virya}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--gold-sacred)', fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.2rem', fontWeight: 600 }}>
                        Vipaka (Post-Digestive)
                      </div>
                      <div style={{ color: 'var(--text-vellum)' }}>{activeModalPlant.rasaGuna.vipaka}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer: Verification Sources + Done */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginTop: '1.2rem',
                paddingTop: '0.9rem',
                borderTop: '1px solid var(--border-soft)',
              }}
            >
              <div style={{ fontSize: '0.73rem', color: 'var(--text-dust)', lineHeight: 1.4 }}>
                <strong style={{ color: 'var(--text-vellum)', fontWeight: 600 }}>Sources:</strong>{' '}
                {activeModalPlant.sources.join(' · ')}
              </div>
              <button
                type="button"
                onClick={() => setActiveModalPlant(null)}
                style={{
                  padding: '0.55rem 1.45rem',
                  background: 'linear-gradient(135deg, #E5BC64 0%, #C8963E 100%)',
                  border: '1px solid rgba(184, 144, 72, 0.45)',
                  color: '#2B1D0E',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  fontFamily: 'inherit',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(200, 150, 62, 0.25)',
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
