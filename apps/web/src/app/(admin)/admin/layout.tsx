import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Bunk24 Admin' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Server-side auth check: verify the access_token cookie exists
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token');

  // If no token, redirect to login
  if (!token?.value) {
    redirect('/admin/login');
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <main className="flex-1 overflow-auto" style={{ background: 'var(--bg-primary)', paddingLeft: 0 }}>
        {children}
      </main>
    </div>
  );
}
