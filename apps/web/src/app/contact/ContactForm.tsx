'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { inquiriesApi } from '@/lib/api';
import { Send } from 'lucide-react';

export function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await inquiriesApi.create(form);
      setSubmitted(true);
      toast.success('Message sent', { description: "We'll be in touch soon." });
    } catch {
      toast.error('Failed to send message. Please try again or email us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="p-10 text-center" style={{ border: '1px solid var(--border-default)', background: 'var(--bg-secondary)' }}>
        <div className="w-12 h-12 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ background: 'var(--status-available-bg)', color: 'var(--status-available)' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="font-display text-2xl font-light mb-2">Message received</h2>
        <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>We'll be in touch within 1–2 business days.</p>
        <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', message: '' }); }} className="btn btn-secondary btn-sm mt-6">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-5">
        <div>
          <label className="form-label" htmlFor="contact-name">Full Name <span aria-hidden="true">*</span></label>
          <input
            id="contact-name"
            type="text"
            required
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            className="form-input"
            placeholder="Your name"
          />
        </div>
        <div>
          <label className="form-label" htmlFor="contact-email">Email <span aria-hidden="true">*</span></label>
          <input
            id="contact-email"
            type="email"
            required
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
            className="form-input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="form-label" htmlFor="contact-message">Message <span aria-hidden="true">*</span></label>
          <textarea
            id="contact-message"
            required
            rows={6}
            value={form.message}
            onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
            className="form-textarea"
            placeholder="Tell us about your interest, the work you're inquiring about, or how we can help..."
          />
        </div>
        <button type="submit" disabled={submitting} className="btn btn-primary btn-lg w-full">
          <Send size={16} />
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
        <p className="font-mono text-xs text-center" style={{ color: 'var(--fg-subtle)' }}>
          Your information is kept private and will not be shared.
        </p>
      </div>
    </form>
  );
}
