import api from '@/api/axios';
import type {
  ApiResponse, AuthResponse, Employee, PageResponse,
  Department, Attendance, LeaveRequest, LeaveBalance,
  LeaveType, DashboardStats, AttendanceTrendPoint, DeptHeadcount,
  Notification, SearchResult, Payroll
} from '@/types';

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string, rememberMe = false) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password, rememberMe }),

  register: (data: { firstName: string; lastName: string; email: string; password: string; role: string }) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data),

  logout: () => api.post('/auth/logout'),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<AuthResponse>>('/auth/refresh-token', { refreshToken }),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  resetPassword: (email: string, token: string, newPassword: string) =>
    api.post('/auth/reset-password', { email, token, newPassword }),
};

// ── Employees ─────────────────────────────────────────────────
export const employeeApi = {
  getAll: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<Employee>>>('/employees', { params }),

  getById: (id: number) =>
    api.get<ApiResponse<Employee>>(`/employees/${id}`),

  create: (data: Partial<Employee> & { password?: string; roleId?: number }) =>
    api.post<ApiResponse<Employee>>('/employees', data),

  update: (id: number, data: Partial<Employee>) =>
    api.put<ApiResponse<Employee>>(`/employees/${id}`, data),

  updateStatus: (id: number, status: string) =>
    api.patch(`/employees/${id}/status`, null, { params: { status } }),

  delete: (id: number) =>
    api.delete(`/employees/${id}`),

  uploadProfilePicture: (id: number, file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<ApiResponse<string>>(`/employees/${id}/profile-picture`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  search: (q: string) =>
    api.get<ApiResponse<Employee[]>>('/employees/search', { params: { q } }),

  importCsv: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<ApiResponse<void>>('/employees/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  exportCsv: () =>
    api.get('/employees/export', { responseType: 'blob' }),
};

// ── Departments ───────────────────────────────────────────────
export const departmentApi = {
  getAll: () =>
    api.get<ApiResponse<Department[]>>('/departments'),

  getById: (id: number) =>
    api.get<ApiResponse<Department>>(`/departments/${id}`),

  create: (data: Partial<Department> & { headId?: number }) =>
    api.post<ApiResponse<Department>>('/departments', data),

  update: (id: number, data: Partial<Department> & { headId?: number }) =>
    api.put<ApiResponse<Department>>(`/departments/${id}`, data),

  delete: (id: number) =>
    api.delete(`/departments/${id}`),
};

// ── Attendance ────────────────────────────────────────────────
export const attendanceApi = {
  getAll: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<Attendance>>>('/attendance', { params }),

  clockIn: (employeeId: number) =>
    api.post<ApiResponse<Attendance>>('/attendance/clock-in', null, { params: { employeeId } }),

  clockOut: (employeeId: number) =>
    api.post<ApiResponse<Attendance>>('/attendance/clock-out', null, { params: { employeeId } }),

  bulkMark: (data: { employeeIds: number[]; date?: string; status: string }) =>
    api.post('/attendance/bulk-mark', data),

  getByEmployee: (id: number, from: string, to: string) =>
    api.get<ApiResponse<Attendance[]>>(`/attendance/employee/${id}`, { params: { from, to } }),

  getTodayStats: () =>
    api.get<ApiResponse<Record<string, number>>>('/attendance/today/stats'),
};

// ── Leave ─────────────────────────────────────────────────────
export const leaveApi = {
  getAll: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<LeaveRequest>>>('/leaves', { params }),

  apply: (data: {
    employeeId: number;
    leaveTypeId: number;
    fromDate: string;
    toDate: string;
    days: number;
    reason: string;
  }) => api.post<ApiResponse<LeaveRequest>>('/leaves', data),

  approve: (id: number) =>
    api.put<ApiResponse<LeaveRequest>>(`/leaves/${id}/approve`),

  reject: (id: number, reason: string) =>
    api.put<ApiResponse<LeaveRequest>>(`/leaves/${id}/reject`, { reason }),

  getBalance: (employeeId: number) =>
    api.get<ApiResponse<LeaveBalance[]>>(`/leaves/balance/${employeeId}`),

  getTypes: () =>
    api.get<ApiResponse<LeaveType[]>>('/leaves/types'),
};

// ── Dashboard ─────────────────────────────────────────────────
export const dashboardApi = {
  getStats: () =>
    api.get<ApiResponse<DashboardStats>>('/dashboard/stats'),

  getAttendanceTrend: (days = 30) =>
    api.get<ApiResponse<AttendanceTrendPoint[]>>('/dashboard/attendance-trend', { params: { days } }),

  getDeptHeadcount: () =>
    api.get<ApiResponse<DeptHeadcount[]>>('/dashboard/department-headcount'),

  getRecentLeaves: (limit = 5) =>
    api.get<ApiResponse<LeaveRequest[]>>('/dashboard/recent-leaves', { params: { limit } }),
};

// ── Reports ───────────────────────────────────────────────────
export const reportsApi = {
  downloadReport: (type: 'employees' | 'attendance' | 'leaves' | 'payroll' | 'turnover') =>
    api.get(`/reports/${type}`, { responseType: 'blob' }),
};

// ── Notifications ─────────────────────────────────────────────
export const notificationApi = {
  getAll: (limit = 20) =>
    api.get<ApiResponse<Notification[]>>('/notifications', { params: { limit } }),

  getUnreadCount: () =>
    api.get<ApiResponse<{ count: number }>>('/notifications/unread-count'),

  markAsRead: (id: number) =>
    api.put(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.put('/notifications/read-all'),
};

// ── Search ────────────────────────────────────────────────────
export const searchApi = {
  search: (q: string) =>
    api.get<ApiResponse<SearchResult>>('/search', { params: { q } }),
};

// ── Profile ───────────────────────────────────────────────────
export const profileApi = {
  getProfile: () =>
    api.get<ApiResponse<Employee>>('/profile'),

  updateProfile: (data: Partial<Employee>) =>
    api.put<ApiResponse<Employee>>('/profile', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.put('/profile/change-password', data),

  uploadPicture: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<ApiResponse<string>>('/profile/picture', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ── Payroll ───────────────────────────────────────────────────
export const payrollApi = {
  getAll: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<Payroll>>>('/payroll', { params }),

  getMyPayrolls: (params: Record<string, unknown>) =>
    api.get<ApiResponse<PageResponse<Payroll>>>('/payroll/my', { params }),

  generate: (month: string, year: number) =>
    api.post<ApiResponse<void>>(`/payroll/generate?month=${month}&year=${year}`),

  markAsPaid: (id: number) =>
    api.put<ApiResponse<Payroll>>(`/payroll/${id}/pay`),
};
