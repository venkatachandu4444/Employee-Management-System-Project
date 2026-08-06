import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, CheckCircle2, Loader2, Download, Receipt } from 'lucide-react';
import { payrollApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import type { Payroll } from '@/types';
import toast from 'react-hot-toast';

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

// ─── Employee View ─────────────────────────────────────────────
function EmployeePayrollPage() {
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['payrolls', 'mine', page],
    queryFn: () => payrollApi.getMyPayrolls({ page, size: 25 }),
  });

  const payrolls = (data?.data?.data?.content ?? []) as Payroll[];
  const totalElements = data?.data?.data?.totalElements ?? 0;
  const totalPages = data?.data?.data?.totalPages ?? 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>My Payslips</h1>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : payrolls.length === 0 ? (
          <div className="empty-state py-12">
            <Receipt size={40} className="empty-state-icon mx-auto mb-3 opacity-30" />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No payslips available</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Base Salary</th>
                  <th>Bonus</th>
                  <th>Deductions</th>
                  <th>Net Pay</th>
                  <th>Status</th>
                  <th>Payment Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((payroll) => (
                  <tr key={payroll.id}>
                    <td className="font-medium">{payroll.periodMonth} {payroll.periodYear}</td>
                    <td className="mono">{formatCurrency(payroll.baseSalary)}</td>
                    <td className="mono text-green-600">+{formatCurrency(payroll.bonus)}</td>
                    <td className="mono text-red-600">-{formatCurrency(payroll.deductions)}</td>
                    <td className="mono font-semibold" style={{ color: 'var(--text-primary)' }}>{formatCurrency(payroll.netPay)}</td>
                    <td><Badge variant={payroll.status === 'PAID' ? 'green' : 'amber'}>{payroll.status}</Badge></td>
                    <td className="text-sm" style={{ color: 'var(--text-muted)' }}>
                      {payroll.paymentDate ? new Date(payroll.paymentDate).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" disabled={payroll.status !== 'PAID'}>
                        <Download size={14} /> Download
                      </button>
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

// ─── Admin View ────────────────────────────────────────────────
function AdminPayrollPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['payrolls', 'all', page],
    queryFn: () => payrollApi.getAll({ page, size: 25 }),
  });

  const generateMutation = useMutation({
    mutationFn: (payload: { month: string; year: number }) => payrollApi.generate(payload.month, payload.year),
    onSuccess: () => {
      toast.success('Payroll generated successfully');
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Failed to generate payroll';
      toast.error(message);
    }
  });

  const payMutation = useMutation({
    mutationFn: (id: number) => payrollApi.markAsPaid(id),
    onSuccess: () => {
      toast.success('Payroll marked as paid');
      queryClient.invalidateQueries({ queryKey: ['payrolls'] });
    },
  });

  const payrolls = (data?.data?.data?.content ?? []) as Payroll[];
  const totalElements = data?.data?.data?.totalElements ?? 0;
  const totalPages = data?.data?.data?.totalPages ?? 0;

  const handleGenerate = () => {
    const month = prompt('Enter month (e.g., August):');
    if (!month) return;
    const year = prompt('Enter year (e.g., 2026):', new Date().getFullYear().toString());
    if (!year) return;
    
    generateMutation.mutate({ month, year: parseInt(year) });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Company Payroll</h1>
        <button 
          className="btn btn-primary" 
          onClick={handleGenerate}
          disabled={generateMutation.isPending}
        >
          {generateMutation.isPending ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><CreditCard size={16} /> Generate Payroll</>}
        </button>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
        ) : payrolls.length === 0 ? (
          <div className="empty-state py-12">
            <CreditCard size={40} className="empty-state-icon mx-auto mb-3 opacity-30" />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No payroll records</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Click "Generate Payroll" to calculate this month's salaries</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Period</th>
                  <th>Base</th>
                  <th>Net Pay</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((payroll) => (
                  <tr key={payroll.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="font-medium" style={{ color: 'var(--text-primary)' }}>{payroll.employeeName}</div>
                      </div>
                    </td>
                    <td className="text-sm">{payroll.periodMonth} {payroll.periodYear}</td>
                    <td className="mono text-sm">{formatCurrency(payroll.baseSalary)}</td>
                    <td className="mono font-semibold" style={{ color: 'var(--text-primary)' }}>{formatCurrency(payroll.netPay)}</td>
                    <td><Badge variant={payroll.status === 'PAID' ? 'green' : 'amber'}>{payroll.status}</Badge></td>
                    <td>
                      {payroll.status === 'PENDING' ? (
                        <button 
                          className="btn btn-success btn-sm"
                          onClick={() => payMutation.mutate(payroll.id)}
                          disabled={payMutation.isPending}
                        >
                          <CheckCircle2 size={14} /> Mark Paid
                        </button>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Paid on {new Date(payroll.paymentDate!).toLocaleDateString()}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        
        {!isLoading && payrolls.length > 0 && (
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

// ─── Root ──────────────────────────────────────────────────────
export default function PayrollPage() {
  const { user } = useAuth();
  if (user?.role === 'ROLE_EMPLOYEE') return <EmployeePayrollPage />;
  return <AdminPayrollPage />;
}
