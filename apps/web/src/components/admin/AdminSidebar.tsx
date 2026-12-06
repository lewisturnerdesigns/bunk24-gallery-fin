'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Image as ImageIcon, Printer, Users, FolderOpen,
  ShoppingCart, MessageSquare, Radio, LogOut, ExternalLink
} from 'lucide-react';
import { authApi } from '@/lib/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/originals', label: 'Originals', icon: ImageIcon },
  { href: '/admin/prints', label: 'Prints', icon: Printer },
  { href: '/admin/artists', label: 'Artists', icon: Users },
  { href: '/admin/collections', label: 'Collections', icon: FolderOpen },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/signals', label: 'Signals', icon: Radio },
  { href: '/admin/inquiries', label: 'Inquiries', icon: MessageSquare },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await authApi.logout();
      router.push('/admin/login');
    } catch {
      toast.error('Logout failed');
    }
  }

  function isActive(href: string, exact = false) {
    if (exact) return pathname === href;
    return pathname?.startsWith(href);
  }

  return (
    <aside className="admin-sidebar flex flex-col" role="navigation" aria-label="Admin navigation">
      {/* Brand */}
      <div className="p-5" style={{ borderBottom: '1px solid var(--border-default)' }}>
        <p className="font-display text-xl font-light">Bunk24</p>
        <p className="font-mono text-xs uppercase tracking-widest mt-0.5" style={{ color: 'var(--fg-muted)' }}>Gallery Admin</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <ul role="list" className="space-y-0.5">
          {NAV.map(({ href, label, icon: Icon, exact }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn('admin-nav-item', isActive(href, exact) && 'active')}
                aria-current={isActive(href, exact) ? 'page' : undefined}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer actions */}
      <div className="p-3" style={{ borderTop: '1px solid var(--border-default)' }}>
        <Link href="/" target="_blank" className="admin-nav-item">
          <ExternalLink size={16} aria-hidden="true" /> View Site
        </Link>
        <button onClick={handleLogout} className="admin-nav-item w-full" style={{ color: 'var(--status-sold)' }}>
          <LogOut size={16} aria-hidden="true" /> Sign Out
        </button>
      </div>
    </aside>
  );
}
