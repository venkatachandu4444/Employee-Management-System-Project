import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle, ServerCrash, ShieldX } from 'lucide-react';

interface ErrorPageProps {
  code: number;
  title: string;
  message: string;
  icon: React.ReactNode;
}

function ErrorPage({ code, title, message, icon }: ErrorPageProps) {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ background: 'var(--bg-page)' }}
    >
      <div className="text-center">
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          {icon}
        </div>
        <h1 className="text-7xl font-bold mono mb-2" style={{ color: 'var(--brand)' }}>{code}</h1>
        <h2 className="text-2xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        <p className="text-sm mb-8 max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>{message}</p>
        <Link to="/" className="btn btn-primary">
          <Home size={14} /> Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function NotFoundPage() {
  return (
    <ErrorPage
      code={404}
      title="Page not found"
      message="The page you're looking for doesn't exist or has been moved."
      icon={<AlertTriangle size={40} style={{ color: 'var(--brand)' }} />}
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorPage
      code={500}
      title="Server error"
      message="Something went wrong on our end. Please try again later."
      icon={<ServerCrash size={40} style={{ color: '#DC2626' }} />}
    />
  );
}

export function ForbiddenPage() {
  return (
    <ErrorPage
      code={403}
      title="Access denied"
      message="You don't have permission to access this page."
      icon={<ShieldX size={40} style={{ color: '#D97706' }} />}
    />
  );
}
