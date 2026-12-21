'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FeedbackStatus, UserAccountStatus, UserRole } from '@ai-gurukul/types';
import { useAuth } from '../../hooks/useAuth';
import { apiClient } from '../../lib/api';
import {
  ActivitiesSection,
  MentorsSection,
  OverviewSection,
  ScripturesSection,
  TranslationsSection,
  UsersSection,
} from '../../components/admin/AdminSectionsA';
import {
  AdminLogsSection,
  AyurvedaSection,
  FeedbackSection,
  GamificationSection,
  QuizzesSection,
  SettingsSection,
} from '../../components/admin/AdminSectionsB';

type AdminNavKey =
  | 'overview'
  | 'users'
  | 'activities'
  | 'scriptures'
  | 'mentors'
  | 'translations'
  | 'ayurveda'
  | 'quizzes'
  | 'gamification'
  | 'feedback'
  | 'logs'
  | 'settings';

const SIDEBAR_ITEMS: Array<{ key: AdminNavKey; label: string; icon: string }> = [
  { key: 'overview', label: 'Dashboard', icon: '📊' },
  { key: 'users', label: 'User Management', icon: '👥' },
  { key: 'activities', label: 'User Activity', icon: '⚡' },
  { key: 'scriptures', label: 'Scripture Analytics', icon: '📜' },
  { key: 'mentors', label: 'AI Mentor Analytics', icon: '🧘' },
  { key: 'translations', label: 'Translation Analytics', icon: '🔤' },
  { key: 'ayurveda', label: 'Ayurveda Analytics', icon: '🌿' },
  { key: 'quizzes', label: 'Quiz Analytics', icon: '📝' },
  { key: 'gamification', label: 'Gamification', icon: '🏆' },
  { key: 'feedback', label: 'Feedback & Reports', icon: '💬' },
  { key: 'logs', label: 'Admin Logs', icon: '🛡️' },
  { key: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminNavKey>('overview');
  const [days, setDays] = useState<number>(14);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Server authorization verification state
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [tabLoading, setTabLoading] = useState<boolean>(false);
  const [tabError, setTabError] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Data per tab
  const [overviewData, setOverviewData] = useState<any>(null);
  const [usersData, setUsersData] = useState<any>(null);
  const [activitiesData, setActivitiesData] = useState<any>(null);
  const [scripturesData, setScripturesData] = useState<any>(null);
  const [mentorsData, setMentorsData] = useState<any>(null);
  const [translationsData, setTranslationsData] = useState<any>(null);
  const [ayurvedaData, setAyurvedaData] = useState<any>(null);
  const [quizzesData, setQuizzesData] = useState<any>(null);
  const [gamificationData, setGamificationData] = useState<any>(null);
  const [feedbackData, setFeedbackData] = useState<any>(null);
  const [logsData, setLogsData] = useState<any>(null);
  const [settingsData, setSettingsData] = useState<any>(null);

  // Filters & pagination
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [userPage, setUserPage] = useState(1);

  const [activitySearch, setActivitySearch] = useState('');
  const [activityFeature, setActivityFeature] = useState('all');
  const [activityPage, setActivityPage] = useState(1);

  const [feedbackStatus, setFeedbackStatus] = useState('all');
  const [feedbackCategory, setFeedbackCategory] = useState('all');
  const [feedbackSearch, setFeedbackSearch] = useState('');

  const [logActionFilter, setLogActionFilter] = useState('all');
  const [mentorSearch, setMentorSearch] = useState('');

  const fetchTab = useCallback(
    async (tab: AdminNavKey) => {
      setTabLoading(true);
      setTabError(null);

      let res: any;
      switch (tab) {
        case 'overview':
          res = await apiClient(`/admin/overview?days=${days}`);
          if (res.success) setOverviewData(res.data);
          break;
        case 'users': {
          const qs = new URLSearchParams({
            page: String(userPage),
            limit: '15',
            ...(userSearch ? { q: userSearch } : {}),
            ...(userRoleFilter !== 'all' ? { role: userRoleFilter } : {}),
            ...(userStatusFilter !== 'all' ? { status: userStatusFilter } : {}),
          });
          res = await apiClient(`/admin/users?${qs.toString()}`);
          if (res.success) setUsersData(res.data);
          break;
        }
        case 'activities': {
          const qs = new URLSearchParams({
            page: String(activityPage),
            limit: '25',
            ...(activitySearch ? { q: activitySearch } : {}),
            ...(activityFeature !== 'all' ? { feature: activityFeature } : {}),
          });
          res = await apiClient(`/admin/activities?${qs.toString()}`);
          if (res.success) setActivitiesData(res.data);
          break;
        }
        case 'scriptures':
          res = await apiClient(`/admin/analytics/scriptures?days=${days}`);
          if (res.success) setScripturesData(res.data);
          break;
        case 'mentors': {
          const qs = new URLSearchParams({
            days: String(days),
            ...(mentorSearch ? { q: mentorSearch } : {}),
          });
          res = await apiClient(`/admin/analytics/mentors?${qs.toString()}`);
          if (res.success) setMentorsData(res.data);
          break;
        }
        case 'translations':
          res = await apiClient(`/admin/analytics/translations?days=${days}`);
          if (res.success) setTranslationsData(res.data);
          break;
        case 'ayurveda':
          res = await apiClient(`/admin/analytics/ayurveda?days=${days}`);
          if (res.success) setAyurvedaData(res.data);
          break;
        case 'quizzes':
          res = await apiClient(`/admin/analytics/quizzes?days=${days}`);
          if (res.success) setQuizzesData(res.data);
          break;
        case 'gamification':
          res = await apiClient('/admin/analytics/gamification');
          if (res.success) setGamificationData(res.data);
          break;
        case 'feedback': {
          const qs = new URLSearchParams({
            page: '1',
            limit: '25',
            ...(feedbackStatus !== 'all' ? { status: feedbackStatus } : {}),
            ...(feedbackCategory !== 'all' ? { category: feedbackCategory } : {}),
            ...(feedbackSearch ? { q: feedbackSearch } : {}),
          });
          res = await apiClient(`/admin/feedback?${qs.toString()}`);
          if (res.success) setFeedbackData(res.data);
          break;
        }
        case 'logs': {
          const qs = new URLSearchParams({
            page: '1',
            limit: '30',
            ...(logActionFilter !== 'all' ? { action: logActionFilter } : {}),
          });
          res = await apiClient(`/admin/logs?${qs.toString()}`);
          if (res.success) setLogsData(res.data);
          break;
        }
        case 'settings':
          res = await apiClient('/admin/settings');
          if (res.success) setSettingsData(res.data);
          break;
      }

      if (res && !res.success) {
        if (res.error?.code === 'FORBIDDEN' || res.error?.code === 'UNAUTHORIZED') {
          setAuthorized(false);
          setAuthError(res.error?.message || 'Access denied: Authorized administrators only.');
        } else {
          setTabError(res.error?.message || 'Failed to load admin data');
        }
      } else if (res?.success) {
        setAuthorized(true);
      }

      setTabLoading(false);
    },
    [
      days,
      userPage,
      userSearch,
      userRoleFilter,
      userStatusFilter,
      activityPage,
      activitySearch,
      activityFeature,
      feedbackStatus,
      feedbackCategory,
      feedbackSearch,
      logActionFilter,
      mentorSearch,
    ]
  );

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setAuthorized(false);
      setAuthError('Please sign in with an authorized administrator account.');
      return;
    }
    if (user.role !== 'admin') {
      setAuthorized(false);
      setAuthError('Access denied: Your account does not have administrator privileges.');
      return;
    }
    void fetchTab(activeTab);
  }, [authLoading, user, activeTab, fetchTab]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setActionBanner(null);
    const res = await apiClient(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    if (res.success) {
      setActionBanner('User role updated and logged.');
      void fetchTab('users');
    } else {
      setTabError(res.error?.message || 'Unable to update user role.');
    }
  };

  const handleStatusChange = async (userId: string, status: UserAccountStatus) => {
    setActionBanner(null);
    const res = await apiClient(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.success) {
      setActionBanner(`Account marked ${status} and audit log saved.`);
      void fetchTab('users');
    } else {
      setTabError(res.error?.message || 'Unable to update user status.');
    }
  };

  const handleFeedbackUpdate = async (
    feedbackId: string,
    status: FeedbackStatus,
    adminNotes?: string
  ) => {
    setActionBanner(null);
    const res = await apiClient(`/admin/feedback/${feedbackId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes }),
    });
    if (res.success) {
      setActionBanner('Feedback status updated.');
      void fetchTab('feedback');
    } else {
      setTabError(res.error?.message || 'Unable to update feedback.');
    }
  };

  const handleAddAdmin = async (email: string, fullName?: string) => {
    setActionBanner(null);
    setTabError(null);
    const res = await apiClient('/admin/admins', {
      method: 'POST',
      body: JSON.stringify({ email, fullName }),
    });
    if (res.success) {
      setActionBanner(`Added ${email} to admin_users table.`);
      void fetchTab('settings');
    } else {
      setTabError(res.error?.message || 'Unable to add authorized admin.');
    }
  };

  const handleRemoveAdmin = async (adminRecordId: string) => {
    setActionBanner(null);
    setTabError(null);
    const res = await apiClient(`/admin/admins/${adminRecordId}`, {
      method: 'DELETE',
    });
    if (res.success) {
      setActionBanner('Removed admin from admin_users table.');
      void fetchTab('settings');
    } else {
      setTabError(res.error?.message || 'Unable to remove authorized admin.');
    }
  };

  if (authLoading || (user?.role === 'admin' && authorized === null)) {
    return (
      <div className="temple-container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--gold-radiance)', fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
          Verifying Administrator Credentials...
        </p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="temple-container" style={{ padding: '5rem 1.5rem', maxWidth: '520px' }}>
        <div className="temple-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>🛡️</div>
          <h1
            style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', marginBottom: '0.75rem' }}
            className="gold-gradient-text"
          >
            Protected Admin Sanctuary
          </h1>
          <p style={{ color: 'var(--text-dust)', fontSize: '0.95rem', marginBottom: '1.75rem', lineHeight: 1.6 }}>
            {authError || 'Access denied: Only authorized administrators can view this dashboard.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {!user && (
              <Link href="/login?redirect=/admin" className="btn-sacred" style={{ padding: '0.65rem 1.25rem', textDecoration: 'none' }}>
                Admin Login
              </Link>
            )}
            <Link href="/" className="btn-outline-sacred" style={{ padding: '0.65rem 1.25rem', textDecoration: 'none' }}>
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentNav = SIDEBAR_ITEMS.find((i) => i.key === activeTab)!;

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.25rem 1rem 3rem' }}>
      <style>{`
        .admin-shell {
          display: grid;
          grid-template-columns: 250px minmax(0, 1fr);
          gap: 1.25rem;
          align-items: start;
        }
        .admin-mobile-bar {
          display: none;
        }
        @media (max-width: 960px) {
          .admin-shell {
            grid-template-columns: 1fr;
          }
          .admin-sidebar {
            display: none;
          }
          .admin-sidebar.open {
            display: flex !important;
          }
          .admin-mobile-bar {
            display: flex;
          }
        }
      `}</style>

      {/* Mobile Sidebar Toggle Bar */}
      <div
        className="admin-mobile-bar"
        style={{
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          background: 'var(--surface-glass-strong)',
          backdropFilter: 'blur(14px)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-radiance)', fontSize: '1rem' }}>
          {currentNav.icon} {currentNav.label}
        </div>
        <button
          type="button"
          className="btn-outline-sacred"
          onClick={() => setSidebarOpen((p) => !p)}
          style={{ padding: '0.35rem 0.8rem', fontSize: '0.82rem' }}
        >
          {sidebarOpen ? 'Close Menu' : 'Admin Menu'}
        </button>
      </div>

      <div className="admin-shell">
        {/* Sidebar */}
        <aside
          className={`temple-card admin-sidebar ${sidebarOpen ? 'open' : ''}`}
          style={{
            padding: '1rem',
            flexDirection: 'column',
            gap: '0.35rem',
            position: 'sticky',
            top: '4.5rem',
          }}
        >
          <div style={{ padding: '0.35rem 0.65rem 0.75rem', borderBottom: '1px solid rgba(198, 164, 92,0.18)', marginBottom: '0.4rem' }}>
            <div style={{ fontFamily: 'var(--font-serif)', color: 'var(--gold-radiance)', fontSize: '1rem', fontWeight: 700 }}>
              Gurukul Admin
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-dust)', marginTop: '0.2rem', wordBreak: 'break-word' }}>
              {user?.displayName} • {user?.email}
            </div>
          </div>

          {SIDEBAR_ITEMS.map((item) => {
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.58rem 0.75rem',
                  borderRadius: '8px',
                  border: active ? '1px solid rgba(198, 164, 92, 0.4)' : '1px solid transparent',
                  background: active ? 'rgba(198, 164, 92, 0.14)' : 'transparent',
                  color: active ? 'var(--gold-radiance)' : 'var(--text-vellum)',
                  fontSize: '0.86rem',
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <section style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Header Controls */}
          <div
            className="temple-card"
            style={{
              padding: '1rem 1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <div>
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.45rem',
                  margin: 0,
                }}
                className="gold-gradient-text"
              >
                {currentNav.icon} {currentNav.label}
              </h1>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: 'var(--text-dust)' }}>
                Live MongoDB Atlas telemetry & governance (Database: <code>ai_gurukul</code>)
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                aria-label="Analytics Window"
                className="input-sacred"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                style={{ width: '130px', padding: '0.38rem 0.6rem', fontSize: '0.82rem' }}
              >
                <option value={7}>Last 7 Days</option>
                <option value={14}>Last 14 Days</option>
                <option value={30}>Last 30 Days</option>
              </select>
              <button
                type="button"
                className="btn-outline-sacred"
                onClick={() => void fetchTab(activeTab)}
                disabled={tabLoading}
                style={{ padding: '0.38rem 0.85rem', fontSize: '0.82rem' }}
              >
                {tabLoading ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>
          </div>

          {actionBanner && (
            <div
              role="status"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                background: 'rgba(58, 155, 140, 0.16)',
                border: '1px solid rgba(58, 155, 140, 0.45)',
                color: '#86EFAC',
                fontSize: '0.86rem',
              }}
            >
              ✓ {actionBanner}
            </div>
          )}

          {tabError && (
            <div
              role="alert"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#F87171',
                fontSize: '0.86rem',
              }}
            >
              ⚠️ {tabError}
            </div>
          )}

          {activeTab === 'overview' && <OverviewSection data={overviewData} />}
          {activeTab === 'users' && (
            <UsersSection
              data={usersData}
              currentUserId={user?.id || ''}
              search={userSearch}
              roleFilter={userRoleFilter}
              statusFilter={userStatusFilter}
              onSearchChange={(val) => {
                setUserSearch(val);
                setUserPage(1);
              }}
              onRoleFilterChange={(val) => {
                setUserRoleFilter(val);
                setUserPage(1);
              }}
              onStatusFilterChange={(val) => {
                setUserStatusFilter(val);
                setUserPage(1);
              }}
              onPageChange={setUserPage}
              onChangeRole={handleRoleChange}
              onChangeStatus={handleStatusChange}
            />
          )}
          {activeTab === 'activities' && (
            <ActivitiesSection
              data={activitiesData}
              search={activitySearch}
              featureFilter={activityFeature}
              onSearchChange={(val) => {
                setActivitySearch(val);
                setActivityPage(1);
              }}
              onFeatureFilterChange={(val) => {
                setActivityFeature(val);
                setActivityPage(1);
              }}
              onPageChange={setActivityPage}
            />
          )}
          {activeTab === 'scriptures' && <ScripturesSection data={scripturesData} />}
          {activeTab === 'mentors' && (
            <MentorsSection
              data={mentorsData}
              search={mentorSearch}
              onSearchChange={setMentorSearch}
            />
          )}
          {activeTab === 'translations' && <TranslationsSection data={translationsData} />}
          {activeTab === 'ayurveda' && <AyurvedaSection data={ayurvedaData} />}
          {activeTab === 'quizzes' && <QuizzesSection data={quizzesData} />}
          {activeTab === 'gamification' && <GamificationSection data={gamificationData} />}
          {activeTab === 'feedback' && (
            <FeedbackSection
              data={feedbackData}
              statusFilter={feedbackStatus}
              categoryFilter={feedbackCategory}
              search={feedbackSearch}
              onStatusFilterChange={setFeedbackStatus}
              onCategoryFilterChange={setFeedbackCategory}
              onSearchChange={setFeedbackSearch}
              onUpdateFeedback={handleFeedbackUpdate}
            />
          )}
          {activeTab === 'logs' && (
            <AdminLogsSection
              data={logsData}
              actionFilter={logActionFilter}
              onActionFilterChange={setLogActionFilter}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsSection
              data={settingsData}
              currentUserEmail={user?.email || ''}
              onAddAdmin={handleAddAdmin}
              onRemoveAdmin={handleRemoveAdmin}
            />
          )}
        </section>
      </div>
    </div>
  );
}
