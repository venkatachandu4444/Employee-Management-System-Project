import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 14,
  md: 20,
  lg: 32,
};

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  return (
    <Loader2
      size={sizeMap[size]}
      className={`animate-spin ${className}`}
      style={{ color: 'var(--brand)' }}
      aria-label="Loading..."
    />
  );
}
