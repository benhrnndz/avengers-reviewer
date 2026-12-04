import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Search, Menu, X, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenGlossary: () => void;
  watchedCount: number;
  totalWatchlist: number;
}

const SECTION_IDS = [
  'doomsday',
  'post-credits',
  'watchlist',
  'characters',
  'infinity-saga',
  'multiverse-saga',
  'fox-legacy',
] as const;

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSearch,
  onOpenGlossary,
  watchedCount,
  totalWatchlist,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('doomsday');
  const headerRef = useRef<HTMLElement | null>(null);

  const navLinks = useMemo(
    () => [
      { id: 'doomsday', label: 'Doomsday' },
      { id: 'post-credits', label: 'Trailers & Stingers' },
      { id: 'watchlist', label: `Watchlist (${totalWatchlist})` },
      { id: 'characters', label: 'Characters' },
      { id: 'infinity-saga', label: 'Infinity Saga' },
      { id: 'multiverse-saga', label: 'Multiverse Saga' },
      { id: 'fox-legacy', label: 'Non-MCU Vault' },
    ],
    [totalWatchlist]
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scrollspy active-section tracking
  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const visibleMap = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleMap.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleMap.delete(entry.target.id);
          }
        });

        if (visibleMap.size > 0) {
          // Pick the section highest on the page that is meaningfully intersecting
          for (const id of SECTION_IDS) {
            if (visibleMap.has(id)) {
              setActiveSection(id);
              break;
            }
          }
        }
      },
      {
        rootMargin: '-18% 0px -60% 0px',
        threshold: [0, 0.1, 0.25],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Close mobile menu on Escape or click outside
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#09090B]/92 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-[#09090B]/65 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
        {/* Wordmark */}
        <a
          href="#doomsday"
          className="flex items-center gap-2 shrink-0 group rounded-md"
        >
          <img
            src="/avengers-icon.png"
            alt="Avengers emblem"
            className="w-5 h-5 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-display font-semibold text-sm tracking-[-0.02em] text-zinc-100">
            MCU Codex
          </span>
          <span className="hidden sm:inline text-zinc-600 text-xs">/</span>
          <span className="hidden sm:inline font-mono-tech text-[11px] text-zinc-400">
            Doomsday Edition
          </span>
        </a>

        {/* Primary nav with scrollspy indicator */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-0.5">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={isActive ? 'location' : undefined}
                className={`relative px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-white bg-white/[0.08]'
                    : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0.5 left-2.5 right-2.5 h-[1.5px] rounded-full bg-emerald-400" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Utility controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 h-8 px-2.5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-zinc-300 hover:text-white transition-all duration-150 active:scale-[0.98] cursor-pointer"
            aria-label="Search MCU Codex (Press / or Cmd+K)"
          >
            <Search className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block px-1 py-0.5 text-[10px] font-mono-tech leading-none rounded bg-white/[0.07] text-zinc-400">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenGlossary}
            aria-label="Open Beginner Glossary"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-zinc-400" />
            <span className="hidden sm:inline">Glossary</span>
          </button>

          <a
            href="#watchlist"
            aria-label={`Watchlist readiness: ${watchedCount} of ${totalWatchlist} watched`}
            className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/25 text-xs font-mono-tech text-emerald-300 tabular-nums transition-colors duration-150"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 lg:hidden xl:inline-block" />
            <span>
              {watchedCount}/{totalWatchlist}
            </span>
            <span className="hidden xl:inline">Ready</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="lg:hidden p-1.5 rounded-md text-zinc-300 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-[#09090B]/98 border-b border-white/[0.08] px-4 py-3.5 shadow-2xl"
        >
          <div className="grid grid-cols-2 gap-1.5">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-500/30'
                      : 'text-zinc-300 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
            <a
              href="#watchlist"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-500/12 border border-emerald-500/25 text-xs font-mono-tech text-emerald-300 tabular-nums"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {watchedCount}/{totalWatchlist} Watchlist Ready
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenGlossary();
              }}
              className="text-xs text-zinc-400 hover:text-white px-2.5 py-1.5 rounded-md hover:bg-white/[0.05] cursor-pointer"
            >
              Beginner Glossary
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
