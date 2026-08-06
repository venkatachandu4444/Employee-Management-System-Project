import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';

function DemoBanner() {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();
  const isDemo = localStorage.getItem('demoMode') === 'true';

  if (!isDemo) return null;

  return (
    <div className="w-full bg-indigo-600 text-white px-4 py-2 flex flex-col sm:flex-row items-center justify-between text-sm shadow-md z-[60] relative">
      <div className="flex items-center gap-2 mb-2 sm:mb-0">
        <span className="bg-white/20 px-2 py-0.5 rounded font-bold tracking-wide text-xs">DEMO MODE</span>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-indigo-200">View as:</span>
          <select 
            value={user?.role || 'ROLE_HR'}
            onChange={(e) => {
              loginDemo?.(e.target.value as UserRole);
              // Force reload to reset query cache nicely
              window.location.reload();
            }}
            className="bg-indigo-700 border-none text-white text-sm rounded px-2 py-1 focus:ring-2 focus:ring-white/50"
          >
            <option value="ROLE_HR">HR Admin</option>
            <option value="ROLE_MANAGER">Manager</option>
            <option value="ROLE_EMPLOYEE">Employee</option>
          </select>
        </div>
        
        <button 
          onClick={() => {
            localStorage.removeItem('demoMode');
            navigate('/login');
            window.location.reload();
          }}
          className="bg-white text-indigo-700 px-3 py-1 rounded font-semibold hover:bg-indigo-50 transition-colors"
        >
          Exit Demo
        </button>
      </div>
    </div>
  );
}

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="app-layout flex flex-col h-screen overflow-hidden">
      <DemoBanner />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main
        className={`main-content transition-all duration-200 ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}
      >
        <Navbar
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />
        <div className="page-container page-enter">
          <Outlet />
        </div>
      </main>
      </div>
    </div>
  );
}
