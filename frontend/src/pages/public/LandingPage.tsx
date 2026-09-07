import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarDays, Clock, Users } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function LandingPage() {
  const navigate = useNavigate();
  const { loginDemo } = useAuth(); // We'll add this to AuthContext

  const handleStartDemo = async () => {
    localStorage.setItem('demoMode', 'true');
    await loginDemo?.('ROLE_HR');
    window.location.href = '/dashboard';
  };

  const handleProductionLogin = () => {
    localStorage.removeItem('demoMode');
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-white" style={{ background: 'var(--bg-page)' }}>
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b backdrop-blur-md bg-white/80" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ background: 'var(--brand)' }}>
              <Users size={16} />
            </div>
            <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>HRMS</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-700 border border-blue-200">
              DEMO
            </span>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center animate-fade-in">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6" style={{ color: 'var(--text-primary)' }}>
          The modern standard for<br/>
          <span style={{ color: 'var(--brand)' }}>HR Management</span>
        </h1>
        <p className="text-xl md:text-2xl mb-10 max-w-3xl mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Experience a beautiful, intuitive, and blazing fast HRMS platform. Explore the interactive demo right now— <span className="inline-block bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-bold">no sign up required</span>.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 max-w-4xl mx-auto text-left">
          {/* Demo Card */}
          <div className="flex flex-col p-6 sm:p-8 bg-white rounded-2xl border-2 border-indigo-500 shadow-xl shadow-indigo-100 relative group hover:-translate-y-1 transition-all duration-300">
            <div className="absolute -top-3 left-6 bg-indigo-500 text-white px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase shadow-sm">
              Recommended
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Interactive Demo</h3>
            <p className="text-slate-600 mb-8 flex-1 leading-relaxed">
              Test drive the platform immediately with realistic mock data. No sign-up or credit card required.
            </p>
            <button 
              onClick={handleStartDemo}
              className="btn btn-primary w-full h-14 text-base shadow-md group-hover:shadow-lg transition-all"
              style={{ background: 'var(--brand)', color: 'white' }}
            >
              Launch Demo <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
            </button>
          </div>

          {/* Production Card */}
          <div className="flex flex-col p-6 sm:p-8 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Live Workspace</h3>
            <p className="text-slate-600 mb-8 flex-1 leading-relaxed">
              Sign in to your production environment to manage real employee data and team operations.
            </p>
            <button 
              onClick={handleProductionLogin}
              className="btn w-full h-14 text-base"
              style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="py-20 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={<BarChart3 size={24} className="text-blue-500" />}
              title="Smart Analytics"
              desc="Real-time dashboard with beautiful visualizations for headcount, turnover, and attendance trends."
            />
            <FeatureCard 
              icon={<Users size={24} className="text-purple-500" />}
              title="Employee Directory"
              desc="Manage your workforce with a powerful, searchable directory and comprehensive profiles."
            />
            <FeatureCard 
              icon={<Clock size={24} className="text-green-500" />}
              title="Time & Attendance"
              desc="Effortless clock-in/out functionality with daily, weekly, and monthly tracking."
            />
            <FeatureCard 
              icon={<CalendarDays size={24} className="text-orange-500" />}
              title="Leave Management"
              desc="Streamlined leave requests, balances, and multi-tier approval workflows."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-shadow" style={{ borderColor: 'var(--border)' }}>
      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-4 border" style={{ borderColor: 'var(--border)' }}>
        {icon}
      </div>
      <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h3>
      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
    </div>
  );
}
