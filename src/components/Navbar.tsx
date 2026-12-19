import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { DoorId } from '../pages/DoorDetailPage';
import { Menu, X, ShieldCheck, ArrowUpRight, FileText } from 'lucide-react';

export type AppPage = 'home' | 'work' | DoorId;

interface NavbarProps {
  activePage: AppPage;
  onNavigatePage: (page: AppPage, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigatePage }) => {
  const { personal, setIsAdminOpen, isAuthenticated, downloadResume } = usePortfolio();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [localTimeChip, setLocalTimeChip] = useState('');

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const timeStr = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Dhaka',
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
          .format(now)
          .toLowerCase()
          .replace(/\s+/g, '');
        const dayStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          day: 'numeric',
        }).format(now);
        const monthYearStr = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Dhaka',
          month: 'long',
          year: 'numeric',
        }).format(now);
        setLocalTimeChip(`${timeStr} · ${dayStr} ${monthYearStr}`);
      } catch {
        setLocalTimeChip('Dhaka · BDT');
      }
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (e: React.MouseEvent, page: AppPage, sectionId?: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  const navItems: { label: string; page: AppPage; sectionId?: string; href: string }[] = [
    { label: 'Home', page: 'home', sectionId: 'home', href: '#home' },
    { label: 'Web Systems', page: 'web', href: '#door/web' },
    { label: 'AI & Vision', page: 'ai', href: '#door/ai' },
    { label: 'Research', page: 'research', href: '#door/research' },
    { label: 'Skills', page: 'skills', href: '#door/skills' },
    { label: 'My story', page: 'home', sectionId: 'about', href: '#about' },
    { label: 'Contact', page: 'home', sectionId: 'contact-footer', href: '#contact-footer' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-[var(--background)]/90 backdrop-blur-md border-b border-[var(--line)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pr-16 sm:pr-24 h-16 flex items-center justify-between gap-4">
        {/* Left spacer on xl to keep nav links optically centered like reference */}
        <a
          href="#home"
          onClick={(e) => handleNav(e, 'home', 'home')}
          className="xl:hidden text-base font-bold tracking-tight text-[var(--foreground)] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0"
        >
          {personal.name.split(' ')[0]}
          <span className="opacity-45 font-medium">.</span>
        </a>
        <div className="hidden xl:block w-16 shrink-0" aria-hidden="true" />

        {/* Centered Single-Line Nav Links */}
        <nav className="hidden xl:flex items-center gap-6 text-[13.5px] font-medium text-[var(--foreground)]/78">
          {navItems.map((item) => {
            const isDoorActive = item.page !== 'home' && activePage === item.page;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNav(e, item.page, item.sectionId)}
                aria-current={isDoorActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--foreground)] ${
                  isDoorActive ? 'text-[var(--foreground)] font-semibold' : ''
                }`}
              >
                {item.label}
                {isDoorActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[var(--foreground)]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Compact tablet nav (md..lg) */}
        <nav className="hidden md:flex xl:hidden items-center gap-4 text-[13px] font-medium text-[var(--foreground)]/74">
          {navItems.slice(0, 5).map((item) => {
            const isDoorActive = item.page !== 'home' && activePage === item.page;
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNav(e, item.page, item.sectionId)}
                aria-current={isDoorActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[var(--foreground)] ${
                  isDoorActive ? 'text-[var(--foreground)] font-semibold' : ''
                }`}
              >
                {item.label}
                {isDoorActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[var(--foreground)]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right: Local Time Chip + Subtle Resume & Admin */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="hidden lg:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11.5px] font-sans tabular-nums border"
            style={{
              background: 'var(--chip-bg)',
              borderColor: 'var(--chip-line)',
            }}
            title="Oakimul Sami's Local Time (Dhaka, Bangladesh)"
          >
            <span className="opacity-60">Local time</span>
            <span className="font-semibold text-[var(--foreground)]">
              {localTimeChip.split(' · ')[0]}
            </span>
            <span className="opacity-35" aria-hidden="true">·</span>
            <span className="opacity-75">
              {localTimeChip.split(' · ')[1] || ''}
            </span>
          </div>

          <button
            type="button"
            onClick={downloadResume}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:bg-[var(--chip-bg-h)]"
            style={{
              background: 'var(--chip-bg)',
              borderColor: 'var(--chip-line)',
            }}
            title="Download CV / Resume"
            aria-label="Download CV / Resume"
          >
            <FileText className="w-3.5 h-3.5 opacity-75" />
          </button>

          <button
            type="button"
            onClick={() => setIsAdminOpen(true)}
            aria-label="Open Admin Panel"
            title="Manage Portfolio (Admin)"
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
              isAuthenticated
                ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
                : 'text-[var(--foreground)]/70 hover:text-[var(--foreground)] border-[var(--chip-line)] bg-[var(--chip-bg)]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle Navigation Menu"
            className="xl:hidden w-9 h-9 rounded-full flex items-center justify-center border border-[var(--chip-line)] bg-[var(--chip-bg)] text-[var(--foreground)] cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Drawer */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-[var(--background)]/96 backdrop-blur-lg border-b border-[var(--line)] px-5 py-4 space-y-2 shadow-xl">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const isDoorActive = item.page !== 'home' && activePage === item.page;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNav(e, item.page, item.sectionId)}
                  className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isDoorActive
                      ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] font-semibold'
                      : 'text-[var(--foreground)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#work"
              onClick={(e) => handleNav(e, 'work')}
              className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activePage === 'work'
                  ? 'bg-[var(--btn-bg)] text-[var(--btn-fg)] font-semibold'
                  : 'text-[var(--foreground)] hover:bg-[var(--surface)]'
              }`}
            >
              All Projects Archive
            </a>
          </div>

          <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between gap-3">
            <span className="text-xs font-mono opacity-65">{localTimeChip}</span>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                downloadResume();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
              style={{
                background: 'var(--btn-bg)',
                color: 'var(--btn-fg)',
              }}
            >
              <span>Download Resume</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
