import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Search, Filter, LayoutList, LayoutGrid, Download,
  Upload, MoreHorizontal, Eye, Edit2, Trash2, UserX, ChevronUp, ChevronDown
} from 'lucide-react';
import { employeeApi, departmentApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDate, formatCurrency, calculateTenure } from '@/utils/formatters';
import { useAuth } from '@/contexts/AuthContext';
import type { Employee } from '@/types';
import toast from 'react-hot-toast';

const PAGE_SIZE_OPTIONS = [10, 25, 50];

export default function EmployeeListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(25);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selected, setSelected] = useState<number[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ['employees', { page, size, search, deptFilter, statusFilter, sortBy, sortDir }],
    queryFn: () => employeeApi.getAll({ page, size, search, departmentId: deptFilter || undefined, status: statusFilter || undefined, sortBy, sortDir }),
    placeholderData: (prev) => prev,
  });

  const { data: deptData } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => employeeApi.delete(id),
    onSuccess: () => {
      toast.success('Employee deleted');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: () => toast.error('Failed to delete employee'),
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const importMutation = useMutation({
    mutationFn: (file: File) => employeeApi.importCsv(file),
    onSuccess: () => {
      toast.success('Employees imported successfully');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: () => toast.error('Failed to import employees'),
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importMutation.mutate(file);
      e.target.value = '';
    }
  };

  const handleExport = async () => {
    try {
      const response = await employeeApi.exportCsv();
      const url = window.URL.createObjectURL(new Blob([response.data as any]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'employees.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      toast.error('Failed to export employees');
    }
  };

  const employees = data?.data?.data?.content ?? [];
  const totalElements = data?.data?.data?.totalElements ?? 0;
  const totalPages = data?.data?.data?.totalPages ?? 0;
  const departments = deptData?.data?.data ?? [];

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return null;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  const handleSelectAll = () => {
    if (selected.length === employees.length) {
      setSelected([]);
    } else {
      setSelected(employees.map((e) => e.id));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Employees</h1>
          <span
            className="badge"
            style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
          >
            {totalElements} total
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['ROLE_HR'].includes(user?.role || '') && (
            <>
              <input
                type="file"
                accept=".csv"
                ref={fileInputRef}
                className="hidden"
                onChange={handleImport}
              />
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={importMutation.isPending}
              >
                {importMutation.isPending ? <LoadingSpinner size="sm" /> : <Upload size={14} />} Import
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleExport}>
                <Download size={14} /> Export
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/employees/new')}
              >
                <Plus size={14} /> Add Employee
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter bar */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search by name, ID, email..."
              className="form-input pl-8"
            />
          </div>

          {/* Department filter */}
          <select
            value={deptFilter}
            onChange={(e) => { setDeptFilter(e.target.value); setPage(0); }}
            className="form-input w-auto"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
            className="form-input w-auto"
          >
            <option value="">All Statuses</option>
            {['ACTIVE', 'INACTIVE', 'ON_LEAVE', 'PROBATION', 'TERMINATED'].map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>

          {(search || deptFilter || statusFilter) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setSearch(''); setDeptFilter(''); setStatusFilter(''); setPage(0); }}
            >
              Clear filters
            </button>
          )}

          {/* View toggle */}
          <div className="ml-auto flex items-center rounded-md overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            <button
              className={`px-3 py-1.5 text-sm transition-colors ${view === 'table' ? 'text-white' : ''}`}
              style={{ background: view === 'table' ? 'var(--brand)' : 'var(--bg-card)', color: view === 'table' ? 'white' : 'var(--text-muted)' }}
              onClick={() => setView('table')}
            >
              <LayoutList size={14} />
            </button>
            <button
              className={`px-3 py-1.5 text-sm transition-colors ${view === 'grid' ? 'text-white' : ''}`}
              style={{ background: view === 'grid' ? 'var(--brand)' : 'var(--bg-card)', color: view === 'grid' ? 'white' : 'var(--text-muted)' }}
              onClick={() => setView('grid')}
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.length > 0 && (
        <div
          className="flex items-center gap-4 px-4 py-3 rounded-md text-sm"
          style={{ background: 'var(--brand-light)', border: '1px solid var(--brand)', borderColor: '#BFDBFE' }}
        >
          <span style={{ color: 'var(--brand)' }}>{selected.length} employees selected</span>
          <button className="btn btn-secondary btn-sm ml-auto"><Download size={12} /> Export</button>
          <button className="btn btn-danger btn-sm">Delete Selected</button>
        </div>
      )}

      {/* Table View */}
      {view === 'table' && (
        <div className="card overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <LoadingSpinner size="lg" />
            </div>
          ) : employees.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              <p className="text-base font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>No employees found</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
                {search || deptFilter || statusFilter
                  ? 'Try adjusting your filters'
                  : 'Add your first employee to get started'}
              </p>
              {!search && !deptFilter && !statusFilter && user?.role === 'ROLE_HR' && (
                <button className="btn btn-primary" onClick={() => navigate('/employees/new')}>
                  <Plus size={14} /> Add Employee
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-10">
                      <input
                        type="checkbox"
                        checked={selected.length === employees.length && employees.length > 0}
                        onChange={handleSelectAll}
                        style={{ accentColor: 'var(--brand)' }}
                      />
                    </th>
                    {[
                      { label: 'Employee',    field: 'firstName' },
                      { label: 'ID',          field: 'employeeCode' },
                      { label: 'Department',  field: null },
                      { label: 'Designation', field: 'designation' },
                      { label: 'Status',      field: 'status' },
                      { label: 'Joined',      field: 'joiningDate' },
                    ].map((col) => (
                      <th
                        key={col.label}
                        onClick={col.field ? () => handleSort(col.field!) : undefined}
                        className={col.field ? 'cursor-pointer select-none' : ''}
                      >
                        <div className="flex items-center gap-1">
                          {col.label}
                          {col.field && <SortIcon field={col.field} />}
                        </div>
                      </th>
                    ))}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(emp.id)}
                          onChange={() => setSelected((prev) =>
                            prev.includes(emp.id) ? prev.filter((id) => id !== emp.id) : [...prev, emp.id]
                          )}
                          style={{ accentColor: 'var(--brand)' }}
                        />
                      </td>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar src={emp.profilePicture} name={emp.fullName} size="sm" />
                          <div>
                            <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                              {emp.fullName}
                            </div>
                            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="mono text-xs" style={{ color: 'var(--text-muted)' }}>{emp.employeeCode}</span>
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        {emp.department?.name ?? '—'}
                      </td>
                      <td className="text-sm" style={{ color: 'var(--text-primary)' }}>{emp.designation}</td>
                      <td>
                        <Badge variant={emp.status}>{emp.status.replace('_', ' ')}</Badge>
                      </td>
                      <td>
                        <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {formatDate(emp.joiningDate)}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/employees/${emp.id}`)}
                            aria-label="View employee"
                          >
                            <Eye size={14} />
                          </button>
                          {user?.role === 'ROLE_HR' && (
                            <>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => navigate(`/employees/${emp.id}/edit`)}
                                aria-label="Edit employee"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  if (confirm(`Delete ${emp.fullName}? This cannot be undone.`)) {
                                    deleteMutation.mutate(emp.id);
                                  }
                                }}
                                aria-label="Delete employee"
                                style={{ color: 'var(--danger)' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && employees.length > 0 && (
            <div
              className="flex items-center justify-between px-4 py-3 border-t text-sm"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              <span>
                Showing {page * size + 1}–{Math.min((page + 1) * size, totalElements)} of {totalElements} employees
              </span>
              <div className="flex items-center gap-2">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </button>
                <span className="px-3">Page {page + 1} of {totalPages}</span>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span>Rows per page:</span>
                <select
                  value={size}
                  onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}
                  className="form-input w-16 h-7 text-xs px-2"
                >
                  {PAGE_SIZE_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid View */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card p-5">
                  <div className="skeleton h-12 w-12 rounded-full mb-3" />
                  <div className="skeleton h-4 w-3/4 mb-2" />
                  <div className="skeleton h-3 w-1/2 mb-4" />
                  <div className="skeleton h-3 w-full" />
                </div>
              ))
            : employees.map((emp) => (
                <div key={emp.id} className="card p-5 hover:shadow-card-hover transition-shadow cursor-pointer"
                  onClick={() => navigate(`/employees/${emp.id}`)}>
                  <div className="flex items-start justify-between mb-4">
                    <Avatar src={emp.profilePicture} name={emp.fullName} size="lg" />
                    <Badge variant={emp.status}>{emp.status.replace('_', ' ')}</Badge>
                  </div>
                  <h3 className="font-semibold text-sm mb-0.5" style={{ color: 'var(--text-primary)' }}>{emp.fullName}</h3>
                  <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{emp.designation}</p>
                  <span
                    className="text-xs px-2 py-0.5 rounded border"
                    style={{ color: 'var(--text-secondary)', borderColor: 'var(--border)', background: 'var(--bg-surface)' }}
                  >
                    {emp.department?.name ?? 'No Department'}
                  </span>
                  <div
                    className="flex items-center justify-between mt-4 pt-4 border-t text-xs"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                  >
                    <span>{calculateTenure(emp.joiningDate)}</span>
                    <div className="flex gap-1">
                      {user?.role === 'ROLE_HR' && (
                        <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); navigate(`/employees/${emp.id}/edit`); }}>
                          <Edit2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
          }
        </div>
      )}
    </div>
  );
}
