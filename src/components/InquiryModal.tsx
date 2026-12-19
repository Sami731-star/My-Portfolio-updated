import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { X, ArrowRight, Copy, CheckCircle2, Mail } from 'lucide-react';
import { WhatsAppIcon, getWhatsAppUrl } from './SocialIcons';

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SCOPES = [
  'Web Application',
  'Backend & MySQL',
  'AI / Vision Build',
  'Software Role / Intern',
];

export const InquiryModal: React.FC<InquiryModalProps> = ({ isOpen, onClose }) => {
  const { personal } = usePortfolio();
  const [selectedScope, setSelectedScope] = useState(SCOPES[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKey);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subject = `[${selectedScope}] Project Inquiry from ${name.trim() || 'Visitor'}`;
  const fullBody = `Hi Oakimul,\n\nTopic: ${selectedScope}\nFrom: ${name.trim() || 'N/A'} (${email.trim() || 'no email provided'})\n\n${message.trim() || 'I would love to discuss building a project together.'}`;
  const mailtoUrl = `mailto:${personal.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(fullBody)}`;

  const copyBrief = () => {
    navigator.clipboard?.writeText(`To: ${personal.email}\n${subject}\n\n${fullBody}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Hire me inquiry modal"
    >
      <div
        className="relative w-full max-w-xl rounded-[1.75rem] border border-[var(--line)] bg-[var(--background)] text-[var(--foreground)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[var(--line)] bg-[var(--surface)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest opacity-60">
              Guided Inquiry
            </p>
            <h3 className="text-xl font-bold tracking-tight">
              Need something built? Let&apos;s talk.
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--line)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
            aria-label="Close inquiry modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Scope Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-mono uppercase tracking-wider opacity-65">
              1. What are we building?
            </label>
            <div className="flex flex-wrap gap-2">
              {SCOPES.map((scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => setSelectedScope(scope)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedScope === scope
                      ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] border-transparent'
                      : 'border-[var(--line)] bg-[var(--surface)]/50 text-[var(--foreground)]/80 hover:border-[var(--foreground)]/40'
                  }`}
                >
                  {scope}
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium opacity-75">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tariq Hasan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--story-bg)] text-sm text-[var(--foreground)] placeholder:opacity-45 focus:outline-none focus:border-[var(--foreground)]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium opacity-75">Your Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--story-bg)] text-sm text-[var(--foreground)] placeholder:opacity-45 focus:outline-none focus:border-[var(--foreground)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium opacity-75">Project Brief / Note</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share timeline, goals, or role details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line)] bg-[var(--story-bg)] text-sm text-[var(--foreground)] placeholder:opacity-45 focus:outline-none focus:border-[var(--foreground)] resize-none"
            />
          </div>

          {/* Action Row */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <a
              href={mailtoUrl}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-xs sm:text-sm font-bold transition-transform hover:scale-[1.01]"
              style={{
                background: 'var(--btn-bg)',
                color: 'var(--btn-fg)',
              }}
            >
              <Mail className="w-4 h-4" />
              <span>Open in Email App</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={copyBrief}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full border border-[var(--line)] hover:bg-[var(--surface)] text-xs font-semibold transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Brief</span>
                </>
              )}
            </button>

            {personal.whatsapp && (
              <a
                href={getWhatsAppUrl(personal.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full border border-[var(--line)] hover:bg-[var(--surface)] text-xs font-semibold transition-colors"
                title="Message on WhatsApp"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-500" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
