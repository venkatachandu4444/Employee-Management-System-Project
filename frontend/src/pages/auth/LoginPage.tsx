import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye, EyeOff, Loader2, Users, AlertCircle,
  ArrowLeft, UserCog, Briefcase, User as UserIcon, CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/api/services';
import toast from 'react-hot-toast';

// ─── Schemas ───────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

// ─── Role Options ──────────────────────────────────────────────
const ROLES = [
  {
    value: 'ROLE_HR',
    label: 'HR',
    description: 'Manage employees, leave requests and attendance for the whole company.',
    icon: UserCog,
    color: '#7C3AED',
    bg: 'rgba(124,58,237,0.08)',
    border: 'rgba(124,58,237,0.35)',
  },
  {
    value: 'ROLE_MANAGER',
    label: 'Manager',
    description: 'View and approve leave requests for your assigned department team.',
    icon: Briefcase,
    color: '#1D4ED8',
    bg: 'rgba(29,78,216,0.08)',
    border: 'rgba(29,78,216,0.35)',
  },
  {
    value: 'ROLE_EMPLOYEE',
    label: 'Employee',
    description: 'View your profile, apply for leave and track your attendance.',
    icon: UserIcon,
    color: '#059669',
    bg: 'rgba(5,150,105,0.08)',
    border: 'rgba(5,150,105,0.35)',
  },
];

// ─── Left Branding Panel ────────────────────────────────────────
function BrandPanel() {
  return (
    <div
      className="hidden lg:flex lg:flex-col lg:w-1/2 p-12 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #1D3461 0%, #1E40AF 50%, #2563EB 100%)' }}
    >
      <div className="z-10">
        <div className="flex items-center gap-3 mb-16">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <Users size={20} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl">HRMS</span>
        </div>

        <h1 className="text-4xl font-bold text-white mb-4" style={{ lineHeight: 1.2 }}>
          Enterprise HR Management
        </h1>
        <p className="text-blue-200 text-lg mb-12">
          Manage your workforce with confidence. Built for HR professionals who demand reliability.
        </p>

        {[
          'Complete employee lifecycle management',
          'Smart leave & attendance tracking',
          'Real-time analytics and reporting',
          'Role-based access control',
        ].map((feature) => (
          <div key={feature} className="flex items-center gap-3 mb-4">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <span className="text-blue-100 text-sm">{feature}</span>
          </div>
        ))}
      </div>
      <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-white/5" />
      <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
    </div>
  );
}

// ─── Sign In Form ───────────────────────────────────────────────
function SignInForm({ onSwitchToSignUp }: { onSwitchToSignUp: () => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';

  const { register, handleSubmit, formState: { errors }, setError } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password, data.rememberMe);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Invalid email or password';
      setError('root', { message });
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Mobile logo */}
      <div className="flex items-center gap-3 mb-10 lg:hidden">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--brand)' }}>
          <Users size={20} className="text-white" />
        </div>
        <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>HRMS</span>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Sign in to your account
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Enter your credentials to access the dashboard
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && (
          <div className="flex items-center gap-2 p-3 rounded-md text-sm"
            style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B' }}>
            <AlertCircle size={16} />
            {errors.root.message}
          </div>
        )}

        <div>
          <label className="form-label" htmlFor="email">Email Address</label>
          <input
            id="email" type="email" autoComplete="email"
            placeholder="you@company.com"
            className={`form-input ${errors.email ? 'error' : ''}`}
            {...register('email')}
          />
          {errors.email && <p className="form-error"><AlertCircle size={12} />{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="form-label mb-0" htmlFor="password">Password</label>
            <Link to="/forgot-password" className="text-xs font-medium" style={{ color: 'var(--brand)' }}>
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              className={`form-input pr-10 ${errors.password ? 'error' : ''}`}
              {...register('password')}
            />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
              onClick={() => setShowPassword(!showPassword)}
              style={{ color: 'var(--text-muted)' }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error"><AlertCircle size={12} />{errors.password.message}</p>}
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="rememberMe" className="w-4 h-4 rounded"
            style={{ accentColor: 'var(--brand)' }} {...register('rememberMe')} />
          <label htmlFor="rememberMe" className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Remember me for 7 days
          </label>
        </div>

        <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg w-full mt-2">
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : 'Sign In'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        Don't have an account?{' '}
        <button onClick={onSwitchToSignUp} className="font-semibold"
          style={{ color: 'var(--brand)', background: 'none', border: 'none', cursor: 'pointer' }}>
          Sign up
        </button>
      </p>

      {/* Demo Credentials Box */}
      <div className="mt-8 p-4 rounded-lg text-sm border" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border)' }}>
        <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Users size={16} className="text-indigo-600" /> Demo Credentials
        </h3>
        <div className="space-y-2" style={{ color: 'var(--text-secondary)' }}>
          <div className="flex justify-between items-center border-b pb-2 border-slate-200 dark:border-slate-700">
            <span className="font-medium">HR Admin</span>
            <div className="text-right text-xs mono bg-white dark:bg-slate-800 px-2 py-1 rounded">
              hr@hrms.com / Admin@123
            </div>
          </div>
          <div className="flex justify-between items-center border-b pb-2 border-slate-200 dark:border-slate-700">
            <span className="font-medium">Manager</span>
            <div className="text-right text-xs mono bg-white dark:bg-slate-800 px-2 py-1 rounded">
              manager@hrms.com / Admin@123
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="font-medium">Employee</span>
            <div className="text-right text-xs mono bg-white dark:bg-slate-800 px-2 py-1 rounded">
              employee@hrms.com / Admin@123
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Role Picker (Step 1) ───────────────────────────────────────
function RolePicker({
  onSelect,
  onBack,
}: {
  onSelect: (role: string) => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState('');

  return (
    <div className="w-full max-w-md animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm mb-8"
        style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
        <ArrowLeft size={15} /> Back to Sign In
      </button>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Create your account
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          First, select the role that best describes you in the company.
        </p>
      </div>

      <div className="space-y-3 mb-8">
        {ROLES.map((role) => {
          const Icon = role.icon;
          const isSelected = selected === role.value;
          return (
            <button
              key={role.value}
              onClick={() => setSelected(role.value)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '16px 20px',
                borderRadius: '12px',
                border: `2px solid ${isSelected ? role.color : 'var(--border)'}`,
                background: isSelected ? role.bg : 'var(--bg-card)',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                background: isSelected ? role.bg : 'var(--bg-surface)',
                border: `1.5px solid ${isSelected ? role.border : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={18} style={{ color: isSelected ? role.color : 'var(--text-muted)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm" style={{ color: isSelected ? role.color : 'var(--text-primary)' }}>
                    {role.label}
                  </span>
                  {isSelected && <CheckCircle2 size={16} style={{ color: role.color }} />}
                </div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{role.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        disabled={!selected}
        onClick={() => onSelect(selected)}
        className="btn btn-primary btn-lg w-full"
        style={{ opacity: selected ? 1 : 0.45 }}
      >
        Continue
      </button>
    </div>
  );
}

// ─── Registration Details Form (Step 2) ────────────────────────
function RegisterForm({
  selectedRole,
  onBack,
}: {
  selectedRole: string;
  onBack: () => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const roleInfo = ROLES.find(r => r.value === selectedRole)!;

  const { register, handleSubmit, formState: { errors }, setError } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await authApi.register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        role: selectedRole,
      });
      toast.success('Account created! Signing you in…');
      // Auto-login after registration
      await login(data.email, data.password);
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Registration failed. Please try again.';
      setError('root', { message });
    } finally {
      setIsLoading(false);
    }
  };

  const Icon = roleInfo.icon;

  return (
    <div className="w-full max-w-md animate-fade-in">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm mb-8"
        style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
        <ArrowLeft size={15} /> Change role
      </button>

      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          Create your account
        </h2>
        <div className="flex items-center gap-2 mt-2">
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', borderRadius: 20,
            background: roleInfo.bg, border: `1px solid ${roleInfo.border}`,
          }}>
            <Icon size={13} style={{ color: roleInfo.color }} />
            <span className="text-xs font-semibold" style={{ color: roleInfo.color }}>{roleInfo.label}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && (
          <div className="flex items-center gap-2 p-3 rounded-md text-sm"
            style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#991B1B' }}>
            <AlertCircle size={16} />
            {errors.root.message}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="form-label" htmlFor="firstName">First Name</label>
            <input id="firstName" type="text" placeholder="John"
              className={`form-input ${errors.firstName ? 'error' : ''}`}
              {...register('firstName')} />
            {errors.firstName && <p className="form-error"><AlertCircle size={12} />{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="lastName">Last Name</label>
            <input id="lastName" type="text" placeholder="Doe"
              className={`form-input ${errors.lastName ? 'error' : ''}`}
              {...register('lastName')} />
            {errors.lastName && <p className="form-error"><AlertCircle size={12} />{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="reg-email">Email Address</label>
          <input id="reg-email" type="email" autoComplete="email" placeholder="you@company.com"
            className={`form-input ${errors.email ? 'error' : ''}`}
            {...register('email')} />
          {errors.email && <p className="form-error"><AlertCircle size={12} />{errors.email.message}</p>}
        </div>

        <div>
          <label className="form-label" htmlFor="reg-password">Password</label>
          <div className="relative">
            <input id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password" placeholder="Min 8 characters"
              className={`form-input pr-10 ${errors.password ? 'error' : ''}`}
              {...register('password')} />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
              onClick={() => setShowPassword(!showPassword)}
              style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p className="form-error"><AlertCircle size={12} />{errors.password.message}</p>}
        </div>

        <div>
          <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
          <div className="relative">
            <input id="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password" placeholder="Re-enter your password"
              className={`form-input pr-10 ${errors.confirmPassword ? 'error' : ''}`}
              {...register('confirmPassword')} />
            <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
              onClick={() => setShowConfirm(!showConfirm)}
              style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}>
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="form-error"><AlertCircle size={12} />{errors.confirmPassword.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn btn-primary btn-lg w-full mt-2">
          {isLoading ? <><Loader2 size={16} className="animate-spin" /> Creating account...</> : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────
type View = 'signin' | 'role-picker' | 'register-form';

export default function LoginPage() {
  const [view, setView] = useState<View>('signin');
  const [selectedRole, setSelectedRole] = useState('');

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-page)' }}>
      <BrandPanel />

      <div className="flex-1 flex items-center justify-center p-8">
        {view === 'signin' && (
          <SignInForm onSwitchToSignUp={() => setView('role-picker')} />
        )}

        {view === 'role-picker' && (
          <RolePicker
            onSelect={(role) => { setSelectedRole(role); setView('register-form'); }}
            onBack={() => setView('signin')}
          />
        )}

        {view === 'register-form' && (
          <RegisterForm
            selectedRole={selectedRole}
            onBack={() => setView('role-picker')}
          />
        )}
      </div>
    </div>
  );
}
