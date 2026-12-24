'use client';

import React, { useState } from 'react';
import { FeedbackStatus } from '@ai-gurukul/types';
import {
  AdminEmptyState,
  AdminStatCard,
  DailyTrendChart,
  HorizontalBarList,
  formatDuration,
  formatTimestamp,
} from './AdminCharts';

export function AyurvedaSection({ data }: { data: any }) {
  if (!data) return <AdminEmptyState message="Loading Ayurveda & Graph analytics..." />;
  const summary = data.summary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Dosha Profiles" value={summary.totalAyurvedaProfiles ?? 0} />
        <AdminStatCard label="Ayurveda Events" value={summary.ayurvedaInteractions ?? 0} />
        <AdminStatCard label="Graph Nodes" value={summary.totalGraphNodes ?? 0} />
        <AdminStatCard label="Graph Edges" value={summary.totalGraphEdges ?? 0} />
        <AdminStatCard label="Graph Events" value={summary.graphInteractions ?? 0} />
      </div>

      <DailyTrendChart
        title="Ayurveda & Knowledge Graph Daily Activity"
        data={data.dailyTrend || []}
        series={[
          { key: 'ayurveda', label: 'Ayurveda', color: '#3A9B8C' },
          { key: 'graph', label: 'Knowledge Graph', color: 'var(--gold-sacred)' },
        ]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <HorizontalBarList
          title="Prakriti / Dosha Distribution"
          items={(data.doshaDistribution || []).map((d: any) => ({
            label: d.dosha,
            value: d.count,
          }))}
        />
        <HorizontalBarList
          title="Most Viewed Ayurveda Topics"
          items={(data.topAyurvedaItems || []).map((h: any) => ({
            label: h.name,
            value: h.views,
          }))}
        />
      </div>
    </div>
  );
}

export function QuizzesSection({ data }: { data: any }) {
  if (!data) return <AdminEmptyState message="Loading quiz analytics..." />;
  const summary = data.summary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Total Quizzes" value={summary.totalQuizzes ?? 0} />
        <AdminStatCard label="Total Attempts" value={summary.totalAttempts ?? 0} />
        <AdminStatCard label="Average Score" value={`${summary.avgScorePercentage ?? 0}%`} />
        <AdminStatCard label="Pass Rate" value={`${summary.passRatePercentage ?? 0}%`} accent="#6EC28E" />
        <AdminStatCard label="Avg Time" value={formatDuration(summary.avgTimeSeconds)} />
      </div>

      <DailyTrendChart
        title="Daily Quiz Completions"
        data={data.dailyTrend || []}
        series={[{ key: 'attempts', label: 'Attempts', color: 'var(--gold-sacred)' }]}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <HorizontalBarList
          title="Attempts by Domain"
          items={(data.byDomain || []).map((d: any) => ({
            label: d.domain,
            value: d.attempts,
            hint: `avg ${d.avgScore}%`,
          }))}
        />
        <HorizontalBarList
          title="Common Weak Areas"
          items={(data.weakAreas || []).map((w: any) => ({
            label: w.topic,
            value: w.occurrences,
          }))}
          emptyText="No weak areas flagged across quiz attempts yet."
        />
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Recent Quiz Attempts
        </h3>
        {(data.recentAttempts || []).length === 0 ? (
          <AdminEmptyState message="No quiz attempts submitted yet." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>Learner</th>
                  <th style={{ padding: '0.5rem' }}>Quiz</th>
                  <th style={{ padding: '0.5rem' }}>Domain</th>
                  <th style={{ padding: '0.5rem' }}>Score</th>
                  <th style={{ padding: '0.5rem' }}>Result</th>
                  <th style={{ padding: '0.5rem' }}>Completed</th>
                </tr>
              </thead>
              <tbody>
                {data.recentAttempts.map((a: any) => (
                  <tr key={a.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>{a.userName || a.userEmail || 'Seeker'}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{a.quizTitle}</td>
                    <td style={{ padding: '0.5rem', textTransform: 'capitalize', color: 'var(--gold-radiance)' }}>{a.domain}</td>
                    <td style={{ padding: '0.5rem', fontVariantNumeric: 'tabular-nums' }}>{a.percentage}% ({a.score}/{a.totalQuestions})</td>
                    <td style={{ padding: '0.5rem', color: a.passed ? '#6EC28E' : '#F87171' }}>{a.passed ? 'Passed' : 'Needs Review'}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{formatTimestamp(a.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function GamificationSection({ data }: { data: any }) {
  if (!data) return <AdminEmptyState message="Loading gamification analytics..." />;
  const summary = data.summary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Gamification Profiles" value={summary.totalProfiles ?? 0} />
        <AdminStatCard label="Total XP Earned" value={summary.totalXp ?? 0} sublabel={`Avg ${summary.avgXp ?? 0} XP`} />
        <AdminStatCard label="Quests Completed" value={summary.totalQuestsCompleted ?? 0} />
        <AdminStatCard label="Puzzles Solved" value={summary.totalPuzzlesSolved ?? 0} />
        <AdminStatCard label="Longest Streak" value={`${summary.maxStreakDays ?? 0}d`} sublabel={`Avg ${summary.avgStreakDays ?? 0}d`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <HorizontalBarList
          title="Gurukul Level Distribution"
          items={(data.levelDistribution || []).map((l: any) => ({
            label: l.level,
            value: l.count,
          }))}
        />
        <HorizontalBarList
          title="Top Earned Badges"
          items={(data.badgeDistribution || []).map((b: any) => ({
            label: b.badge,
            value: b.count,
          }))}
          emptyText="No badges unlocked yet."
        />
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Top Learners Leaderboard
        </h3>
        {(data.leaderboard || []).length === 0 ? (
          <AdminEmptyState message="No gamification profiles recorded yet." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>#</th>
                  <th style={{ padding: '0.5rem' }}>Learner</th>
                  <th style={{ padding: '0.5rem' }}>Level</th>
                  <th style={{ padding: '0.5rem' }}>XP</th>
                  <th style={{ padding: '0.5rem' }}>Streak</th>
                  <th style={{ padding: '0.5rem' }}>Quests / Puzzles</th>
                </tr>
              </thead>
              <tbody>
                {data.leaderboard.map((row: any) => (
                  <tr key={row.userId || row.rank} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--gold-radiance)', fontWeight: 700 }}>{row.rank}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>{row.userName}</td>
                    <td style={{ padding: '0.5rem', textTransform: 'capitalize', color: 'var(--text-dust)' }}>{row.level}</td>
                    <td style={{ padding: '0.5rem', fontVariantNumeric: 'tabular-nums' }}>{row.xp}</td>
                    <td style={{ padding: '0.5rem' }}>{row.streakDays}d</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{row.questsCompleted} / {row.puzzlesSolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function FeedbackSection({
  data,
  statusFilter,
  categoryFilter,
  search,
  onStatusFilterChange,
  onCategoryFilterChange,
  onSearchChange,
  onUpdateFeedback,
}: {
  data: any;
  statusFilter: string;
  categoryFilter: string;
  search: string;
  onStatusFilterChange: (v: string) => void;
  onCategoryFilterChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  onUpdateFeedback: (id: string, status: FeedbackStatus, adminNotes?: string) => void;
}) {
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const summary = data?.summary || {};
  const counts = summary.countsByStatus || {};
  const items = data?.items || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.85rem' }}>
        <AdminStatCard label="Open" value={counts.open ?? 0} accent="#C6A45C" />
        <AdminStatCard label="In Review" value={counts.in_review ?? 0} />
        <AdminStatCard label="Resolved" value={counts.resolved ?? 0} accent="#6EC28E" />
        <AdminStatCard label="Avg Rating" value={summary.avgRating ? `${summary.avgRating}/5` : '—'} sublabel={`${summary.ratedCount ?? 0} rated`} />
      </div>

      <div className="temple-card" style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <input
          type="search"
          className="input-sacred"
          placeholder="Search subject, message, user..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ flex: '1 1 200px' }}
        />
        <select
          className="input-sacred"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          style={{ width: '150px' }}
        >
          <option value="all">All Status</option>
          <option value="open">Open</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select
          className="input-sacred"
          value={categoryFilter}
          onChange={(e) => onCategoryFilterChange(e.target.value)}
          style={{ width: '155px' }}
        >
          <option value="all">All Categories</option>
          <option value="general">General</option>
          <option value="bug">Bug</option>
          <option value="feature">Feature</option>
          <option value="content">Content</option>
          <option value="accuracy">Accuracy</option>
          <option value="ux">UX</option>
        </select>
      </div>

      {items.length === 0 ? (
        <div className="temple-card" style={{ padding: '1.25rem' }}>
          <AdminEmptyState message="No feedback submissions match the selected filters." />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {items.map((fb: any) => {
            const draft = notesDraft[fb.id] ?? fb.adminNotes ?? '';
            return (
              <div key={fb.id} className="temple-card" style={{ padding: '1.15rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <div>
                    <strong style={{ color: 'var(--gold-radiance)', fontSize: '0.98rem' }}>{fb.subject}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-dust)', marginTop: '0.15rem' }}>
                      {fb.userName} ({fb.userEmail}) • {fb.category} • {fb.pagePath || '/'} {fb.rating ? `• Rating ${fb.rating}/5` : ''}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dust)' }}>{formatTimestamp(fb.createdAt)}</span>
                </div>
                <p style={{ color: 'var(--text-vellum)', fontSize: '0.88rem', lineHeight: 1.5, margin: '0.5rem 0 0.85rem' }}>
                  {fb.message}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="input-sacred"
                    placeholder="Admin resolution notes..."
                    value={draft}
                    onChange={(e) => setNotesDraft((prev) => ({ ...prev, [fb.id]: e.target.value }))}
                    style={{ flex: '1 1 240px', padding: '0.4rem 0.7rem', fontSize: '0.82rem' }}
                  />
                  <select
                    className="input-sacred"
                    value={fb.status}
                    onChange={(e) => onUpdateFeedback(fb.id, e.target.value as FeedbackStatus, draft)}
                    style={{ width: '140px', padding: '0.4rem 0.6rem', fontSize: '0.82rem' }}
                  >
                    <option value="open">Open</option>
                    <option value="in_review">In Review</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                  <button
                    type="button"
                    className="btn-outline-sacred"
                    onClick={() => onUpdateFeedback(fb.id, fb.status, draft)}
                    style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem' }}
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminLogsSection({
  data,
  actionFilter,
  onActionFilterChange,
}: {
  data: any;
  actionFilter: string;
  onActionFilterChange: (v: string) => void;
}) {
  const items = data?.items || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="temple-card" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <label htmlFor="admin-log-filter" style={{ fontSize: '0.84rem', color: 'var(--text-dust)' }}>
          Filter Action:
        </label>
        <select
          id="admin-log-filter"
          className="input-sacred"
          value={actionFilter}
          onChange={(e) => onActionFilterChange(e.target.value)}
          style={{ width: '210px' }}
        >
          <option value="all">All Admin Actions</option>
          <option value="admin_login">Admin Login</option>
          <option value="admin_added">Admin Added</option>
          <option value="admin_removed">Admin Removed</option>
          <option value="role_updated">Role Updated</option>
          <option value="user_status_updated">User Status Updated</option>
          <option value="feedback_updated">Feedback Updated</option>
        </select>
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Admin Audit Logs ({data?.total ?? 0})
        </h3>
        {items.length === 0 ? (
          <AdminEmptyState message="No admin audit entries recorded yet." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>Admin</th>
                  <th style={{ padding: '0.5rem' }}>Action</th>
                  <th style={{ padding: '0.5rem' }}>Target</th>
                  <th style={{ padding: '0.5rem' }}>Details</th>
                  <th style={{ padding: '0.5rem' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {items.map((log: any) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>{log.adminEmail}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--gold-radiance)' }}>{log.action}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{log.targetEmail || log.targetId || log.targetType}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{JSON.stringify(log.details || {})}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>{formatTimestamp(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function SettingsSection({
  data,
  currentUserEmail,
  onAddAdmin,
  onRemoveAdmin,
}: {
  data: any;
  currentUserEmail: string;
  onAddAdmin: (email: string, fullName?: string) => Promise<void>;
  onRemoveAdmin: (adminRecordId: string) => Promise<void>;
}) {
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  if (!data) return <AdminEmptyState message="Loading system settings..." />;
  const db = data.database || {};
  const sec = data.security || {};
  const providers = data.providers || {};
  const authorizedAdmins = sec.authorizedAdmins || [];

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setAddingAdmin(true);
    await onAddAdmin(newAdminEmail.trim().toLowerCase(), newAdminName.trim() || undefined);
    setAddingAdmin(false);
    setNewAdminEmail('');
    setNewAdminName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div
        className="temple-card"
        style={{
          padding: '1.15rem',
          borderColor: 'rgba(198, 164, 92, 0.35)',
          background: 'rgba(198, 164, 92, 0.06)',
        }}
      >
        <strong style={{ color: '#A87928', fontSize: '0.92rem' }}>Security & Prototype Notice</strong>
        <p style={{ margin: '0.45rem 0 0', fontSize: '0.86rem', color: 'var(--text-vellum)', lineHeight: 1.55 }}>
          {sec.authNotice}
        </p>
      </div>

      {/* Database-backed Authorized Admins (admin_users collection) */}
      <div className="temple-card" style={{ padding: '1.2rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Authorized Admin Users Table ({authorizedAdmins.length})
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-dust)', marginTop: '-0.25rem', marginBottom: '0.9rem' }}>
          Stored in MongoDB collection <code>admin_users</code>. Only accounts in this table can access <code>/admin</code>.
        </p>

        <form
          onSubmit={handleAddSubmit}
          style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem', alignItems: 'center' }}
        >
          <input
            type="text"
            className="input-sacred"
            placeholder="Admin Full Name (optional)"
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            style={{ flex: '1 1 180px', padding: '0.45rem 0.7rem', fontSize: '0.84rem' }}
          />
          <input
            type="email"
            required
            className="input-sacred"
            placeholder="newadmin@example.com"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            style={{ flex: '1 1 220px', padding: '0.45rem 0.7rem', fontSize: '0.84rem' }}
          />
          <button
            type="submit"
            className="btn-sacred"
            disabled={addingAdmin}
            style={{ padding: '0.48rem 1rem', fontSize: '0.84rem' }}
          >
            {addingAdmin ? 'Adding...' : '+ Add Admin'}
          </button>
        </form>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                <th style={{ padding: '0.5rem' }}>Admin Email</th>
                <th style={{ padding: '0.5rem' }}>Name</th>
                <th style={{ padding: '0.5rem' }}>Added By</th>
                <th style={{ padding: '0.5rem' }}>Added</th>
                <th style={{ padding: '0.5rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {authorizedAdmins.map((adm: any) => {
                const isSelf = adm.email?.toLowerCase() === currentUserEmail.toLowerCase();
                const isLast = authorizedAdmins.length <= 1;
                return (
                  <tr key={adm.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-vellum)', fontWeight: 500 }}>
                      {adm.email} {isSelf ? '(You)' : ''}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)' }}>{adm.fullName || '—'}</td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)' }}>{adm.addedBy || 'system'}</td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>
                      {formatTimestamp(adm.createdAt)}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem' }}>
                      <button
                        type="button"
                        className="btn-outline-sacred"
                        disabled={isSelf || isLast}
                        onClick={() => void onRemoveAdmin(adm.id)}
                        style={{
                          padding: '0.25rem 0.65rem',
                          fontSize: '0.75rem',
                          opacity: isSelf || isLast ? 0.45 : 1,
                          cursor: isSelf || isLast ? 'not-allowed' : 'pointer',
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <div className="temple-card" style={{ padding: '1.2rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
            MongoDB Atlas Status
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-dust)' }}>
            Connection: <strong style={{ color: db.connected ? '#6EC28E' : '#F87171' }}>{db.connected ? 'Connected' : 'Disconnected'}</strong>
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-dust)' }}>
            Database: <code>{db.databaseName}</code>
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.5rem' }}>
            {(db.collections || []).map((col: string) => (
              <span
                key={col}
                style={{
                  fontSize: '0.75rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '6px',
                  background: 'rgba(198, 164, 92,0.1)',
                  border: '1px solid rgba(198, 164, 92,0.25)',
                  color: 'var(--gold-radiance)',
                }}
              >
                {col}
              </span>
            ))}
          </div>
        </div>

        <div className="temple-card" style={{ padding: '1.2rem' }}>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
            Runtime Providers & Rate Limits
          </h3>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-dust)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <div>Environment: <strong style={{ color: 'var(--text-vellum)' }}>{providers.environment}</strong></div>
            <div>AI Provider: <strong style={{ color: 'var(--text-vellum)' }}>{providers.aiProvider}</strong></div>
            <div>Embeddings: <strong style={{ color: 'var(--text-vellum)' }}>{providers.embeddingProvider}</strong></div>
            <div>Vector Store: <strong style={{ color: 'var(--text-vellum)' }}>{providers.vectorStoreProvider}</strong></div>
            <div>Storage: <strong style={{ color: 'var(--text-vellum)' }}>{providers.storageProvider}</strong></div>
            <div style={{ marginTop: '0.35rem' }}>
              Rate limits: {sec.rateLimiting?.authRequestsPerMin ?? 15} auth req/min • {sec.rateLimiting?.globalRequestsPerMin ?? 120} global req/min
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
