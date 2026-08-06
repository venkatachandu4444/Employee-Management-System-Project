import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, Users, Eye, EyeOff, Circle } from 'lucide-react';
import { authApi } from '@/api/services';
import toast from 'react-hot-toast';

function PasswordRequirement({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      {met ? <CheckCircle2 size={12} className="text-green-500" /> : <Circle size={12} style={{ color: 'var(--text-muted)' }} />}
      <span style={{ color: met ? '#16A34A' : 'var(--text-muted)' }}>{label}</span>
    </div>
  );
}

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  
  const navigate = useNavigate();

  const requirements = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };
  const strength = Object.values(requirements).filter(Boolean).length;
  const strengthColors = ['', '#DC2626', '#D97706', '#EAB308', '#16A34A'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    setLoading(true);
    setError('');
    try {
      await authApi.forgotPassword(email);
      setStep(2);
      toast.success('OTP sent to your email');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) { setError('OTP is required'); return; }
    if (password !== confirm) { setError('Passwords do not match'); return; }
    if (strength < 3) { setError('Please choose a stronger password'); return; }
    
    setLoading(true);
    setError('');
    try {
      await authApi.resetPassword(email, otp, password);
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: 'var(--bg-page)' }}>
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-brand-800 rounded-lg flex items-center justify-center">
            <Users size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>HRMS</span>
        </div>

        {step === 1 ? (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Forgot your password?</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Enter your email and we'll send you a 6-digit OTP
              </p>
            </div>

            <form onSubmit={handleRequestOtp} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-md text-sm" style={{ background: '#FEF2F2', color: '#991B1B' }}>
                  <AlertCircle size={16} />{error}
                </div>
              )}
              <div>
                <label className="form-label" htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="form-input"
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link to="/login" className="flex items-center justify-center gap-2 text-sm" style={{ color: 'var(--brand)' }}>
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Set new password</h2>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Enter the 6-digit OTP sent to <strong>{email}</strong>
              </p>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-md text-sm" style={{ background: '#FEF2F2', color: '#991B1B' }}>
                  <AlertCircle size={16} />{error}
                </div>
              )}

              <div>
                <label className="form-label" htmlFor="otp">6-Digit OTP</label>
                <input
                  id="otp"
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="form-input text-center tracking-widest text-lg font-semibold"
                />
              </div>

              <div>
                <label className="form-label" htmlFor="password">New Password</label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input pr-10"
                    placeholder="••••••••"
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPw(!showPw)} style={{ color: 'var(--text-muted)' }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Strength meter */}
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-1 flex-1 rounded-full transition-all"
                          style={{ background: i <= strength ? strengthColors[strength] : 'var(--border)' }} />
                      ))}
                    </div>
                    <p className="text-xs" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</p>
                  </div>
                )}

                {/* Requirements */}
                <div className="mt-2 space-y-1">
                  <PasswordRequirement met={requirements.length} label="At least 8 characters" />
                  <PasswordRequirement met={requirements.upper} label="One uppercase letter" />
                  <PasswordRequirement met={requirements.number} label="One number" />
                  <PasswordRequirement met={requirements.special} label="One special character (!@#$%^&*)" />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="confirm">Confirm Password</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`form-input ${confirm && confirm !== password ? 'error' : ''}`}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full mt-2">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                className="flex items-center justify-center gap-2 text-sm mx-auto" 
                style={{ color: 'var(--brand)' }}
              >
                <ArrowLeft size={14} /> Back to email entry
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
