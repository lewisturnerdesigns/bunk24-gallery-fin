import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    AVAILABLE: 'Available',
    SOLD: 'Sold',
    RESERVED: 'Reserved',
    HIDDEN: 'Hidden',
  };
  return map[status] || status;
}

export function getStatusClass(status: string): string {
  const map: Record<string, string> = {
    AVAILABLE: 'badge--available',
    SOLD: 'badge--sold',
    RESERVED: 'badge--reserved',
  };
  return map[status] || '';
}

export function getCheckoutModeLabel(mode: string): string {
  const map: Record<string, string> = {
    simulated: 'Pre-Launch Preview',
    live_test: 'Test Mode',
    live: 'Live',
  };
  return map[mode] || mode;
}

export function formatDimensions(dim: string | null): string {
  if (!dim) return '';
  return dim;
}
