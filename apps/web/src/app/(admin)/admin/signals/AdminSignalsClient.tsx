'use client';

import { useState } from 'react';
import { signalsApi } from '@/lib/api';
import { toast } from 'sonner';
import { CheckCircle, Archive, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Signal {
  id: string;
  type: string;
  status: string;
  createdAt: string;
  artwork: { title: string; slug: string } | null;
}

export function AdminSignalsClient({ initialSignals }: { initialSignals: Signal[] }) {
  const [signals, setSignals] = useState(initialSignals);
  const [updating, setUpdating] = useState<string | null>(null);

  async function updateStatus(id: string, status: 'APPROVED' | 'ARCHIVED') {
    setUpdating(id);
    try {
      await signalsApi.updateStatus(id, status);
      setSignals((prev) => prev.map((s) => s.id === id ? { ...s, status } : s));
      toast.success(`Signal ${status.toLowerCase()}`);
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  }

  const pending = signals.filter(s => s.status === 'PENDING');
  const approved = signals.filter(s => s.status === 'APPROVED');
  const archived = signals.filter(s => s.status === 'ARCHIVED');

  function SignalTable({ items, title }: { items: Signal[]; title: string }) {
    if (items.length === 0) return null;
    return (
      <div className="mb-8">
        <h2 className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--fg-muted)' }}>{title} ({items.length})</h2>
        <div style={{ border: '1px solid var(--border-default)' }}>
          {items.map((signal, i) => (
            <div
              key={signal.id}
              className="flex items-center justify-between p-4"
              style={{ borderBottom: i < items.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}
            >
              <div>
                <p className="text-sm font-medium">{signal.artwork?.title || 'Unknown artwork'}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--fg-muted)' }}>
                    {signal.type}
                  </span>
                  <span className="font-mono text-xs" style={{ color: 'var(--fg-subtle)' }}>
                    {new Date(signal.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {signal.status !== 'APPROVED' && (
                  <button
                    onClick={() => updateStatus(signal.id, 'APPROVED')}
                    disabled={updating === signal.id}
                    aria-label="Approve signal"
                    className="btn btn-sm"
                    style={{ color: 'var(--status-available)', borderColor: 'var(--status-available)' }}
                  >
                    <CheckCircle size={14} /> Approve
                  </button>
                )}
                {signal.status !== 'ARCHIVED' && (
                  <button
                    onClick={() => updateStatus(signal.id, 'ARCHIVED')}
                    disabled={updating === signal.id}
                    aria-label="Archive signal"
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    <Archive size={14} /> Archive
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {signals.length === 0 && (
        <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No signals yet.</p>
      )}
      <SignalTable items={pending} title="Pending Review" />
      <SignalTable items={approved} title="Approved (Visible Publicly)" />
      <SignalTable items={archived} title="Archived" />
    </div>
  );
}
