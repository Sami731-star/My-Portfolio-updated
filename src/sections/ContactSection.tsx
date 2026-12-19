import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import {
  Github,
  Linkedin,
  Facebook,
  Instagram,
  Mail,
  FileText,
  ArrowUpRight,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import { WhatsAppIcon, getWhatsAppUrl } from '../components/SocialIcons';

interface ContactSectionProps {
  onViewWork?: () => void;
}

const INQUIRY_TOPICS = [
  'Software Role',
  'Full-Stack Web App',
  'AI / ML Project',
  'Collaboration',
] as const;

export const ContactSection: React.FC<ContactSectionProps> = ({ onViewWork }) => {
  const { personal, downloadResume } = usePortfolio();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [selectedTopic, setSelectedTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = () => {
    if (!personal.email) return;
    navigator.clipboard.writeText(personal.email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    });
  };

  const buildBriefText = () => {
    const lines = [
      `Topic: ${selectedTopic}`,
      senderName ? `From: ${senderName}` : '',
      senderEmail ? `Reply Email: ${senderEmail}` : '',
      '',
      message || 'Hi Oakimul, I would like to connect regarding a project or opportunity.',
    ].filter((l) => l !== '');
    return lines.join('\n');
  };

  const handleSendMailto = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `[${selectedTopic}] Inquiry${senderName ? ` from ${senderName}` : ''}`
    );
    const body = encodeURIComponent(buildBriefText());
    window.location.href = `mailto:${personal.email}?subject=${subject}&body=${body}`;
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(buildBriefText()).then(() => {
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    });
  };

  const socialLinks = [
    {
      id: 'github',
      label: 'GitHub',
      href: personal.github || 'https://github.com/sami731-star',
      icon: <Github className="w-4 h-4" />,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: personal.linkedin || 'https://linkedin.com/in/oakimul-sami',
      icon: <Linkedin className="w-4 h-4" />,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: getWhatsAppUrl(personal.whatsapp || '+8801560062460'),
      icon: <WhatsAppIcon className="w-4 h-4" />,
    },
    {
      id: 'facebook',
      label: 'Facebook',
      href: personal.facebook || 'https://facebook.com/oakimul.sami',
      icon: <Facebook className="w-4 h-4" />,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: personal.instagram || 'https://instagram.com/oakimul.sami',
      icon: <Instagram className="w-4 h-4" />,
    },
    {
      id: 'resume',
      label: 'Resume / CV',
      href: personal.resumeUrl || '#',
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        downloadResume();
      },
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 px-4 sm:px-6 relative z-10 border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column (6 cols): Direct Contact + Socials */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tracking-wide">
                08. Get in Touch
              </p>
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white text-balance">
                Let&apos;s build something{' '}
                <span className="font-editorial italic font-medium text-blue-600 dark:text-blue-400">
                  together.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg">
                Open to software engineering roles, web &amp; database systems, and AI research collaborations. Usually replies within 24 hours.
              </p>
            </div>

            {/* Direct Email Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                  Direct Email
                </div>
                <a
                  href={`mailto:${personal.email}`}
                  className="text-base sm:text-xl font-semibold text-zinc-950 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate block"
                >
                  {personal.email}
                </a>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400 transition-colors cursor-pointer"
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
                <a
                  href={`mailto:${personal.email}`}
                  className="p-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                  title="Send email"
                  aria-label="Send email"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Clean 2-Column Directory Links */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {socialLinks.map((item) => {
                const isExternal = item.href.startsWith('http');
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={item.onClick}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noreferrer' : undefined}
                    className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors group"
                  >
                    <div className="flex items-center gap-2 min-w-0 text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white">
                      {item.icon}
                      <span className="text-xs sm:text-sm font-medium truncate">
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                  </a>
                );
              })}

              {onViewWork && (
                <button
                  type="button"
                  onClick={onViewWork}
                  className="col-span-2 sm:col-span-3 flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-600 dark:hover:border-blue-500 text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Browse Full Work Archive</span>
                  <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </button>
              )}
            </div>
          </div>

          {/* Right Column (6 cols): Interactive Guided Inquiry Composer */}
          <form
            onSubmit={handleSendMailto}
            className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-zinc-800 space-y-5"
          >
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-950 dark:text-white">
                Send a Quick Inquiry
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Select a topic and compose a brief — opens your mail client pre-filled or copies cleanly.
              </p>
            </div>

            {/* Topic Selector Tabs */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block">
                Inquiry Topic
              </label>
              <div className="flex flex-wrap gap-1.5">
                {INQUIRY_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTopic === topic
                        ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-zinc-950 dark:border-white'
                        : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="inquiry-name"
                  className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block"
                >
                  Your Name
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Alex Rahman"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="inquiry-email"
                  className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block"
                >
                  Your Email
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="inquiry-message"
                className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block"
              >
                Project or Role Details
              </label>
              <textarea
                id="inquiry-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me a little about the project timeline, stack, or opportunity..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>Send via Email App</span>
              </button>

              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-700 dark:text-zinc-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedBrief ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy Brief</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
