'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Activity,
  BookOpen,
  Bot,
  Languages,
  Leaf,
  ClipboardCheck,
  Trophy,
  MessageSquare,
  ShieldCheck,
  Settings,
  RefreshCw,
  ChevronDown,
  Menu,
  X,
  Check,
  AlertTriangle,
  type LucideIcon,
} from 'lucide-react';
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

type AdminSidebarGroup = 'OVERVIEW' | 'ANALYTICS' | 'SYSTEM';

const SIDEBAR_GROUPS: Array<{
  group: AdminSidebarGroup;
  items: Array<{
    key: AdminNavKey;
    label: string;
    pageTitle: string;
    icon: LucideIcon;
  }>;
}> = [
  {
    group: 'OVERVIEW',
    items: [
      { key: 'overview', label: 'Dashboard', pageTitle: 'Admin Overview', icon: LayoutDashboard },
      { key: 'users', label: 'User Management', pageTitle: 'User Management', icon: Users },
      { key: 'activities', label: 'User Activity', pageTitle: 'User Activity', icon: Activity },
    ],
  },
  {
    group: 'ANALYTICS',
    items: [
      { key: 'scriptures', label: 'Scripture', pageTitle: 'Scripture Analytics', icon: BookOpen },
      { key: 'mentors', label: 'AI Mentor', pageTitle: 'AI Mentor Analytics', icon: Bot },
      { key: 'translations', label: 'Translation', pageTitle: 'Translation Analytics', icon: Languages },
      { key: 'ayurveda', label: 'Ayurveda', pageTitle: 'Ayurveda Analytics', icon: Leaf },
      { key: 'quizzes', label: 'Quizzes', pageTitle: 'Quiz Analytics', icon: ClipboardCheck },
      { key: 'gamification', label: 'Gamification', pageTitle: 'Gamification', icon: Trophy },
    ],
  },
  {
    group: 'SYSTEM',
    items: [
      { key: 'feedback', label: 'Feedback & Reports', pageTitle: 'Feedback & Reports', icon: MessageSquare },
      { key: 'logs', label: 'Admin Logs', pageTitle: 'Admin Logs', icon: ShieldCheck },
      { key: 'settings', label: 'Settings', pageTitle: 'Settings', icon: Settings },
    ],
  },
];

const ALL_SIDEBAR_ITEMS = SIDEBAR_GROUPS.flatMap((g) => g.items);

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
      <div className="auth-page-shell">
        <div className="temple-card auth-card">
          <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: '0.85rem', color: 'var(--gold-radiance)' }}>
            <ShieldCheck size={36} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h1
            style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', marginBottom: '0.75rem', fontVariant: 'normal', textTransform: 'none' }}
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

  const currentNav = ALL_SIDEBAR_ITEMS.find((i) => i.key === activeTab) || ALL_SIDEBAR_ITEMS[0];
  const CurrentNavIcon = currentNav.icon;
  const adminInitial = (user?.displayName || user?.email || 'A').trim().charAt(0).toUpperCase();

  return (
    <div className="admin-workspace-shell">
      {/* Mobile / Tablet Slide-Over Backdrop */}
      {sidebarOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Docked Sidebar (Slide-over drawer < 1024px) */}
      <aside className={`admin-docked-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin Navigation">
        <div className="admin-sidebar-identity">
          <div className="admin-identity-row">
            <span className="admin-identity-avatar" aria-hidden="true">
              {adminInitial}
            </span>
            <div className="admin-identity-meta">
              <div className="admin-identity-title">Gurukul Admin</div>
              <div className="admin-identity-name">{user?.displayName || 'Administrator'}</div>
              <div className="admin-identity-email" title={user?.email || ''}>
                {user?.email}
              </div>
            </div>
            <button
              type="button"
              className="admin-drawer-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          {SIDEBAR_GROUPS.map((section) => (
            <div key={section.group} className="admin-sidebar-group">
              <div className="admin-sidebar-group-label">{section.group}</div>
              <div className="admin-sidebar-group-list">
                {section.items.map((item) => {
                  const active = activeTab === item.key;
                  const ItemIcon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.key);
                        setSidebarOpen(false);
                      }}
                      className={`admin-nav-btn ${active ? 'active' : ''}`}
                    >
                      <ItemIcon size={16} strokeWidth={1.5} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Right Main Content Canvas */}
      <main className="admin-main-canvas">
        {/* Mobile Bar (< 1024px) */}
        <div className="admin-mobile-bar">
          <div className="admin-mobile-current">
            <CurrentNavIcon size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>{currentNav.pageTitle}</span>
          </div>
          <button
            type="button"
            className="admin-mobile-menu-btn"
            onClick={() => setSidebarOpen((p) => !p)}
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? (
              <>
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Menu size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Admin Menu</span>
              </>
            )}
          </button>
        </div>

        {/* Clean Unboxed Header Bar */}
        <header className="admin-header-bar">
          <div className="admin-header-left">
            <h1 className="admin-header-title">{currentNav.pageTitle}</h1>
            <span className="admin-live-pill">
              <span className="admin-live-dot" aria-hidden="true" />
              <span>Live • ai_gurukul</span>
            </span>
          </div>

          <div className="admin-header-controls">
            <div className="admin-select-wrap">
              <select
                aria-label="Analytics Window"
                className="admin-date-select"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              >
                <option value={7}>Last 7 Days</option>
                <option value={14}>Last 14 Days</option>
                <option value={30}>Last 30 Days</option>
              </select>
              <ChevronDown size={14} strokeWidth={1.65} className="admin-select-chevron" aria-hidden="true" />
            </div>

            <button
              type="button"
              className="admin-refresh-btn"
              onClick={() => void fetchTab(activeTab)}
              disabled={tabLoading}
            >
              <RefreshCw
                size={14}
                strokeWidth={1.75}
                className={tabLoading ? 'admin-spin' : undefined}
                aria-hidden="true"
              />
              <span>{tabLoading ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </header>

        {actionBanner && (
          <div role="status" className="admin-alert-success">
            <Check size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{actionBanner}</span>
          </div>
        )}

        {tabError && (
          <div role="alert" className="admin-alert-error">
            <AlertTriangle size={15} strokeWidth={1.65} aria-hidden="true" />
            <span>{tabError}</span>
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewSection
            data={overviewData}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}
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
      </main>
    </div>
  );
}
