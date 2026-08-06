import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Building2, Users, MapPin, DollarSign } from 'lucide-react';
import { departmentApi } from '@/api/services';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatCurrency } from '@/utils/formatters';
import type { Department } from '@/types';
import toast from 'react-hot-toast';

export default function DepartmentsPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['departments'],
    queryFn: departmentApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => departmentApi.delete(id),
    onSuccess: () => {
      toast.success('Department deleted');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err: unknown) => {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to delete');
    },
  });

  const createMutation = useMutation({
    mutationFn: departmentApi.create,
    onSuccess: () => {
      toast.success('Department created!');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setShowForm(false);
    },
    onError: (err: unknown) => {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to create department');
    },
  });

  const departments = data?.data?.data ?? [];

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    createMutation.mutate({
      name: fd.get('name') as string,
      code: fd.get('code') as string,
      description: fd.get('description') as string,
      location: fd.get('location') as string,
      budget: fd.get('budget') ? Number(fd.get('budget')) : undefined,
    } as Parameters<typeof departmentApi.create>[0]);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Departments</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          <Plus size={14} /> New Department
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="card p-6 animate-fade-in">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Create Department</h3>
          <form onSubmit={handleCreate}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="form-label required">Name</label>
                <input name="name" required className="form-input" placeholder="Engineering" />
              </div>
              <div>
                <label className="form-label required">Code</label>
                <input name="code" required className="form-input" placeholder="ENG" />
              </div>
              <div>
                <label className="form-label">Location</label>
                <input name="location" className="form-input" placeholder="Floor 4" />
              </div>
              <div>
                <label className="form-label">Annual Budget (USD)</label>
                <input name="budget" type="number" className="form-input" placeholder="500000" />
              </div>
              <div className="col-span-2">
                <label className="form-label">Description</label>
                <input name="description" className="form-input" placeholder="Department description..." />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={createMutation.isPending} className="btn btn-primary btn-sm">
                {createMutation.isPending ? 'Creating...' : 'Create Department'}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Departments Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => (
            <div key={dept.id} className="card p-5 hover:shadow-card-hover transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{ background: 'var(--brand-light)' }}>
                  <Building2 size={20} style={{ color: 'var(--brand)' }} />
                </div>
                <span
                  className="mono text-xs px-2 py-1 rounded"
                  style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                >
                  {dept.code}
                </span>
              </div>

              <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{dept.name}</h3>
              <p className="text-xs mb-4 line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                {dept.description ?? 'No description'}
              </p>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <Users size={12} /> {dept.employeeCount} employees
                </div>
                {dept.location && (
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <MapPin size={12} /> {dept.location}
                  </div>
                )}
                {dept.budget && (
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <DollarSign size={12} /> {formatCurrency(dept.budget)}
                  </div>
                )}
              </div>

              {dept.head && (
                <div
                  className="flex items-center gap-2 mt-4 pt-4 border-t"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white bg-blue-500">
                    {dept.head.fullName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>{dept.head.fullName}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Department Head</p>
                  </div>
                </div>
              )}

              <div
                className="flex items-center justify-end gap-2 mt-3 pt-3 border-t"
                style={{ borderColor: 'var(--border)' }}
              >
                <button className="btn btn-ghost btn-sm"><Edit2 size={12} /></button>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => {
                    if (confirm(`Delete "${dept.name}" department?`)) {
                      deleteMutation.mutate(dept.id);
                    }
                  }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
