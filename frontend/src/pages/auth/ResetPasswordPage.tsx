import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2, Circle, Users } from 'lucide-react';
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

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error('Passwords do not match'); return; }
    if (strength < 3) { toast.error('Please choose a stronger password'); return; }
    setLoading(true);
    const email = params.get('email') ?? '';
    if (!email) { toast.error('Missing email parameter'); return; }
    try {
      await authApi.resetPassword(email, token, password);
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8" style={{ background: 'var(--bg-page)' }}>
        <div className="text-center">
          <p style={{ color: 'var(--text-muted)' }}>Invalid reset link. Please request a new one.</p>
          <Link to="/forgot-password" className="btn btn-primary mt-4">Request New Link</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: 'var(--bg-page)' }}>
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-brand-800 rounded-lg flex items-center justify-center">
            <Users size={20} className="text-white" />
          </div>
          <span className="font-bold text-xl" style={{ color: 'var(--text-primary)' }}>HRMS</span>
        </div>

        <h2 className="text-2xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Set new password</h2>
        <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>Choose a strong password for your account</p>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            {confirm && confirm !== password && (
              <p className="form-error">Passwords do not match</p>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
