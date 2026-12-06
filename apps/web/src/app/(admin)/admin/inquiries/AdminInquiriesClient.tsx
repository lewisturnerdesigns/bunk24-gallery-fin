'use client';

import { useState } from 'react';
import { inquiriesApi } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
  artwork: { title: string; slug: string } | null;
}

const STATUS_OPTIONS = ['OPEN', 'RESPONDED', 'CLOSED'] as const;

export function AdminInquiriesClient({ initialInquiries }: { initialInquiries: Inquiry[] }) {
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function updateStatus(id: string, status: typeof STATUS_OPTIONS[number]) {
    setUpdating(id);
    try {
      await inquiriesApi.updateStatus(id, status);
      setInquiries(prev => prev.map(i => i.id === id ? { ...i, status } : i));
      toast.success(`Marked as ${status.toLowerCase()}`);
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  }

  if (inquiries.length === 0) {
    return <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No inquiries yet.</p>;
  }

  return (
    <div style={{ border: '1px solid var(--border-default)' }}>
      {inquiries.map((inquiry, i) => (
        <div
          key={inquiry.id}
          style={{ borderBottom: i < inquiries.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
        >
          <div
            className="flex items-start justify-between p-5 cursor-pointer"
            onClick={() => setExpanded(expanded === inquiry.id ? null : inquiry.id)}
            role="button"
            tabIndex={0}
            aria-expanded={expanded === inquiry.id}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(expanded === inquiry.id ? null : inquiry.id); }}
          >
            <div>
              <div className="flex items-center gap-3 mb-1">
                <p className="font-medium text-sm">{inquiry.name}</p>
                <span
                  className={cn('badge', {
                    'badge--available': inquiry.status === 'RESPONDED',
                    'badge--reserved': inquiry.status === 'OPEN',
                    'badge--sold': inquiry.status === 'CLOSED',
                  })}
                >
                  {inquiry.status}
                </span>
              </div>
              <p className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>{inquiry.email}</p>
              {inquiry.artwork && (
                <p className="font-mono text-xs mt-1" style={{ color: 'var(--fg-subtle)' }}>Re: {inquiry.artwork.title}</p>
              )}
            </div>
            <p className="font-mono text-xs flex-shrink-0" style={{ color: 'var(--fg-subtle)' }}>
              {new Date(inquiry.createdAt).toLocaleDateString()}
            </p>
          </div>

          {expanded === inquiry.id && (
            <div className="px-5 pb-5" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', background: 'var(--bg-secondary)' }}>
              <p className="text-sm mb-4" style={{ color: 'var(--fg-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                {inquiry.message}
              </p>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>Mark as:</span>
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={(e) => { e.stopPropagation(); updateStatus(inquiry.id, s); }}
                    disabled={updating === inquiry.id || inquiry.status === s}
                    className={cn('btn btn-sm btn-secondary', inquiry.status === s && 'opacity-50 pointer-events-none')}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
