import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users, UserCheck, UserX, CalendarClock, Clock3,
  Building2, Cake, TrendingUp, TrendingDown,
  Briefcase
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { dashboardApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { formatDate } from '@/utils/formatters';
import type { LeaveRequest } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

const DEPT_COLORS = ['#1E40AF', '#16A34A', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#059669', '#9333EA'];

function StatCard({
  title, value, icon, color, trend, loading
}: {
  title: string; value?: number; icon: React.ReactNode;
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple';
  trend?: number; loading?: boolean;
}) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="flex items-center justify-between mb-4">
        <div
          className="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--bg-surface)' }}
        >
          {icon}
        </div>
        {trend != null && (
          <div
            className="flex items-center gap-1 text-xs font-medium"
            style={{ color: trend >= 0 ? '#16A34A' : '#DC2626' }}
          >
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-1"
          style={{ color: 'var(--text-muted)', letterSpacing: '0.06em' }}
        >
          {title}
        </p>
        {loading ? (
          <div className="skeleton h-8 w-20 mt-1" />
        ) : (
          <p className="text-3xl font-bold mono" style={{ color: 'var(--text-primary)' }}>
            {value?.toLocaleString() ?? '—'}
          </p>
        )}
      </div>
    </div>
  );
}

function RecentLeaveRow({ leave }: { leave: LeaveRequest }) {
  return (
    <tr className="hover:bg-opacity-50" style={{ borderBottom: leave.status === 'PENDING' ? '1px solid var(--border)' : undefined }}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar src={leave.employee.profilePicture} name={leave.employee.fullName} size="sm" />
          <div>
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{leave.employee.fullName}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{leave.employee.designation}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className="text-xs font-medium px-2 py-1 rounded"
          style={{ background: leave.leaveTypeColor + '20', color: leave.leaveTypeColor }}
        >
          {leave.leaveTypeName}
        </span>
      </td>
      <td className="px-4 py-3 text-sm mono" style={{ color: 'var(--text-secondary)' }}>
        {formatDate(leave.fromDate)} – {formatDate(leave.toDate)}
      </td>
      <td className="px-4 py-3">
        <Badge variant={leave.status}>{leave.status}</Badge>
      </td>
    </tr>
  );
}

function PageHeader({ title }: { title: string }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
      <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
    </div>
  );
}

function HRDashboard() {
  const { data: statsData, isLoading: statsLoading } = useQuery({ queryKey: ['dashboard', 'stats'], queryFn: dashboardApi.getStats });
  const { data: trendData, isLoading: trendLoading } = useQuery({ queryKey: ['dashboard', 'trend'], queryFn: () => dashboardApi.getAttendanceTrend(30) });
  const { data: headcountData } = useQuery({ queryKey: ['dashboard', 'headcount'], queryFn: dashboardApi.getDeptHeadcount });
  const { data: leavesData } = useQuery({ queryKey: ['dashboard', 'leaves'], queryFn: () => dashboardApi.getRecentLeaves(6) });

  const stats = statsData?.data?.data;
  const trend = trendData?.data?.data ?? [];
  const headcount = headcountData?.data?.data ?? [];
  const recentLeaves = (leavesData?.data?.data ?? []) as LeaveRequest[];

  const formattedTrend = trend.map((t) => ({ date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), present: t.count }));

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader title="Company Overview" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Employees" value={stats?.totalEmployees} icon={<Users size={20} style={{ color: '#1E40AF' }} />} color="blue" loading={statsLoading} />
        <StatCard title="Present Today" value={stats?.presentToday} icon={<UserCheck size={20} style={{ color: '#16A34A' }} />} color="green" loading={statsLoading} />
        <StatCard title="On Leave Today" value={stats?.onLeaveToday} icon={<CalendarClock size={20} style={{ color: '#D97706' }} />} color="amber" loading={statsLoading} />
        <StatCard title="Pending Approvals" value={stats?.pendingLeaves} icon={<Clock3 size={20} style={{ color: '#DC2626' }} />} color="red" loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Attendance Trend</h3>
          {trendLoading ? <div className="skeleton h-48 w-full" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={formattedTrend}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E40AF" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1E40AF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="present" name="Present" stroke="#1E40AF" strokeWidth={2} fill="url(#areaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>By Department</h3>
          {headcount.length === 0 ? <div className="skeleton h-48 w-full" /> : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={headcount} cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="count" nameKey="department" paddingAngle={2}>
                    {headcount.map((_, i) => <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px', color: 'var(--text-primary)' }}
                    formatter={(value, name) => [value, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div className="mt-3 space-y-1.5">
                {headcount.map((dept, i) => (
                  <div key={dept.department} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        style={{
                          display: 'inline-block',
                          width: 10, height: 10,
                          borderRadius: '50%',
                          background: DEPT_COLORS[i % DEPT_COLORS.length],
                          flexShrink: 0,
                        }}
                      />
                      <span className="text-xs truncate" style={{ color: 'var(--text-secondary)', maxWidth: 120 }}>
                        {dept.department}
                      </span>
                    </div>
                    <span className="text-xs font-semibold mono" style={{ color: 'var(--text-primary)' }}>
                      {dept.count}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Recent Leave Requests</h3>
            <a href="/leaves" className="text-xs font-medium" style={{ color: 'var(--brand)' }}>View all →</a>
          </div>
          {recentLeaves.length === 0 ? (
            <div className="empty-state py-10">
              <CalendarClock size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No leave requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Employee', 'Type', 'Duration', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>{recentLeaves.map((leave) => <RecentLeaveRow key={leave.id} leave={leave} />)}</tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cake size={16} style={{ color: 'var(--brand)' }} />
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Today's Birthdays</h3>
          </div>
          {(stats?.todayBirthdays ?? []).length === 0 ? (
            <div className="text-center py-6">
              <Cake size={32} className="mx-auto mb-2 opacity-20" />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No birthdays today</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats!.todayBirthdays!.map((emp) => (
                <div key={emp.id} className="flex items-center gap-3">
                  <Avatar src={emp.profilePicture} name={emp.fullName} size="sm" />
                  <div>
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{emp.fullName}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.designation}</div>
                  </div>
                  <span className="ml-auto text-lg">🎂</span>
                </div>
              ))}
            </div>
          )}
          <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={16} style={{ color: 'var(--brand)' }} />
              <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Departments</span>
              <span className="ml-auto mono text-sm font-semibold" style={{ color: 'var(--brand)' }}>{stats?.totalDepartments}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManagerDashboard() {
  const { data: statsData, isLoading: statsLoading } = useQuery({ queryKey: ['dashboard', 'stats'], queryFn: dashboardApi.getStats });
  const { data: leavesData } = useQuery({ queryKey: ['dashboard', 'leaves'], queryFn: () => dashboardApi.getRecentLeaves(6) });
  const stats = statsData?.data?.data;
  const recentLeaves = (leavesData?.data?.data ?? []) as LeaveRequest[];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader title="My Department Overview" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Team Members" value={stats?.totalEmployees} icon={<Users size={20} style={{ color: '#1E40AF' }} />} color="blue" loading={statsLoading} />
        <StatCard title="Present Today" value={stats?.presentToday} icon={<UserCheck size={20} style={{ color: '#16A34A' }} />} color="green" loading={statsLoading} />
        <StatCard title="Absent Today" value={stats?.absentToday} icon={<UserX size={20} style={{ color: '#D97706' }} />} color="amber" loading={statsLoading} />
        <StatCard title="Action Required" value={stats?.pendingLeaves} icon={<Clock3 size={20} style={{ color: '#DC2626' }} />} color="red" loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-3 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Pending Approvals (Team)</h3>
            <a href="/leaves" className="text-xs font-medium" style={{ color: 'var(--brand)' }}>Review all →</a>
          </div>
          {recentLeaves.length === 0 ? (
            <div className="empty-state py-10">
              <CalendarClock size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No pending approvals for your team</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Employee', 'Type', 'Duration', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>{recentLeaves.map((leave) => <RecentLeaveRow key={leave.id} leave={leave} />)}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const { data: statsData, isLoading: statsLoading } = useQuery({ queryKey: ['dashboard', 'stats'], queryFn: dashboardApi.getStats });
  const { data: leavesData } = useQuery({ queryKey: ['dashboard', 'leaves'], queryFn: () => dashboardApi.getRecentLeaves(6) });
  const stats = statsData?.data?.data;
  const recentLeaves = (leavesData?.data?.data ?? []) as LeaveRequest[];

  return (
    <div className="space-y-8 animate-fade-in">
      <PageHeader title="My Workspace" />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Leaves Taken" value={stats?.totalLeavesTaken} icon={<Briefcase size={20} style={{ color: '#1E40AF' }} />} color="blue" loading={statsLoading} />
        <StatCard title="Pending Requests" value={stats?.pendingLeaves} icon={<Clock3 size={20} style={{ color: '#DC2626' }} />} color="amber" loading={statsLoading} />
        <StatCard title="Present Today" value={stats?.presentToday} icon={<UserCheck size={20} style={{ color: '#16A34A' }} />} color="green" loading={statsLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-3 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>My Recent Requests</h3>
            <a href="/leaves" className="text-xs font-medium" style={{ color: 'var(--brand)' }}>View history →</a>
          </div>
          {recentLeaves.length === 0 ? (
            <div className="empty-state py-10">
              <CalendarClock size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>You have no leave requests</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Employee', 'Type', 'Duration', 'Status'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>{recentLeaves.map((leave) => <RecentLeaveRow key={leave.id} leave={leave} />)}</tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (!user) return null;

  if (user.role === 'ROLE_EMPLOYEE') {
    return <EmployeeDashboard />;
  }
  
  if (user.role === 'ROLE_MANAGER') {
    return <ManagerDashboard />;
  }

  // HR roles
  return <HRDashboard />;
}
