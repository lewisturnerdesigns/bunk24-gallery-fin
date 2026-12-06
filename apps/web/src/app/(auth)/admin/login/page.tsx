import type { Metadata } from 'next';
import { AdminLoginForm } from './AdminLoginForm';

export const metadata: Metadata = {
  title: 'Admin Login',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-secondary)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl font-light mb-2">Bunk24</h1>
          <p className="section-label">Gallery Admin</p>
        </div>
        <div className="p-8" style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-default)' }}>
          <AdminLoginForm />
        </div>
      </div>
    </div>
  );
}
