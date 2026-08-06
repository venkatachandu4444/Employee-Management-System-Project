import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Edit2, UserX, Mail, Phone, Calendar, MapPin,
  Briefcase, User, Building2, FileText, Clock, CalendarDays, AlertCircle
} from 'lucide-react';
import { employeeApi, attendanceApi, leaveApi } from '@/api/services';
import { Badge } from '@/components/shared/Badge';
import { Avatar } from '@/components/shared/Avatar';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDate, formatCurrency, calculateTenure, parseSkills } from '@/utils/formatters';
import toast from 'react-hot-toast';

type Tab = 'overview' | 'attendance' | 'leave' | 'documents' | 'emergency' | 'activity';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const { data, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeApi.getById(Number(id)),
    enabled: !!id,
  });

  const { data: leaveBalanceData } = useQuery({
    queryKey: ['leave-balance', id],
    queryFn: () => leaveApi.getBalance(Number(id)),
    enabled: !!id && activeTab === 'leave',
  });

  const employee = data?.data?.data;
  const leaveBalances = leaveBalanceData?.data?.data ?? [];

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="empty-state">
        <AlertCircle size={48} className="empty-state-icon" />
        <p className="text-base font-medium">Employee not found</p>
        <button className="btn btn-primary mt-4" onClick={() => navigate('/employees')}>
          Back to Employees
        </button>
      </div>
    );
  }

  const skills = parseSkills(employee.skills);

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'overview',   label: 'Overview',   icon: <User size={14} /> },
    { key: 'attendance', label: 'Attendance',  icon: <Clock size={14} /> },
    { key: 'leave',      label: 'Leave',       icon: <CalendarDays size={14} /> },
    { key: 'documents',  label: 'Documents',   icon: <FileText size={14} /> },
    { key: 'emergency',  label: 'Emergency',   icon: <AlertCircle size={14} /> },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back nav */}
      <button
        onClick={() => navigate('/employees')}
        className="flex items-center gap-2 text-sm"
        style={{ color: 'var(--text-muted)' }}
      >
        <ArrowLeft size={14} /> Back to Employees
      </button>

      <div className="flex gap-6">
        {/* Left profile sidebar */}
        <div className="w-72 flex-shrink-0 space-y-4">
          <div className="card p-6 text-center">
            <div className="relative inline-block mb-4">
              <Avatar src={employee.profilePicture} name={employee.fullName} size="xl" />
            </div>
            <h2 className="font-semibold text-lg mb-0.5" style={{ color: 'var(--text-primary)' }}>
              {employee.fullName}
            </h2>
            <p className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>{employee.designation}</p>
            <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{employee.department?.name}</p>
            <Badge variant={employee.status}>{employee.status.replace('_', ' ')}</Badge>
            <p className="mono text-xs mt-2" style={{ color: 'var(--text-muted)' }}>{employee.employeeCode}</p>
          </div>

          {/* Key info */}
          <div className="card p-5 space-y-3">
            {[
              { icon: <Mail size={14} />, label: employee.email },
              { icon: <Phone size={14} />, label: employee.phone ?? '—' },
              { icon: <Calendar size={14} />, label: `Joined ${formatDate(employee.joiningDate)}` },
              { icon: <Building2 size={14} />, label: employee.department?.name ?? '—' },
              { icon: <Briefcase size={14} />, label: employee.employmentType?.replace('_', ' ') ?? '—' },
              { icon: <MapPin size={14} />, label: employee.workLocation ?? '—' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
                <span className="truncate" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="card p-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: 'Tenure', value: calculateTenure(employee.joiningDate) },
                { label: 'Salary', value: formatCurrency(employee.salary, employee.salaryCurrency) },
                { label: 'Status', value: employee.status === 'ACTIVE' ? 'Active' : employee.status },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{stat.label}</p>
                  <p className="text-xs font-semibold mono mt-0.5" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <button
              className="btn btn-primary w-full"
              onClick={() => navigate(`/employees/${id}/edit`)}
            >
              <Edit2 size={14} /> Edit Profile
            </button>
            <button className="btn btn-secondary w-full" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
              <UserX size={14} /> Deactivate
            </button>
          </div>
        </div>

        {/* Right content */}
        <div className="flex-1 min-w-0">
          {/* Tabs */}
          <div className="card mb-4 overflow-hidden">
            <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex items-center gap-2 px-5 py-3.5 text-sm font-medium transition-colors relative"
                  style={{
                    color: activeTab === tab.key ? 'var(--brand)' : 'var(--text-muted)',
                    borderBottom: activeTab === tab.key ? '2px solid var(--brand)' : '2px solid transparent',
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-2 gap-6">
                  {/* Personal Info */}
                  <div>
                    <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Personal Information</h4>
                    <div className="space-y-3">
                      {[
                        { label: 'Date of Birth', value: formatDate(employee.dateOfBirth) },
                        { label: 'Gender',         value: employee.gender ?? '—' },
                        { label: 'Nationality',    value: employee.nationality ?? '—' },
                        { label: 'Blood Group',    value: employee.bloodGroup ?? '—' },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between text-sm">
                          <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                          <span style={{ color: 'var(--text-primary)' }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Employment Details */}
                  <div>
                    <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Employment Details</h4>
                    <div className="space-y-3">
                      {[
                        { label: 'Employee ID',     value: employee.employeeCode },
                        { label: 'Employment Type', value: employee.employmentType?.replace('_', ' ') ?? '—' },
                        { label: 'Manager',         value: employee.manager?.fullName ?? '—' },
                        { label: 'Probation End',   value: formatDate(employee.probationEndDate) },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between text-sm">
                          <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                          <span style={{ color: 'var(--text-primary)' }} className={item.label === 'Employee ID' ? 'mono' : ''}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Address</h4>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {[employee.streetAddress, employee.city, employee.state, employee.country, employee.zipCode]
                        .filter(Boolean).join(', ') || '—'}
                    </p>
                  </div>

                  {/* Skills */}
                  <div>
                    <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Skills & Expertise</h4>
                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-1 rounded-full font-medium"
                            style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid #BFDBFE' }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No skills listed</p>
                    )}
                  </div>
                </div>
              )}

              {/* Leave Tab */}
              {activeTab === 'leave' && (
                <div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {leaveBalances.map((balance) => (
                      <div key={balance.id} className="card p-4">
                        <div
                          className="w-3 h-3 rounded-full mb-2"
                          style={{ background: balance.color }}
                        />
                        <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                          {balance.leaveTypeName}
                        </p>
                        <p className="text-lg font-bold mono" style={{ color: 'var(--text-primary)' }}>
                          {balance.remainingDays}
                          <span className="text-xs font-normal" style={{ color: 'var(--text-muted)' }}>
                            /{balance.totalDays}
                          </span>
                        </p>
                        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-surface)' }}>
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              background: balance.color,
                              width: `${(balance.usedDays / balance.totalDays) * 100}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                          {balance.usedDays} used of {balance.totalDays} days
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Emergency Tab */}
              {activeTab === 'emergency' && (
                <div>
                  <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Emergency Contact</h4>
                  {employee.emergencyContactName ? (
                    <div className="space-y-3">
                      {[
                        { label: 'Name',         value: employee.emergencyContactName },
                        { label: 'Relationship', value: employee.emergencyContactRelationship ?? '—' },
                        { label: 'Phone',        value: employee.emergencyContactPhone ?? '—' },
                        { label: 'Email',        value: employee.emergencyContactEmail ?? '—' },
                      ].map((item) => (
                        <div key={item.label} className="flex justify-between text-sm">
                          <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                          <span style={{ color: 'var(--text-primary)' }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No emergency contact information provided</p>
                  )}
                </div>
              )}

              {/* Documents Tab placeholder */}
              {activeTab === 'documents' && (
                <div className="empty-state py-12">
                  <FileText size={40} className="empty-state-icon mx-auto mb-3" />
                  <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No documents uploaded</p>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Upload contracts, ID proofs, and certificates</p>
                  <button className="btn btn-primary mt-4">Upload Document</button>
                </div>
              )}

              {/* Attendance tab placeholder */}
              {activeTab === 'attendance' && (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Attendance calendar coming soon...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
