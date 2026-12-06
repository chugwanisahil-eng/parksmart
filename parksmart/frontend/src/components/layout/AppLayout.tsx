import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { NAV_ITEMS } from './navigation';
import { dashboardService } from '../../services/dashboardService';
import type { AdminProfile, NotificationItem } from '../../types/dashboard';

export interface LayoutContextValue {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  refreshNotifications: () => void;
  profile: AdminProfile;
  setProfile: (profile: AdminProfile) => void;
}

const DEFAULT_PROFILE: AdminProfile = {
  name: 'Alex Morgan',
  email: 'alex.morgan@parksmart.io',
  role: 'Facility Administrator',
  phone: '+1 (415) 890-4421',
  shift: 'Day Shift (07:00 – 19:00)',
};

export function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [profile, setProfile] = useState<AdminProfile>(DEFAULT_PROFILE);

  const currentNav = useMemo(() => {
    return (
      NAV_ITEMS.find((item) => item.path === location.pathname) ?? NAV_ITEMS[0]
    );
  }, [location.pathname]);

  // Reset contextual topbar search when navigating between pages
  useEffect(() => {
    setSearchQuery('');
  }, [location.pathname]);

  const refreshNotifications = useCallback(() => {
    dashboardService
      .getNotifications()
      .then(setNotifications)
      .catch(() => {
        // Silently ignore background notification polling failure
      });
  }, []);

  useEffect(() => {
    refreshNotifications();
    dashboardService
      .getSettings()
      .then((cfg) => setProfile(cfg.profile))
      .catch(() => {
        // Keep fallback profile
      });
  }, [refreshNotifications]);

  const handleMarkAllRead = async () => {
    try {
      const updated = await dashboardService.markAllNotificationsRead();
      setNotifications(updated);
    } catch {
      // Ignore
    }
  };

  const contextValue: LayoutContextValue = {
    searchQuery,
    setSearchQuery,
    refreshNotifications,
    profile,
    setProfile,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        profile={profile}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar
          currentNav={currentNav}
          onOpenMobileMenu={() => setMobileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          profile={profile}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={contextValue} />
          </div>
        </main>
      </div>
    </div>
  );
}
