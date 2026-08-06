import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, CheckCircle2, XCircle, AlertCircle, Download } from 'lucide-react';
import { attendanceApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatTime } from '@/utils/formatters';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  const clockInMutation = useMutation({
    mutationFn: () => attendanceApi.clockIn(user!.employeeId!),
    onSuccess: () => { toast.success('Clocked in successfully'); queryClient.invalidateQueries({ queryKey: ['attendance'] }); queryClient.invalidateQueries({ queryKey: ['attendance-stats'] }); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to clock in'),
  });

  const clockOutMutation = useMutation({
    mutationFn: () => attendanceApi.clockOut(user!.employeeId!),
    onSuccess: () => { toast.success('Clocked out successfully'); queryClient.invalidateQueries({ queryKey: ['attendance'] }); queryClient.invalidateQueries({ queryKey: ['attendance-stats'] }); },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to clock out'),
  });

  const handleClockInOut = (action: 'in' | 'out') => {
    if (action === 'in') clockInMutation.mutate();
    else clockOutMutation.mutate();
  };

  const { data: statsData } = useQuery({
    queryKey: ['attendance-stats'],
    queryFn: attendanceApi.getTodayStats,
    refetchInterval: 30000,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['attendance', { date, status, page }],
    queryFn: () => attendanceApi.getAll({ 
      date, 
      status: status || undefined, 
      employeeId: user?.role === 'ROLE_EMPLOYEE' ? user.employeeId : undefined,
      page, 
      size: 25 
    }),
    placeholderData: (prev) => prev,
  });

  const stats = statsData?.data?.data;
  const records = data?.data?.data?.content ?? [];
  const totalElements = data?.data?.data?.totalElements ?? 0;
  const totalPages = data?.data?.data?.totalPages ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Attendance</h1>
        <div className="flex items-center gap-2">
          {user?.role === 'ROLE_EMPLOYEE' && (
            <>
              <button 
                className="btn btn-success btn-sm"
                onClick={() => handleClockInOut('in')}
                disabled={clockInMutation.isPending}
              >
                <Clock size={14} /> Clock In
              </button>
              <button 
                className="btn btn-danger btn-sm"
                onClick={() => handleClockInOut('out')}
                disabled={clockOutMutation.isPending}
              >
                <Clock size={14} /> Clock Out
              </button>
            </>
          )}
          <input
            type="date"
            value={date}
            onChange={(e) => { setDate(e.target.value); setPage(0); }}
            className="form-input w-auto"
          />
          <button className="btn btn-secondary btn-sm"><Download size={14} /> Export</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Present',  value: stats?.present,  icon: <CheckCircle2 size={20} className="text-green-600" />, color: '#DCFCE7' },
          { label: 'Absent',   value: stats?.absent,   icon: <XCircle size={20} className="text-red-600" />,        color: '#FEE2E2' },
          { label: 'Late',     value: stats?.late,     icon: <AlertCircle size={20} className="text-amber-600" />, color: '#FEF3C7' },
          { label: 'On Leave', value: stats?.onLeave,  icon: <Clock size={20} className="text-blue-600" />,         color: '#DBEAFE' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: s.color }}>
                {s.icon}
              </div>
              <span className="text-3xl font-bold mono" style={{ color: 'var(--text-primary)' }}>
                {s.value ?? '—'}
              </span>
            </div>
            <p className="text-xs font-medium mt-2" style={{ color: 'var(--text-muted)' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card p-4 flex items-center gap-3">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} className="form-input w-auto">
          <option value="">All Statuses</option>
          {['PRESENT','ABSENT','LATE','HALF_DAY','ON_LEAVE','HOLIDAY'].map((s) => (
            <option key={s} value={s}>{s.replace('_', ' ')}</option>
          ))}
        </select>
        {status && (
          <button className="btn btn-ghost btn-sm" onClick={() => setStatus('')}>Clear</button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : records.length === 0 ? (
          <div className="empty-state py-10">
            <Clock size={40} className="empty-state-icon mx-auto mb-3" />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No attendance records</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>for selected date and filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  {['Employee', 'Clock In', 'Clock Out', 'Working Hrs', 'Overtime', 'Status', 'Late'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar src={r.employee?.profilePicture} name={r.employee?.fullName ?? 'U'} size="sm" />
                        <div>
                          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{r.employee?.fullName}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{r.employee?.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="mono text-sm" style={{ color: r.clockIn ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {formatTime(r.clockIn)}
                    </td>
                    <td className="mono text-sm" style={{ color: r.clockOut ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {formatTime(r.clockOut)}
                    </td>
                    <td className="mono text-sm" style={{ color: 'var(--text-primary)' }}>
                      {r.workingHours != null ? `${r.workingHours.toFixed(1)}h` : '—'}
                    </td>
                    <td className="mono text-sm" style={{ color: r.overtimeHours ? '#D97706' : 'var(--text-muted)' }}>
                      {r.overtimeHours ? `+${r.overtimeHours.toFixed(1)}h` : '—'}
                    </td>
                    <td><Badge variant={r.status}>{r.status.replace('_', ' ')}</Badge></td>
                    <td>
                      {r.late ? (
                        <span className="badge badge-on-leave">Late</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && records.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            <span>{totalElements} total records</span>
            <div className="flex items-center gap-2">
              <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span>Page {page + 1} of {totalPages}</span>
              <button className="btn btn-secondary btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
