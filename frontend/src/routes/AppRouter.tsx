import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

// ── Lazy-loaded Pages ─────────────────────────────────────────
const LoginPage        = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPassword   = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPassword    = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const DashboardPage    = lazy(() => import('@/pages/dashboard/DashboardPage'));
const EmployeeList     = lazy(() => import('@/pages/employees/EmployeeListPage'));
const EmployeeDetail   = lazy(() => import('@/pages/employees/EmployeeDetailPage'));
const CreateEmployee   = lazy(() => import('@/pages/employees/CreateEmployeePage'));
const EditEmployee     = lazy(() => import('@/pages/employees/EditEmployeePage'));
const DepartmentsPage  = lazy(() => import('@/pages/departments/DepartmentsPage'));
const AttendancePage   = lazy(() => import('@/pages/attendance/AttendancePage'));
const LeavePage        = lazy(() => import('@/pages/leave/LeavePage'));
const PayrollPage      = lazy(() => import('@/pages/payroll/PayrollPage'));
const ReportsPage      = lazy(() => import('@/pages/reports/ReportsPage'));
const ProfilePage      = lazy(() => import('@/pages/profile/ProfilePage'));
const NotFoundPage     = lazy(() => import('@/pages/errors/NotFoundPage'));
const ServerErrorPage  = lazy(() => import('@/pages/errors/ServerErrorPage'));
const ForbiddenPage    = lazy(() => import('@/pages/errors/ForbiddenPage'));

const LandingPage      = lazy(() => import('@/pages/public/LandingPage'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <LoadingSpinner size="lg" />
  </div>
);

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route path="/"               element={<LandingPage />} />
          <Route path="/login"          element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="dashboard"    element={<DashboardPage />} />

              <Route path="employees">
                <Route index         element={<EmployeeList />} />
                <Route path="new"    element={<CreateEmployee />} />
                <Route path=":id"    element={<EmployeeDetail />} />
                <Route path=":id/edit" element={<EditEmployee />} />
              </Route>

              <Route path="departments" element={<DepartmentsPage />} />
              <Route path="attendance"  element={<AttendancePage />} />
              <Route path="leaves"      element={<LeavePage />} />
              <Route path="payroll"     element={<PayrollPage />} />
              <Route path="reports"     element={<ReportsPage />} />
              <Route path="profile"     element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Error routes */}
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="*"    element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
