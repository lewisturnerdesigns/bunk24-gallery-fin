import type { Metadata } from 'next';
import { AdminInquiriesClient } from './AdminInquiriesClient';

export const metadata: Metadata = { title: 'Inquiries' };

async function getInquiries() {
  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const res = await fetch(`${apiBase}/inquiries/admin?limit=100`, { cache: 'no-store' });
    if (!res.ok) return [];
    const json = await res.json();
    return json.data || [];
  } catch { return []; }
}

export default async function AdminInquiriesPage() {
  const inquiries = await getInquiries();
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-4xl font-light">Inquiries</h1>
      </div>
      <AdminInquiriesClient initialInquiries={inquiries} />
    </div>
  );
}
