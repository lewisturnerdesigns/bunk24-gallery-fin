'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { artworksApi, printifyApi } from '@/lib/api';
import { toast } from 'sonner';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

type PrintEntry = {
  id: string;
  title: string;
  status: string;
  isVisible: boolean;
  originalArtworkId: string | null;
  variants?: { id: string }[];
  media?: { url: string; alt: string }[];
};

type OriginalOption = { id: string; title: string };

export function AdminPrintsClient({ initialPrints }: { initialPrints: PrintEntry[] }) {
  const [prints, setPrints] = useState(initialPrints);
  const [originals, setOriginals] = useState<OriginalOption[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      artworksApi.listAdmin({ type: 'PRINT', limit: 100 }),
      artworksApi.listAdmin({ type: 'ORIGINAL', limit: 100 }),
    ])
      .then(([printResult, originalResult]) => {
        setPrints(printResult.data || []);
        setOriginals(originalResult.data || []);
      })
      .catch((err: Error) => toast.error('Could not load artwork', { description: err.message }));
  }, []);

  async function handleSync() {
    setSyncing(true);
    try {
      const result = await printifyApi.sync();
      toast.success(`Sync complete: ${result.data?.itemsSynced || 0} items synced`);
      // Refresh the list
      const updated = await artworksApi.listAdmin({ type: 'PRINT', limit: 100 });
      setPrints(updated.data || []);
    } catch (err) {
      toast.error('Sync failed', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSyncing(false);
    }
  }

  async function toggleVisibility(id: string, isVisible: boolean) {
    setUpdating(id);
    try {
      await artworksApi.toggleVisibility(id, isVisible);
      setPrints(prev => prev.map(p => p.id === id ? { ...p, isVisible } : p));
      toast.success(isVisible ? 'Now visible' : 'Hidden from public');
    } catch {
      toast.error('Update failed');
    } finally {
      setUpdating(null);
    }
  }

  async function linkOriginal(printId: string, originalArtworkId: string) {
    setUpdating(printId);
    try {
      await artworksApi.update(printId, { originalArtworkId: originalArtworkId || null });
      setPrints((prev) => prev.map((print) =>
        print.id === printId ? { ...print, originalArtworkId: originalArtworkId || null } : print,
      ));
      toast.success(originalArtworkId ? 'Print linked to original' : 'Original link removed');
    } catch (err) {
      toast.error('Could not update original link', {
        description: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div>
      {/* Sync controls */}
      <div className="flex items-center gap-4 mb-8 p-5" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-default)' }}>
        <div className="flex-1">
          <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--fg-muted)' }}>Printify Sync</p>
          <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>Pull latest products from your Printify shop. Manual edits (visibility, status) are preserved.</p>
        </div>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="btn btn-secondary btn-md"
          aria-busy={syncing}
        >
          <RefreshCw size={14} className={cn(syncing && 'animate-spin')} />
          {syncing ? 'Syncing...' : 'Sync Now'}
        </button>
      </div>

      {/* Prints table */}
      {prints.length === 0 ? (
        <p className="font-mono text-sm" style={{ color: 'var(--fg-muted)' }}>No prints yet. Run a Printify sync to import products.</p>
      ) : (
        <div style={{ border: '1px solid var(--border-default)' }}>
          {prints.map((print, i) => (
            <div
              key={print.id}
              className="flex items-center gap-4 p-4"
              style={{ borderBottom: i < prints.length - 1 ? '1px solid var(--border-subtle)' : 'none', opacity: print.isVisible ? 1 : 0.5 }}
            >
              {print.media?.[0] && (
                <div className="relative w-14 h-16 flex-shrink-0 overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                  <Image src={print.media[0].url} alt={print.media[0].alt || print.title} fill sizes="56px" className="object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{print.title}</p>
                <p className="font-mono text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>{print.variants?.length || 0} variants</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Original artwork for ${print.title}`}
                  value={print.originalArtworkId || ''}
                  onChange={(event) => linkOriginal(print.id, event.target.value)}
                  disabled={updating === print.id}
                  className="form-select text-xs"
                  style={{ width: 'min(240px, 30vw)', padding: '0.4rem 0.6rem' }}
                >
                  <option value="">Not linked to an original</option>
                  {originals.map((original) => (
                    <option key={original.id} value={original.id}>{original.title}</option>
                  ))}
                </select>
                <span className={`badge badge--${print.status.toLowerCase() === 'available' ? 'available' : print.status.toLowerCase() === 'sold' ? 'sold' : 'reserved'}`}>
                  {print.status}
                </span>
                <button
                  onClick={() => toggleVisibility(print.id, !print.isVisible)}
                  disabled={updating === print.id}
                  aria-label={print.isVisible ? 'Hide from public' : 'Show to public'}
                  className="btn btn-ghost btn-sm p-2"
                >
                  {print.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
