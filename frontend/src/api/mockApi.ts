import { InternalAxiosRequestConfig } from 'axios';
import { UserRole } from '@/types';

// Fake Data Store
const mockUser = {
  id: 999,
  email: 'demo@hrms.com',
  firstName: 'Demo',
  lastName: 'User',
  role: 'ROLE_HR' as UserRole,
  employeeId: 100,
  employee: {
    id: 100,
    fullName: 'Demo User',
    departmentId: 1,
    designation: 'Demo User',
    status: 'ACTIVE',
    joiningDate: '2023-01-01',
    salary: 100000,
  },
};

const mockStats = {
  totalEmployees: 45,
  activeEmployees: 42,
  totalDepartments: 5,
  onLeaveToday: 3,
  presentToday: 38,
  absentToday: 2,
  pendingLeaves: 5,
  totalLeavesTaken: 12,
  todayBirthdays: [
    { id: 99, fullName: 'Alice Smith', profilePicture: null, designation: 'Designer' }
  ],
};

const mockAttendanceStats = {
  present: 38,
  absent: 2,
  late: 4,
  onLeave: 3,
};

const mockTrend = Array.from({ length: 7 }).map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return {
    date: d.toISOString().split('T')[0],
    count: 35 + Math.floor(Math.random() * 5),
  };
});

const mockHeadcount = [
  { departmentName: 'Engineering', count: 20 },
  { departmentName: 'Sales', count: 10 },
  { departmentName: 'Marketing', count: 5 },
  { departmentName: 'HR', count: 5 },
  { departmentName: 'Finance', count: 5 },
];

const mockEmployees = Array.from({ length: 15 }).map((_, i) => ({
  id: 101 + i,
  firstName: 'Employee',
  lastName: `${i + 1}`,
  fullName: `Employee ${i + 1}`,
  email: `emp${i + 1}@company.com`,
  department: { id: 1, name: 'Engineering' },
  designation: 'Software Engineer',
  status: 'ACTIVE',
  joiningDate: '2023-01-01',
  salary: 80000,
}));

const mockLeaves = [
  {
    id: 1,
    employee: mockEmployees[0],
    leaveTypeName: 'Annual Leave',
    leaveTypeColor: '#3B82F6',
    fromDate: '2026-08-15',
    toDate: '2026-08-20',
    days: 5,
    reason: 'Family vacation',
    status: 'PENDING',
  },
  {
    id: 2,
    employee: mockEmployees[1],
    leaveTypeName: 'Sick Leave',
    leaveTypeColor: '#EF4444',
    fromDate: '2026-08-01',
    toDate: '2026-08-02',
    days: 2,
    reason: 'Fever',
    status: 'APPROVED',
    approvedByName: 'Demo User',
  },
];

const mockAttendance = Array.from({ length: 10 }).map((_, i) => ({
  id: i + 1,
  employee: mockEmployees[i],
  attendanceDate: new Date().toISOString().split('T')[0],
  clockIn: '09:00:00',
  clockOut: i < 5 ? '17:00:00' : null,
  status: i === 9 ? 'LATE' : 'PRESENT',
  isLate: i === 9,
}));

// Route matches
function matchUrl(url: string | undefined, pattern: string) {
  if (!url) return false;
  // Simple check for now
  return url.includes(pattern);
}

function parseUrlParam(url: string | undefined, indexFromEnd: number) {
  if (!url) return null;
  const parts = url.split('?')[0].split('/');
  return parts[parts.length - 1 - indexFromEnd];
}

// The Mock Adapter
export const demoAdapter = async (config: InternalAxiosRequestConfig): Promise<any> => {
  // We simulate a network delay
  await new Promise(r => setTimeout(r, 400));
  
  const url = config.url || '';
  const method = config.method?.toLowerCase() || 'get';

  const response = (data: any, status = 200) => {
    return { data, status, statusText: 'OK', headers: {}, config, request: {} };
  };

  const success = (data: any) => response({ success: true, data });
  const page = (content: any[]) => success({ content, totalElements: content.length, totalPages: 1 });

  // 1. Dashboard
  if (matchUrl(url, '/dashboard/stats')) return success(mockStats);
  if (matchUrl(url, '/dashboard/attendance-trend')) return success(mockTrend);
  if (matchUrl(url, '/dashboard/department-headcount')) return success(mockHeadcount);
  if (matchUrl(url, '/dashboard/recent-leaves')) return success(mockLeaves.slice(0, 5));

  // 2. Employees
  if (matchUrl(url, '/employees') && method === 'get') return page(mockEmployees);
  if (matchUrl(url, '/employees') && method === 'post') {
    return success({ ...mockEmployees[0], id: 999 }); // Fake created
  }
  if (url.match(/\/employees\/\d+$/) && method === 'get') return success(mockEmployees[0]);

  // 3. Departments
  if (matchUrl(url, '/departments') && method === 'get') return success([
    { 
      id: 1, 
      name: 'Engineering', 
      code: 'ENG',
      description: 'Tech team, software development and infrastructure.',
      employeeCount: 45,
      location: 'Floor 4',
      budget: 1500000,
      head: { fullName: 'Jane Doe' }
    },
    { 
      id: 2, 
      name: 'Human Resources', 
      code: 'HR',
      description: 'Employee relations, recruitment, and benefits.',
      employeeCount: 12,
      location: 'Floor 2',
      budget: 350000,
      head: { fullName: 'Michael Scott' }
    },
    { 
      id: 3, 
      name: 'Sales', 
      code: 'SLS',
      description: 'B2B sales and revenue generation.',
      employeeCount: 28,
      location: 'Floor 3',
      budget: 850000,
      head: { fullName: 'Dwight Schrute' }
    },
    { 
      id: 4, 
      name: 'Marketing', 
      code: 'MKT',
      description: 'Brand management and digital marketing campaigns.',
      employeeCount: 15,
      location: 'Floor 3',
      budget: 600000,
      head: { fullName: 'Kelly Kapoor' }
    },
    { 
      id: 5, 
      name: 'Finance', 
      code: 'FIN',
      description: 'Accounting, payroll, and financial planning.',
      employeeCount: 8,
      location: 'Floor 5',
      budget: 200000,
      head: { fullName: 'Oscar Martinez' }
    },
    { 
      id: 6, 
      name: 'Customer Support', 
      code: 'CS',
      description: 'Client success and technical support.',
      employeeCount: 35,
      location: 'Floor 2',
      budget: 500000,
      head: { fullName: 'Pam Beesly' }
    }
  ]);

  // 4. Attendance
  if (matchUrl(url, '/attendance/today/stats')) return success(mockAttendanceStats);
  if (matchUrl(url, '/attendance') && method === 'get') return page(mockAttendance);

  // 5. Leaves
  if (matchUrl(url, '/leaves/types')) return success([{ id: 1, name: 'Annual Leave', defaultDays: 20 }, { id: 2, name: 'Sick Leave', defaultDays: 10 }]);
  if (matchUrl(url, '/leaves/balance')) return success([{ leaveType: { name: 'Annual Leave' }, totalDays: 20, usedDays: 5, pendingDays: 0, balance: 15 }]);
  if (matchUrl(url, '/leaves') && method === 'get') return page(mockLeaves);

  // 6. Notifications
  if (matchUrl(url, '/notifications/unread-count')) return success({ count: 2 });
  if (matchUrl(url, '/notifications')) return success([{ id: 1, message: 'Welcome to Demo Mode!', createdAt: new Date().toISOString(), isRead: false }]);

  // Default fallback
  console.log(`[Mock] Unhandled request: ${method.toUpperCase()} ${url}`);
  return success(null);
};

export const getDemoUser = (role: UserRole) => {
  return {
    ...mockUser,
    role,
  };
};
