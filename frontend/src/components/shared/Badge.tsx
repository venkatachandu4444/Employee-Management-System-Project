import React from 'react';
import type { EmployeeStatus, AttendanceStatus, LeaveStatus } from '@/types';

type BadgeVariant =
  | EmployeeStatus
  | AttendanceStatus
  | LeaveStatus
  | 'default'
  | 'blue'
  | 'green'
  | 'amber'
  | 'red'
  | 'gray';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantMap: Record<string, string> = {
  // Employee status
  ACTIVE:     'badge-active',
  INACTIVE:   'badge-inactive',
  ON_LEAVE:   'badge-on-leave',
  PROBATION:  'badge-probation',
  TERMINATED: 'badge-terminated',
  // Attendance
  PRESENT:    'badge-present',
  ABSENT:     'badge-absent',
  LATE:       'badge-late',
  HALF_DAY:   'badge-on-leave',
  HOLIDAY:    'badge-holiday',
  WEEKEND:    'badge-holiday',
  // Leave
  PENDING:    'badge-pending',
  APPROVED:   'badge-approved',
  REJECTED:   'badge-rejected',
  CANCELLED:  'badge-cancelled',
  // Generic
  default:  'badge-probation',
  blue:     'badge-probation',
  green:    'badge-active',
  amber:    'badge-on-leave',
  red:      'badge-inactive',
  gray:     'badge-terminated',
};

export function Badge({ variant, children, className = '' }: BadgeProps) {
  const cls = variantMap[variant] || variantMap.default;
  return (
    <span className={`badge ${cls} ${className}`} aria-label={`Status: ${variant}`}>
      {children}
    </span>
  );
}
