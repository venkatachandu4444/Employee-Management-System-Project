import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar } from '@/components/shared/Avatar';
import { User, Mail, Phone, Shield, Key } from 'lucide-react';
import { formatRole } from '@/utils/formatters';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>My Profile</h1>

      <div className="card p-6">
        <div className="flex items-center gap-6 mb-6">
          <Avatar src={user.profilePicture} name={`${user.firstName} ${user.lastName}`} size="xl" />
          <div>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
            <span
              className="inline-block mt-2 text-xs font-semibold px-3 py-1 rounded-full"
              style={{ background: 'var(--brand-light)', color: 'var(--brand)', border: '1px solid #BFDBFE' }}
            >
              {formatRole(user.role)}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { icon: <Mail size={16} />, label: 'Email', value: user.email },
            { icon: <Shield size={16} />, label: 'Role', value: formatRole(user.role) },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 p-3 rounded-md" style={{ background: 'var(--bg-surface)' }}>
              <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
              <div>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</p>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Key size={16} /> Change Password
        </h3>
        <form className="space-y-4 max-w-sm">
          <div>
            <label className="form-label">Current Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <div>
            <label className="form-label">New Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <div>
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-input" placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary btn-sm">Update Password</button>
        </form>
      </div>
    </div>
  );
}
