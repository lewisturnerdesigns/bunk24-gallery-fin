import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

export const metadata: Metadata = {
  title: 'Contact & Inquiries',
  description: 'Get in touch with Bunk24 for acquisition inquiries, collector arrangements, or general questions.',
};

export default function ContactPage() {
  return (
    <div style={{ paddingTop: '72px' }}>
      <div className="container-gallery py-16">
        <div className="grid md:grid-cols-2 gap-20 items-start">
          <div>
            <p className="section-label mb-4">Get in Touch</p>
            <h1 className="font-display text-5xl md:text-6xl font-light mb-8" style={{ letterSpacing: '-0.02em' }}>
              Contact &amp;
              <br />
              <em style={{ color: 'var(--fg-muted)' }}>Inquiries</em>
            </h1>
            <div className="space-y-6" style={{ color: 'var(--fg-secondary)', lineHeight: 1.7 }}>
              <p>
                We welcome inquiries about specific works, collector arrangements, studio visits, and institutional lending.
              </p>
              <p>
                For immediate inquiries about TURNER's works or print editions, please use the form or contact us directly.
              </p>
            </div>
            <div className="mt-10 space-y-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--fg-muted)' }}>Email</p>
                <a href="mailto:gallery@bunk24.com" className="font-display text-lg hover:underline">gallery@bunk24.com</a>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--fg-muted)' }}>Response time</p>
                <p className="text-sm" style={{ color: 'var(--fg-secondary)' }}>Within 1–2 business days</p>
              </div>
            </div>
          </div>

          <div>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
