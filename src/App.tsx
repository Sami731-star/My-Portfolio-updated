import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from './hooks/useTheme';
import { PortfolioProvider } from './context/PortfolioContext';
import { Project } from './data/projects';

// Core Chrome & Interactive Modals
import { IntroPreloader } from './components/IntroPreloader';
import { PullCord } from './components/PullCord';
import { Navbar, AppPage } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { AbilityCardModal } from './components/AbilityCardModal';
import { InquiryModal } from './components/InquiryModal';
import { AdminModal } from './components/AdminModal';

// Home Narrative Sections
import { HeroSection } from './sections/HeroSection';
import { DoorsSection } from './sections/DoorsSection';
import { StorySection } from './sections/StorySection';

// Dedicated Pages
import { WorkPage } from './pages/WorkPage';
import { DoorDetailPage, DoorId } from './pages/DoorDetailPage';

function parseHashToPage(hashStr: string): AppPage {
  const h = hashStr.toLowerCase();
  if (h === '#work' || h === '#/work' || h === '#projects') return 'work';
  if (h === '#door/web' || h === '#/door/web') return 'web';
  if (h === '#door/ai' || h === '#/door/ai') return 'ai';
  if (h === '#door/research' || h === '#/door/research') return 'research';
  if (h === '#door/skills' || h === '#/door/skills') return 'skills';
  return 'home';
}

function PortfolioAppContent() {
  const { theme, toggleTheme } = useTheme();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isPhotoLightboxOpen, setIsPhotoLightboxOpen] = useState(false);
  const [isAbilityCardOpen, setIsAbilityCardOpen] = useState(false);
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [introReady, setIntroReady] = useState(false);

  const [activePage, setActivePage] = useState<AppPage>(() => {
    if (typeof window !== 'undefined') {
      return parseHashToPage(window.location.hash);
    }
    return 'home';
  });

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHashToPage(window.location.hash);
      setActivePage(next);
      if (next !== 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigatePage = useCallback((page: AppPage, sectionId?: string) => {
    if (page === 'work') {
      setActivePage('work');
      if (window.location.hash !== '#work') {
        window.history.pushState(null, '', '#work');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'web' || page === 'ai' || page === 'research' || page === 'skills') {
      setActivePage(page);
      const targetHash = `#door/${page}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActivePage('home');
    if (sectionId) {
      if (window.location.hash !== `#${sectionId}`) {
        window.history.pushState(null, '', `#${sectionId}`);
      }
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 45);
    } else {
      window.history.pushState(null, '', '#home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      } else {
        setScrollProgress(0);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const isDoorPage =
    activePage === 'web' ||
    activePage === 'ai' ||
    activePage === 'research' ||
    activePage === 'skills';

  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-200">
      {/* Opening Preloader Curtain (6 Stacked Pills + 000-100 Counter) */}
      <IntroPreloader onComplete={handleIntroComplete} />

      {/* Subtle Top Scroll Hairline */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-[#a4552c] dark:bg-[#D9C6C6] origin-left transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* Signature Top-Right Hanging Lamp Pull Cord (Light/Dark Toggle) */}
      <PullCord theme={theme} onToggleTheme={toggleTheme} introReady={introReady} />

      {/* Top Navigation */}
      <Navbar activePage={activePage} onNavigatePage={navigatePage} />

      {/* Main Content */}
      <main id="main-content" className="relative z-10 focus:outline-none">
        {activePage === 'work' ? (
          <WorkPage
            onBackHome={() => navigatePage('home', 'home')}
            onOpenInquiry={() => setIsInquiryOpen(true)}
            onSelectProject={(project) => setSelectedProject(project)}
          />
        ) : isDoorPage ? (
          <DoorDetailPage
            doorId={activePage as DoorId}
            onSelectDoor={(door) => navigatePage(door)}
            onBackDoors={() => navigatePage('home', 'works')}
            onSelectProject={(project) => setSelectedProject(project)}
            onViewAllWork={() => navigatePage('work')}
            onOpenInquiry={() => setIsInquiryOpen(true)}
          />
        ) : (
          <>
            <HeroSection
              onOpenPhotoLightbox={() => setIsPhotoLightboxOpen(true)}
              onOpenAbilityCard={() => setIsAbilityCardOpen(true)}
              onOpenInquiry={() => setIsInquiryOpen(true)}
              onViewWork={() => navigatePage('home', 'works')}
            />
            <DoorsSection
              onOpenDoor={(door) => navigatePage(door)}
              onViewAllWork={() => navigatePage('work')}
            />
            <StorySection />
          </>
        )}
      </main>

      {/* Slide-Up Rounded Dark Footer */}
      <Footer
        onOpenInquiry={() => setIsInquiryOpen(true)}
        onViewWork={() => navigatePage('home', 'works')}
        onOpenDoor={(door) => navigatePage(door)}
        onNavigateSection={(id) => navigatePage('home', id)}
      />

      {/* Modals */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <AbilityCardModal
        isOpen={isAbilityCardOpen}
        onClose={() => setIsAbilityCardOpen(false)}
        onOpenInquiry={() => setIsInquiryOpen(true)}
      />

      <InquiryModal
        isOpen={isInquiryOpen}
        onClose={() => setIsInquiryOpen(false)}
      />

      <ImageLightboxModal
        isOpen={isPhotoLightboxOpen}
        onClose={() => setIsPhotoLightboxOpen(false)}
      />

      <AdminModal />
    </div>
  );
}

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioAppContent />
    </PortfolioProvider>
  );
}
