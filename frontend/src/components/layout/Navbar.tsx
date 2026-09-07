import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/shared/Avatar';
import { GlobalSearch } from '@/components/shared/GlobalSearch';
import { NotificationPanel } from '@/components/shared/NotificationPanel';
import { notificationApi } from '@/api/services';
import { useQuery } from '@tanstack/react-query';

interface NavbarProps {
  onToggleSidebar: () => void;
  onMobileSidebar: () => void;
}

export function Navbar({ onToggleSidebar, onMobileSidebar }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: unreadData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => notificationApi.getUnreadCount(),
    refetchInterval: 30000,
    enabled: !!user,
  });

  const unreadCount = unreadData?.data?.data?.count ?? 0;

  // Keyboard shortcut for search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      <header className="navbar">
        {/* Left */}
        <button
          onClick={onToggleSidebar}
          className="btn btn-ghost btn-sm !hidden lg:!flex"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
        <button
          onClick={onMobileSidebar}
          className="btn btn-ghost btn-sm lg:!hidden"
          aria-label="Open sidebar"
        >
          <Menu size={18} />
        </button>

        {/* Search */}
        {user?.role !== 'ROLE_EMPLOYEE' && (
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-3 h-9 rounded-md text-sm flex-1 max-w-md"
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
            }}
          >
            <Search size={15} className="flex-shrink-0" />
            <span className="hidden sm:inline">Search employees, departments...</span>
            <span className="sm:hidden">Search...</span>
            <div className="ml-auto hidden sm:flex items-center gap-1 text-xs">
              <kbd className="px-1.5 py-0.5 rounded text-xs" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                ⌘K
              </kbd>
            </div>
          </button>
        )}

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-sm"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {/* Notifications */}
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="btn btn-ghost btn-sm relative"
            aria-label="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-white text-xs flex items-center justify-center font-semibold"
                style={{ background: 'var(--danger)', fontSize: '10px' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* User avatar — click to go to profile */}
          <button
            onClick={() => navigate('/profile')}
            className="rounded-full focus:outline-none focus:ring-2"
            style={{ padding: 0, background: 'none', border: 'none', cursor: 'pointer',
              boxShadow: '0 0 0 0 transparent', outline: 'none' }}
            aria-label="Go to profile"
            title="View Profile"
          >
            <Avatar
              src={user?.profilePicture}
              name={user ? `${user.firstName} ${user.lastName}` : '?'}
              size="sm"
            />
          </button>
        </div>
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <GlobalSearch onClose={() => setSearchOpen(false)} />
      )}

      {/* Notification Panel */}
      {notifOpen && (
        <NotificationPanel onClose={() => setNotifOpen(false)} />
      )}
    </>
  );
}
