import React, { useState } from 'react';
import { BarChart3, Download, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { reportsApi } from '@/api/services';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const { user } = useAuth();
  const [downloading, setDownloading] = useState<string | null>(null);

  const allReports = [
    { id: 'employees', title: 'Employee Report',   desc: 'Complete employee directory with status and department breakdown', roles: ['ROLE_HR', 'ROLE_MANAGER'] },
    { id: 'attendance', title: 'Attendance Report', desc: 'Monthly attendance summary by employee and department' },
    { id: 'leaves', title: 'Leave Report',      desc: 'Leave utilization, balances, and approval rates' },
    { id: 'payroll', title: 'Payroll Report',    desc: 'Salary distribution and payroll summary' },
    { id: 'turnover', title: 'Turnover Report',   desc: 'Hiring and attrition trends over time', roles: ['ROLE_HR', 'ROLE_MANAGER'] },
  ];

  const visibleReports = allReports.filter((report) => 
    !report.roles || (user?.role && report.roles.includes(user.role))
  );

  const handleDownload = async (id: string, title: string) => {
    try {
      setDownloading(id);
      const res = await reportsApi.downloadReport(id as any);
      const url = window.URL.createObjectURL(new Blob([res.data as any]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(' ', '_').toLowerCase()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${title} downloaded successfully`);
    } catch (e) {
      toast.error(`Failed to download ${title}`);
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Reports</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {visibleReports.map((report) => (
          <div key={report.id} className="card p-5 hover:shadow-card-hover transition-shadow">
            <div className="w-10 h-10 rounded-md flex items-center justify-center mb-3" style={{ background: 'var(--brand-light)' }}>
              <BarChart3 size={20} style={{ color: 'var(--brand)' }} />
            </div>
            <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{report.title}</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--text-muted)' }}>{report.desc}</p>
            <button 
              className="btn btn-secondary btn-sm w-full justify-center"
              onClick={() => handleDownload(report.id, report.title)}
              disabled={downloading === report.id}
            >
              {downloading === report.id ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />} 
              {downloading === report.id ? ' Generating...' : ' Generate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
