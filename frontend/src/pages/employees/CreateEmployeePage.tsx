import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeApi, departmentApi } from '@/api/services';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export default function CreateEmployeePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: deptData } = useQuery({ queryKey: ['departments'], queryFn: departmentApi.getAll });
  const departments = deptData?.data?.data ?? [];

  const mutation = useMutation({
    mutationFn: employeeApi.create,
    onSuccess: (res) => {
      toast.success('Employee created successfully!');
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      navigate(`/employees/${res.data.data.id}`);
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to create employee';
      toast.error(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, unknown> = {};
    formData.forEach((v, k) => { if (v !== '') data[k] = v; });
    if (data.departmentId) data.departmentId = Number(data.departmentId);
    mutation.mutate(data as Parameters<typeof employeeApi.create>[0]);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <button onClick={() => navigate('/employees')} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
        <ArrowLeft size={14} /> Back to Employees
      </button>
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Add New Employee</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Personal Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label required" htmlFor="firstName">First Name</label>
              <input id="firstName" name="firstName" required className="form-input" placeholder="John" />
            </div>
            <div>
              <label className="form-label required" htmlFor="lastName">Last Name</label>
              <input id="lastName" name="lastName" required className="form-input" placeholder="Doe" />
            </div>
            <div>
              <label className="form-label required" htmlFor="email">Email Address</label>
              <input id="email" name="email" type="email" required className="form-input" placeholder="john@company.com" />
            </div>
            <div>
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <input id="phone" name="phone" className="form-input" placeholder="+1-555-0000" />
            </div>
            <div>
              <label className="form-label" htmlFor="dateOfBirth">Date of Birth</label>
              <input id="dateOfBirth" name="dateOfBirth" type="date" className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="gender">Gender</label>
              <select id="gender" name="gender" className="form-input">
                <option value="">Select gender</option>
                {['MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY'].map((g) => (
                  <option key={g} value={g}>{g.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="nationality">Nationality</label>
              <input id="nationality" name="nationality" className="form-input" placeholder="American" />
            </div>
            <div>
              <label className="form-label" htmlFor="bloodGroup">Blood Group</label>
              <select id="bloodGroup" name="bloodGroup" className="form-input">
                <option value="">Select</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Employment Details */}
        <div className="card p-6">
          <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Employment Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label required" htmlFor="designation">Designation / Job Title</label>
              <input id="designation" name="designation" required className="form-input" placeholder="Software Engineer" />
            </div>
            <div>
              <label className="form-label required" htmlFor="departmentId">Department</label>
              <select id="departmentId" name="departmentId" required className="form-input">
                <option value="">Select department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="employmentType">Employment Type</label>
              <select id="employmentType" name="employmentType" className="form-input">
                {['FULL_TIME','PART_TIME','CONTRACT','INTERN','CONSULTANT'].map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label required" htmlFor="joiningDate">Joining Date</label>
              <input id="joiningDate" name="joiningDate" type="date" required className="form-input" />
            </div>
            <div>
              <label className="form-label" htmlFor="salary">Salary (USD)</label>
              <input id="salary" name="salary" type="number" className="form-input" placeholder="75000" />
            </div>
            <div>
              <label className="form-label" htmlFor="workLocation">Work Location</label>
              <input id="workLocation" name="workLocation" className="form-input" placeholder="New York" />
            </div>
          </div>
        </div>

        {/* Account credentials */}
        <div className="card p-6">
          <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>System Account</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            Set an initial password so this employee can log in to the system
          </p>
          <div className="max-w-sm">
            <label className="form-label" htmlFor="password">Initial Password</label>
            <input id="password" name="password" type="password" className="form-input" placeholder="Min. 8 characters" />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button type="submit" disabled={mutation.isPending} className="btn btn-primary btn-lg">
            {mutation.isPending ? 'Creating...' : 'Create Employee'}
          </button>
          <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/employees')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
