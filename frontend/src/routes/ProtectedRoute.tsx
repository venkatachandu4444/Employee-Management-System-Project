import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  minRole?: UserRole;
}

export function ProtectedRoute({ allowedRoles, minRole }: ProtectedRouteProps) {
  const { isAuthenticated, hasRole, canAccess } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !hasRole(...allowedRoles)) {
    return <Navigate to="/403" replace />;
  }

  if (minRole && !canAccess(minRole)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
