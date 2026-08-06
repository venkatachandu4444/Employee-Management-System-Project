import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, Building2, X, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '@/api/services';
import { Avatar } from './Avatar';
import { LoadingSpinner } from './LoadingSpinner';

interface GlobalSearchProps {
  onClose: () => void;
}

export function GlobalSearch({ onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchApi.search(query),
    enabled: query.trim().length >= 2,
    staleTime: 3000,
  });

  const employees = data?.data?.data?.employees ?? [];
  const departments = data?.data?.data?.departments ?? [];
  const hasResults = employees.length > 0 || departments.length > 0;

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content w-full"
        style={{ maxWidth: '640px', margin: '15vh auto 0', borderRadius: '12px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Input */}
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <Search size={20} style={{ color: 'var(--text-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employees, departments..."
            className="flex-1 bg-transparent border-none outline-none text-base"
            style={{ color: 'var(--text-primary)' }}
            autoComplete="off"
          />
          {isLoading && <LoadingSpinner size="sm" />}
          <button onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Close search">
            <X size={16} />
          </button>
        </div>

        {/* Results */}
        <div className="p-2" style={{ maxHeight: '480px', overflowY: 'auto' }}>
          {query.length >= 2 ? (
            hasResults ? (
              <>
                {employees.length > 0 && (
                  <div className="mb-4">
                    <div className="px-3 py-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                      EMPLOYEES
                    </div>
                    {employees.map((emp) => (
                      <button
                        key={emp.id}
                        onClick={() => handleSelect(`/employees/${emp.id}`)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
                        style={{ '--hover-bg': 'var(--bg-surface)' } as React.CSSProperties}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <Avatar src={emp.profilePicture} name={emp.fullName} size="sm" />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                            {emp.fullName}
                          </div>
                          <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                            {emp.designation} · {emp.department?.name}
                          </div>
                        </div>
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    ))}
                  </div>
                )}

                {departments.length > 0 && (
                  <div>
                    <div className="px-3 py-2 text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                      DEPARTMENTS
                    </div>
                    {departments.map((dept) => (
                      <button
                        key={dept.id}
                        onClick={() => handleSelect(`/departments`)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-left"
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--bg-surface)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ background: 'var(--brand-light)' }}>
                          <Building2 size={16} style={{ color: 'var(--brand)' }} />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{dept.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{dept.employeeCount} employees</div>
                        </div>
                        <ArrowRight size={14} style={{ color: 'var(--text-muted)' }} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              !isLoading && (
                <div className="empty-state py-12">
                  <Search size={40} className="empty-state-icon mx-auto mb-3" />
                  <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No results for "{query}"</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Try a different search term</p>
                </div>
              )
            )
          ) : (
            <div className="px-3 py-8 text-center">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Type at least 2 characters to search</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
