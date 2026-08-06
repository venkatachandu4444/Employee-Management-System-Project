import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { employeeApi, departmentApi } from '@/api/services';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import toast from 'react-hot-toast';

export default function EditEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeApi.getById(Number(id)),
    enabled: !!id,
  });

  const { data: deptData } = useQuery({ queryKey: ['departments'], queryFn: departmentApi.getAll });
  const departments = deptData?.data?.data ?? [];
  const employee = data?.data?.data;

  const mutation = useMutation({
    mutationFn: (update: Parameters<typeof employeeApi.update>[1]) =>
      employeeApi.update(Number(id), update),
    onSuccess: () => {
      toast.success('Employee updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['employee', id] });
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      navigate(`/employees/${id}`);
    },
    onError: (err: unknown) => {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update employee');
    },
  });

  if (isLoading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;
  if (!employee) return <div className="text-center py-20">Employee not found</div>;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, unknown> = {};
    formData.forEach((v, k) => { if (v !== '') data[k] = v; });
    if (data.departmentId) data.departmentId = Number(data.departmentId);
    mutation.mutate(data as Parameters<typeof employeeApi.update>[1]);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <button onClick={() => navigate(`/employees/${id}`)} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
        <ArrowLeft size={14} /> Back to Profile
      </button>
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
        Edit Employee — {employee.fullName}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Personal Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label required" htmlFor="firstName">First Name</label>
              <input id="firstName" name="firstName" required defaultValue={employee.firstName} className="form-input" />
            </div>
            <div>
              <label className="form-label required" htmlFor="lastName">Last Name</label>
              <input id="lastName" name="lastName" required defaultValue={employee.lastName} className="form-input" />
            </div>
            <div>
              <label className="form-label required" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required defaultValue={employee.email} className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="phone">Phone</label>
              <input id="phone" name="phone" defaultValue={employee.phone ?? ''} className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="dateOfBirth">Date of Birth</label>
              <input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={employee.dateOfBirth ?? ''} className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="nationality">Nationality</label>
              <input id="nationality" name="nationality" defaultValue={employee.nationality ?? ''} className="form-input" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Employment Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label required" htmlFor="designation">Designation</label>
              <input id="designation" name="designation" required defaultValue={employee.designation} className="form-input" />
            </div>
            <div>
              <label className="form-label required" htmlFor="departmentId">Department</label>
              <select id="departmentId" name="departmentId" required defaultValue={employee.department?.id ?? ''} className="form-input">
                <option value="">Select department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label required" htmlFor="joiningDate">Joining Date</label>
              <input id="joiningDate" name="joiningDate" type="date" required defaultValue={employee.joiningDate} className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="salary">Salary (USD)</label>
              <input id="salary" name="salary" type="number" defaultValue={employee.salary ?? ''} className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="workLocation">Work Location</label>
              <input id="workLocation" name="workLocation" defaultValue={employee.workLocation ?? ''} className="form-input" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Skills</h3>
          <div>
            <label className="form-label" htmlFor="skills">Skills (JSON array or comma separated)</label>
            <input
              id="skills"
              name="skills"
              defaultValue={employee.skills ?? ''}
              className="form-input"
              placeholder='["React","TypeScript","Node.js"] or React, TypeScript, Node.js'
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn btn-primary btn-lg">
            {mutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate(`/employees/${id}`)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
