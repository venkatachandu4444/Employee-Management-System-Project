import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, Clock, CalendarDays,
  BarChart3, Settings, ChevronLeft, ChevronRight, User,
  LogOut, CreditCard
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/shared/Avatar';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  roles?: string[];
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    group: 'OVERVIEW',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: <LayoutDashboard size={18} /> },
    ],
  },
  {
    group: 'PEOPLE',
    items: [
      { label: 'Employees',   to: '/employees',   icon: <Users size={18} />,    roles: ['ROLE_HR', 'ROLE_MANAGER'] },
      { label: 'Departments', to: '/departments', icon: <Building2 size={18} />, roles: ['ROLE_HR', 'ROLE_MANAGER'] },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      { label: 'Attendance',       to: '/attendance', icon: <Clock size={18} /> },
      { label: 'Leave Management', to: '/leaves',     icon: <CalendarDays size={18} />, roles: ['ROLE_HR', 'ROLE_MANAGER'] },
      { label: 'Apply for Leave',  to: '/leaves',     icon: <CalendarDays size={18} />, roles: ['ROLE_EMPLOYEE'] },
      { label: 'Payroll',          to: '/payroll',    icon: <CreditCard size={18} /> },
    ],
  },
  {
    group: 'INSIGHTS',
    items: [
      { label: 'Reports', to: '/reports', icon: <BarChart3 size={18} /> },
    ],
  },
];

export function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Filter a nav item: visible if no roles restriction, or user's role is included
  const isVisible = (item: NavItem) =>
    !item.roles || (user?.role && item.roles.includes(user.role));

  const sidebarClass = [
    'sidebar',
    collapsed ? 'collapsed' : '',
    mobileOpen ? 'mobile-open' : '',
  ].filter(Boolean).join(' ');

  return (
    <aside className={sidebarClass}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'var(--border)', minHeight: '64px' }}>
        <div className="w-8 h-8 bg-brand-800 rounded-md flex items-center justify-center flex-shrink-0">
          <Users size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>HRMS</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Enterprise HR</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(isVisible);
          if (visibleItems.length === 0) return null;
          return (
            <div key={group.group} className="mb-4">
              {!collapsed && (
                <div
                  className="px-5 mb-1 text-xs font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--text-muted)', letterSpacing: '0.06em' }}
                >
                  {group.group}
                </div>
              )}
              {visibleItems.map((item) => (
                <NavLink
                  key={item.label}
                  to={item.to}
                  onClick={onMobileClose}
                  className={({ isActive }) =>
                    `sidebar-nav-item ${isActive ? 'active' : ''}`
                  }
                  title={collapsed ? item.label : undefined}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border)' }}>
        <NavLink
          to="/profile"
          className="sidebar-nav-item"
          title={collapsed ? 'My Profile' : undefined}
          onClick={onMobileClose}
        >
          <Avatar
            src={user?.profilePicture}
            name={user ? `${user.firstName} ${user.lastName}` : '?'}
            size="sm"
            className="flex-shrink-0"
          />
          {!collapsed && (
            <div className="overflow-hidden flex-1 min-w-0">
              <div className="truncate text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                {user?.firstName} {user?.lastName}
              </div>
              <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                {user?.role?.replace('ROLE_', '').replace('_', ' ')}
              </div>
            </div>
          )}
        </NavLink>

        <button
          onClick={handleLogout}
          className="sidebar-nav-item w-full mt-1 text-left"
          style={{ color: 'var(--danger)' } as React.CSSProperties}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={16} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
