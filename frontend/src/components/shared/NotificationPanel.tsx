import React from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '@/api/services';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingSpinner } from './LoadingSpinner';
import { formatDistanceToNow } from '@/utils/formatters';

interface NotificationPanelProps {
  onClose: () => void;
}

const typeColors: Record<string, string> = {
  LEAVE: '#3B82F6',
  ATTENDANCE: '#16A34A',
  SUCCESS: '#16A34A',
  WARNING: '#D97706',
  ERROR: '#DC2626',
  SYSTEM: '#7C3AED',
  INFO: '#0369A1',
};

export function NotificationPanel({ onClose }: NotificationPanelProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => notificationApi.getAll(30),
    enabled: !!user,
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationApi.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: notificationApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const notifications = data?.data?.data ?? [];

  return (
    <div
      className="fixed top-16 right-4 w-80 max-h-[calc(100vh-80px)] flex flex-col z-50 animate-slide-in"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Notifications</h3>
        {notifications.some((n) => !n.read) && (
          <button
            onClick={() => markAllReadMutation.mutate()}
            className="text-xs font-medium"
            style={{ color: 'var(--brand)' }}
          >
            Mark all read
          </button>
        )}
      </div>

      {/* List */}
      <div className="overflow-y-auto flex-1">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state py-10">
            <Bell size={32} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>You're all caught up</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>New notifications will appear here</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markReadMutation.mutate(n.id)}
              className="flex gap-3 px-4 py-3 cursor-pointer transition-colors"
              style={{
                background: n.read ? 'transparent' : 'var(--brand-light)',
                borderLeft: n.read ? 'none' : '2px solid var(--brand)',
              }}
              onMouseEnter={(e) => !n.read && (e.currentTarget.style.background = 'var(--bg-surface)')}
              onMouseLeave={(e) => !n.read && (e.currentTarget.style.background = 'var(--brand-light)')}
            >
              <div
                className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                style={{ background: typeColors[n.type] ?? 'var(--brand)' }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{n.title}</p>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-secondary)' }}>{n.message}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {formatDistanceToNow(n.createdAt)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
