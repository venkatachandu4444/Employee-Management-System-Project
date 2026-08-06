// ── Employee Types ────────────────────────────────────────────
export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE' | 'PROBATION' | 'TERMINATED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN' | 'CONSULTANT';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';

export interface DepartmentSummary {
  id: number;
  name: string;
  code: string;
}

export interface EmployeeSummary {
  id: number;
  fullName: string;
  designation: string;
  profilePicture?: string;
}

export interface Employee {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
  nationality?: string;
  bloodGroup?: string;
  profilePicture?: string;
  department?: DepartmentSummary;
  designation: string;
  employmentType: EmploymentType;
  manager?: EmployeeSummary;
  joiningDate: string;
  probationEndDate?: string;
  salary?: number;
  salaryCurrency?: string;
  workLocation?: string;
  status: EmployeeStatus;
  streetAddress?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactPhone?: string;
  emergencyContactEmail?: string;
  skills?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ── Department Types ──────────────────────────────────────────
export interface Department {
  id: number;
  name: string;
  code: string;
  description?: string;
  location?: string;
  budget?: number;
  active: boolean;
  head?: EmployeeSummary;
  employeeCount: number;
  createdAt?: string;
  updatedAt?: string;
}

// ── Attendance Types ──────────────────────────────────────────
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LATE' | 'ON_LEAVE' | 'HOLIDAY' | 'WEEKEND';

export interface Attendance {
  id: number;
  employee: EmployeeSummary;
  attendanceDate: string;
  clockIn?: string;
  clockOut?: string;
  workingHours?: number;
  overtimeHours?: number;
  status: AttendanceStatus;
  late: boolean;
  remarks?: string;
}

// ── Leave Types ───────────────────────────────────────────────
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface LeaveType {
  id: number;
  name: string;
  description?: string;
  daysAllowed: number;
  carryForward: boolean;
  paid: boolean;
  active: boolean;
  color: string;
}

export interface LeaveRequest {
  id: number;
  employee: EmployeeSummary;
  leaveTypeName: string;
  leaveTypeColor: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  rejectionReason?: string;
  approvedByName?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface LeaveBalance {
  id: number;
  leaveTypeId: number;
  leaveTypeName: string;
  color: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  year: number;
}

// ── Auth Types ────────────────────────────────────────────────
export type UserRole =
  | 'ROLE_HR'
  | 'ROLE_MANAGER'
  | 'ROLE_EMPLOYEE';

export interface AuthUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  profilePicture?: string;
  employeeId?: number;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

// ── Dashboard Types ───────────────────────────────────────────
export interface DashboardStats {
  totalEmployees?: number;
  presentToday?: number;
  absentToday?: number;
  onLeaveToday?: number;
  pendingLeaves?: number;
  totalDepartments?: number;
  totalLeavesTaken?: number;
  todayBirthdays?: BirthdayEmployee[];
}

export interface BirthdayEmployee {
  id: number;
  fullName: string;
  profilePicture?: string;
  designation: string;
}

export interface AttendanceTrendPoint {
  date: string;
  count: number;
}

export interface DeptHeadcount {
  department: string;
  count: number;
}

// ── Notification Types ────────────────────────────────────────
export type NotificationType = 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'LEAVE' | 'ATTENDANCE' | 'SYSTEM';

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' | 'LEAVE' | 'ATTENDANCE' | 'SYSTEM';
  read: boolean;
  referenceId?: number;
  referenceType?: string;
  createdAt: string;
}

export interface Payroll {
  id: number;
  employeeId: number;
  employeeName: string;
  employeeCode: string;
  departmentName: string;
  periodMonth: string;
  periodYear: number;
  baseSalary: number;
  bonus: number;
  deductions: number;
  netPay: number;
  status: 'PENDING' | 'PAID';
  paymentDate: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── API Types ─────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  errorCode: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}

// ── Search Types ──────────────────────────────────────────────
export interface SearchResult {
  employees: Employee[];
  departments: Department[];
}
