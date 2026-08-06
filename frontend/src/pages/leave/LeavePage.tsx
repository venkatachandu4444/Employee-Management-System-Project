import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, XCircle, Clock, PlusCircle, Send, AlertCircle } from 'lucide-react';
import { leaveApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDate } from '@/utils/formatters';
import { useAuth } from '@/contexts/AuthContext';
import type { LeaveRequest } from '@/types';
import toast from 'react-hot-toast';

// ─── Apply Leave Schema ────────────────────────────────────────
const applySchema = z.object({
  leaveTypeId: z.string().min(1, 'Select a leave type'),
  fromDate: z.string().min(1, 'From date is required'),
  toDate: z.string().min(1, 'To date is required'),
  reason: z.string().min(5, 'Please provide a reason (min 5 chars)'),
});
type ApplyFormData = z.infer<typeof applySchema>;

// ─── Employee view: Apply + Status ────────────────────────────
function EmployeeLeavePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);

  const { data: typesData } = useQuery({
    queryKey: ['leave-types'],
    queryFn: leaveApi.getTypes,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['leaves', 'mine', status],
    queryFn: () => leaveApi.getAll({ 
      status: status || undefined, 
      employeeId: user?.employeeId,
      page: 0, 
      size: 50 
    }),
  });

  const applyMutation = useMutation({
    mutationFn: (payload: { employeeId: number; leaveTypeId: number; fromDate: string; toDate: string; days: number; reason: string }) =>
      leaveApi.apply(payload),
    onSuccess: () => {
      toast.success('Leave application submitted!');
      queryClient.invalidateQueries({ queryKey: ['leaves', 'mine'] });
      setShowForm(false);
      reset();
    },
    onError: () => toast.error('Failed to submit leave request'),
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm<ApplyFormData>({
    resolver: zodResolver(applySchema),
  });

  const leaveTypes = typesData?.data?.data ?? [];
  const leaves = (data?.data?.data?.content ?? []) as LeaveRequest[];

  const onSubmit = (data: ApplyFormData) => {
    if (!user?.employeeId) {
      toast.error('User employee profile not found');
      return;
    }
    const start = new Date(data.fromDate);
    const end = new Date(data.toDate);
    if (end < start) {
      toast.error('To date must be after from date');
      return;
    }
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    applyMutation.mutate({
      employeeId: user.employeeId,
      leaveTypeId: Number(data.leaveTypeId),
      fromDate: data.fromDate,
      toDate: data.toDate,
      days: diffDays,
      reason: data.reason,
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Apply for Leave</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={15} /> {showForm ? 'Cancel' : 'New Application'}
        </button>
      </div>

      {/* Application Form */}
      {showForm && (
        <div className="card p-6 animate-fade-in">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>New Leave Application</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4" noValidate>
            <div>
              <label className="form-label">Leave Type</label>
              <select className={`form-input ${errors.leaveTypeId ? 'error' : ''}`} {...register('leaveTypeId')}>
                <option value="">Select type...</option>
                {leaveTypes.map((t: { id: number; name: string }) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              {errors.leaveTypeId && <p className="form-error"><AlertCircle size={12} />{errors.leaveTypeId.message}</p>}
            </div>

            <div />

            <div>
              <label className="form-label">From Date</label>
              <input type="date" className={`form-input ${errors.fromDate ? 'error' : ''}`} {...register('fromDate')} />
              {errors.fromDate && <p className="form-error"><AlertCircle size={12} />{errors.fromDate.message}</p>}
            </div>

            <div>
              <label className="form-label">To Date</label>
              <input type="date" className={`form-input ${errors.toDate ? 'error' : ''}`} {...register('toDate')} />
              {errors.toDate && <p className="form-error"><AlertCircle size={12} />{errors.toDate.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="form-label">Reason</label>
              <textarea
                rows={3}
                placeholder="Briefly describe the reason for your leave..."
                className={`form-input h-auto py-2 resize-none ${errors.reason ? 'error' : ''}`}
                style={{ height: 80 }}
                {...register('reason')}
              />
              {errors.reason && <p className="form-error"><AlertCircle size={12} />{errors.reason.message}</p>}
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button type="submit" disabled={applyMutation.isPending} className="btn btn-primary">
                {applyMutation.isPending ? <><Clock size={14} className="animate-spin" /> Submitting...</> : <><Send size={14} /> Submit Application</>}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Status Filter */}
      <div className="card p-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Status:</span>
        {['', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className="btn btn-sm"
            style={{
              background: status === s ? 'var(--brand)' : 'var(--bg-surface)',
              color: status === s ? 'white' : 'var(--text-secondary)',
              border: '1px solid',
              borderColor: status === s ? 'var(--brand)' : 'var(--border)',
            }}
          >
            {s === '' ? 'All' : s}
          </button>
        ))}
      </div>

      {/* My Applications */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b font-semibold text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
          My Leave Applications
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : leaves.length === 0 ? (
          <div className="empty-state py-12">
            <Clock size={40} className="empty-state-icon mx-auto mb-3 opacity-30" />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No leave requests found</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Click "New Application" to apply</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  {['Leave Type', 'From', 'To', 'Days', 'Reason', 'Status', 'Reviewed By'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td>
                      <span
                        className="text-xs font-medium px-2 py-1 rounded"
                        style={{ background: (leave.leaveTypeColor ?? '#3B82F6') + '20', color: leave.leaveTypeColor ?? '#3B82F6' }}
                      >
                        {leave.leaveTypeName}
                      </span>
                    </td>
                    <td className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>{formatDate(leave.fromDate)}</td>
                    <td className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>{formatDate(leave.toDate)}</td>
                    <td className="mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{leave.days}d</td>
                    <td><p className="text-xs max-w-xs truncate" style={{ color: 'var(--text-secondary)' }}>{leave.reason}</p></td>
                    <td><Badge variant={leave.status}>{leave.status}</Badge></td>
                    <td className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {leave.approvedByName ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── HR/Manager view: Approve/Reject all leaves ───────────────
function AdminLeavePage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('PENDING');
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['leaves', { status, page }],
    queryFn: () => leaveApi.getAll({ status: status || undefined, page, size: 25 }),
    placeholderData: (prev) => prev,
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => leaveApi.approve(id),
    onSuccess: () => { toast.success('Leave approved'); queryClient.invalidateQueries({ queryKey: ['leaves'] }); },
    onError: () => toast.error('Failed to approve leave'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => leaveApi.reject(id, reason),
    onSuccess: () => { toast.success('Leave rejected'); queryClient.invalidateQueries({ queryKey: ['leaves'] }); },
    onError: () => toast.error('Failed to reject leave'),
  });

  const leaves = data?.data?.data?.content ?? [];
  const totalElements = data?.data?.data?.totalElements ?? 0;
  const totalPages = data?.data?.data?.totalPages ?? 0;

  const handleReject = (leave: LeaveRequest) => {
    const reason = prompt(`Reason for rejecting ${leave.employee.fullName}'s leave?`);
    if (reason != null) rejectMutation.mutate({ id: leave.id, reason });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Leave Management</h1>
      </div>

      <div className="card p-4 flex flex-wrap items-center gap-2">
        {['', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatus(s); setPage(0); }}
            className="btn btn-sm"
            style={{
              background: status === s ? 'var(--brand)' : 'var(--bg-surface)',
              color: status === s ? 'white' : 'var(--text-secondary)',
              border: '1px solid',
              borderColor: status === s ? 'var(--brand)' : 'var(--border)',
            }}
          >
            {s === '' ? 'All' : s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : leaves.length === 0 ? (
          <div className="empty-state py-12">
            <Clock size={40} className="empty-state-icon mx-auto mb-3" />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No leave requests</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  {['Employee', 'Leave Type', 'From', 'To', 'Days', 'Reason', 'Status', 'Actions'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar src={leave.employee.profilePicture} name={leave.employee.fullName} size="sm" />
                        <div>
                          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{leave.employee.fullName}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{leave.employee.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className="text-xs font-medium px-2 py-1 rounded"
                        style={{ background: (leave.leaveTypeColor ?? '#3B82F6') + '20', color: leave.leaveTypeColor ?? '#3B82F6' }}
                      >
                        {leave.leaveTypeName}
                      </span>
                    </td>
                    <td className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>{formatDate(leave.fromDate)}</td>
                    <td className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>{formatDate(leave.toDate)}</td>
                    <td className="mono text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{leave.days}d</td>
                    <td><p className="text-xs max-w-xs truncate" style={{ color: 'var(--text-secondary)' }}>{leave.reason}</p></td>
                    <td><Badge variant={leave.status}>{leave.status}</Badge></td>
                    <td>
                      {leave.status === 'PENDING' && (
                        <div className="flex items-center gap-1">
                          <button className="btn btn-success btn-sm" onClick={() => approveMutation.mutate(leave.id)} disabled={approveMutation.isPending}>
                            <CheckCircle2 size={12} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(leave)} disabled={rejectMutation.isPending}>
                            <XCircle size={12} />
                          </button>
                        </div>
                      )}
                      {leave.status !== 'PENDING' && (
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {leave.approvedByName ? `By ${leave.approvedByName}` : '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && leaves.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}>
            <span>{totalElements} total requests</span>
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

// ─── Root: route by role ───────────────────────────────────────
export default function LeavePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'my_leaves' | 'manage_leaves'>(
    user?.role === 'ROLE_EMPLOYEE' ? 'my_leaves' : 'manage_leaves'
  );

  if (user?.role === 'ROLE_EMPLOYEE') {
    return <EmployeeLeavePage />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex gap-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <button
          className={`pb-2 px-2 font-medium transition-colors ${activeTab === 'manage_leaves' ? 'border-b-2' : 'opacity-60'}`}
          style={{ borderColor: activeTab === 'manage_leaves' ? 'var(--brand)' : 'transparent', color: activeTab === 'manage_leaves' ? 'var(--brand)' : 'var(--text-primary)' }}
          onClick={() => setActiveTab('manage_leaves')}
        >
          Manage Leaves
        </button>
        <button
          className={`pb-2 px-2 font-medium transition-colors ${activeTab === 'my_leaves' ? 'border-b-2' : 'opacity-60'}`}
          style={{ borderColor: activeTab === 'my_leaves' ? 'var(--brand)' : 'transparent', color: activeTab === 'my_leaves' ? 'var(--brand)' : 'var(--text-primary)' }}
          onClick={() => setActiveTab('my_leaves')}
        >
          My Leave Applications
        </button>
      </div>
      
      {activeTab === 'manage_leaves' ? (
        <div className="mt-4"><AdminLeavePage /></div>
      ) : (
        <div className="mt-4"><EmployeeLeavePage /></div>
      )}
    </div>
  );
}
