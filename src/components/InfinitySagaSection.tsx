import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { INFINITY_SAGA_PROJECTS, INFINITY_STONES } from '../data';
import { InfinityStone, ProjectEntry } from '../types';
import { PosterImage } from './PosterImage';

interface InfinitySagaSectionProps {
  onSelectProject: (project: ProjectEntry) => void;
  watchedIds: string[];
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PHASE_META: Record<1 | 2 | 3, { numeral: string; years: string; title: string; arc: string }> = {
  1: {
    numeral: 'Phase I',
    years: '2008 – 2012',
    title: 'Assembling the Legends',
    arc: 'Six distinct heroes — Iron Man, Hulk, Thor, Captain America, Black Widow, and Hawkeye — collide in New York, revealing alien civilizations and the first two Infinity Stones.',
  },
  2: {
    numeral: 'Phase II',
    years: '2013 – 2015',
    title: 'Cracks in the Foundation',
    arc: 'S.H.I.E.L.D. collapses to Hydra, the Guardians open deep space, Ultron sparks global fear, Ant-Man discovers the Quantum Realm, and Thanos claims the Gauntlet.',
  },
  3: {
    numeral: 'Phase III',
    years: '2016 – 2019',
    title: 'The Titan’s Reckoning',
    arc: 'Civil War splits the Avengers as Spider-Man, Doctor Strange, Black Panther, and Captain Marvel debut — culminating in Infinity War’s Snap and Endgame’s Time Heist.',
  },
};

const InteractiveStoneStage: React.FC<{ stone: InfinityStone }> = ({ stone }) => {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawY, { stiffness: 220, damping: 22 });
  const rotateY = useSpring(rawX, { stiffness: 220, damping: 22 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(px * 18);
    rawY.set(-py * 18);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 900 }}
      className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#09090B] ring-1 ring-inset ring-black/20 flex items-center justify-center select-none"
    >
      {/* Subtle physical light cast by the stone onto the dark chamber */}
      <motion.div
        animate={{ opacity: [0.22, 0.38, 0.22], scale: [0.95, 1.06, 0.95] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-44 h-44 rounded-full blur-3xl pointer-events-none"
        style={{ backgroundColor: stone.hex }}
      />

      {/* Precision counter-rotating hairline orbital rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="absolute w-52 h-52 rounded-full border border-dashed pointer-events-none"
        style={{ borderColor: `${stone.hex}44` }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 19, repeat: Infinity, ease: 'linear' }}
        className="absolute w-40 h-40 rounded-full border pointer-events-none"
        style={{ borderColor: 'rgba(255,255,255,0.1)' }}
      />

      {/* Floating + Interactive 3D-tilting real MCU film stone */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative z-10 w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center"
      >
        <motion.div
          animate={{
            y: [-6, 6, -6],
            rotateZ: [-2.5, 2.5, -2.5],
            scale: [1, 1.04, 1],
          }}
          transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
          className="w-full h-full rounded-2xl overflow-hidden ring-1 ring-white/15 shadow-[0_20px_48px_rgba(0,0,0,0.85)] bg-black"
        >
          <img
            src={stone.image}
            alt={`${stone.name} official MCU appearance`}
            className="w-full h-full object-contain p-2.5"
          />
        </motion.div>
      </motion.div>

      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-400 pointer-events-none">
        <span className="hidden [@media(hover:hover)]:inline">Move cursor to tilt</span>
        <span className="[@media(hover:hover)]:hidden">MCU Specimen</span>
        <span style={{ color: stone.hex }}>{stone.color}</span>
      </div>
    </div>
  );
};

export const InfinitySagaSection: React.FC<InfinitySagaSectionProps> = ({
  onSelectProject,
  watchedIds,
}) => {
  const [activePhase, setActivePhase] = useState<'all' | 1 | 2 | 3>(1);
  const [selectedStoneIdx, setSelectedStoneIdx] = useState<number>(0);
  const [stoneDir, setStoneDir] = useState<1 | -1>(1);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isDraggingRail, setIsDraggingRail] = useState(false);
  const [isDraggingFilmstrip, setIsDraggingFilmstrip] = useState(false);

  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const filmstripPausedRef = useRef(false);
  const filmstripVisibleRef = useRef(true);
  const filmstripDragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const railRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const selectedStone = INFINITY_STONES[selectedStoneIdx] ?? INFINITY_STONES[0];

  const updateRailFades = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateRailFades();
    window.addEventListener('resize', updateRailFades);
    return () => window.removeEventListener('resize', updateRailFades);
  }, [updateRailFades]);

  const scrollCardIntoCenter = useCallback((index: number) => {
    const rail = railRef.current;
    const card = cardRefs.current[index];
    if (!rail || !card) return;
    const targetLeft = card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, []);

  const selectStoneByIndex = useCallback(
    (nextIndex: number) => {
      const clamped = (nextIndex + INFINITY_STONES.length) % INFINITY_STONES.length;
      setStoneDir(clamped >= selectedStoneIdx ? 1 : -1);
      setSelectedStoneIdx(clamped);
      scrollCardIntoCenter(clamped);
    },
    [selectedStoneIdx, scrollCardIntoCenter]
  );

  const handleRailMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: rail.scrollLeft,
      moved: false,
    };
    setIsDraggingRail(true);
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!dragStateRef.current.active || !railRef.current) return;
      const dx = e.clientX - dragStateRef.current.startX;
      if (Math.abs(dx) > 6) {
        dragStateRef.current.moved = true;
      }
      railRef.current.scrollLeft = dragStateRef.current.startScrollLeft - dx;
    };

    const onMouseUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDraggingRail(false);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const infiniteReelCopies = useMemo(() => [0, 1, 2], []);

  // Seamless infinite horizontal glide + wrap for the 23-film masthead contact sheet
  useEffect(() => {
    const el = filmstripRef.current;
    if (!el) return;

    const initCenter = () => {
      const setW = el.scrollWidth / 3;
      if (setW > 0 && el.scrollLeft < setW * 0.5) {
        el.scrollLeft = setW;
      }
    };

    initCenter();
    const rafInit = requestAnimationFrame(initCenter);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTs = performance.now();
    let floatPos = el.scrollLeft;

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        filmstripVisibleRef.current = entries[0]?.isIntersecting ?? false;
      },
      { rootMargin: '120px 0px' }
    );
    visibilityObserver.observe(el);

    const wrapIfNeeded = () => {
      const setW = el.scrollWidth / 3;
      if (setW <= 0) return;
      if (el.scrollLeft >= setW * 2) {
        el.scrollLeft -= setW;
        floatPos = el.scrollLeft;
      } else if (el.scrollLeft < setW * 0.5) {
        el.scrollLeft += setW;
        floatPos = el.scrollLeft;
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTs);
      lastTs = now;

      if (
        !reduceMotion &&
        filmstripVisibleRef.current &&
        !filmstripPausedRef.current &&
        !filmstripDragRef.current.active
      ) {
        if (Math.abs(floatPos - el.scrollLeft) > 2) {
          floatPos = el.scrollLeft;
        }
        floatPos += (dt / 1000) * 38; // Graceful 38px/s continuous cinema reel glide
        el.scrollLeft = floatPos;
        wrapIfNeeded();
      } else {
        floatPos = el.scrollLeft;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      wrapIfNeeded();
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      visibilityObserver.disconnect();
      cancelAnimationFrame(rafInit);
      cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleFilmstripMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = filmstripRef.current;
    if (!el) return;
    filmstripDragRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDraggingFilmstrip(true);
  };

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!filmstripDragRef.current.active || !filmstripRef.current) return;
      const dx = e.clientX - filmstripDragRef.current.startX;
      if (Math.abs(dx) > 6) {
        filmstripDragRef.current.moved = true;
      }
      filmstripRef.current.scrollLeft = filmstripDragRef.current.startScrollLeft - dx;
    };

    const onMouseUp = () => {
      if (!filmstripDragRef.current.active) return;
      filmstripDragRef.current.active = false;
      setIsDraggingFilmstrip(false);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const visibleProjects = useMemo(() => {
    if (activePhase === 'all') return INFINITY_SAGA_PROJECTS;
    return INFINITY_SAGA_PROJECTS.filter((p) => p.phase === activePhase);
  }, [activePhase]);

  return (
    <section
      id="infinity-saga"
      className="py-24 bg-[#F7F5F0] text-[#141413] border-b border-[#DED9CE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial / Criterion Monograph Masthead */}
        <div className="pb-12 border-b border-[#DFD9CE]">
          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8A6A2C] mb-3">
                <span>Book I</span>
                <span className="text-[#C8C0B1]">/</span>
                <span>The Sacred Timeline · 2008–2019</span>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.035em] text-[#121211] leading-[1.02]">
                The Infinity Saga
              </h2>
              <p className="mt-4 text-base sm:text-[17px] text-[#524E46] leading-[1.65] max-w-2xl">
                Before the Multiverse broke open, Marvel’s opening decade told one continuous,
                grounded story across 23 theatrical films: how six strangers became a family,
                discovered the <strong className="font-semibold text-[#121211]">Six Infinity Stones</strong>,
                lost half of all life to Thanos, and risked everything to bring everyone home.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-3 border-t lg:border-t-0 lg:border-l border-[#DFD9CE] pt-6 lg:pt-0 lg:pl-8 gap-6">
              <div>
                <div className="font-serif-editorial text-3xl sm:text-4xl font-medium text-[#121211] tabular-nums">
                  23
                </div>
                <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-[#706A5E]">
                  Theatrical Films
                </div>
              </div>
              <div>
                <div className="font-serif-editorial text-3xl sm:text-4xl font-medium text-[#121211] tabular-nums">
                  03
                </div>
                <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-[#706A5E]">
                  Linear Phases
                </div>
              </div>
              <div>
                <div className="font-serif-editorial text-3xl sm:text-4xl font-medium text-[#121211] tabular-nums">
                  06
                </div>
                <div className="mt-1 font-mono-tech text-[10px] uppercase tracking-widest text-[#706A5E]">
                  Infinity Stones
                </div>
              </div>
            </div>
          </div>

          {/* Complete 23-Film Seamless Infinite Horizontal Poster Strip */}
          <div
            className="relative mt-10 -mx-4 sm:-mx-6 lg:-mx-8"
            onMouseEnter={() => {
              filmstripPausedRef.current = true;
            }}
            onMouseLeave={() => {
              filmstripPausedRef.current = false;
            }}
          >
            {/* Soft Alabaster Edge Fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#F7F5F0] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#F7F5F0] to-transparent" />

            <div
              ref={filmstripRef}
              onMouseDown={handleFilmstripMouseDown}
              onTouchStart={() => {
                filmstripPausedRef.current = true;
              }}
              onTouchEnd={() => {
                window.setTimeout(() => {
                  filmstripPausedRef.current = false;
                }, 1400);
              }}
              aria-label="Complete 23-film Infinity Saga infinite poster reel"
              className={`flex overflow-x-auto no-scrollbar py-2 select-none ${
                isDraggingFilmstrip ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {infiniteReelCopies.map((copy) => {
                const isDuplicate = copy !== 1;
                return (
                  <div
                    key={copy}
                    aria-hidden={isDuplicate || undefined}
                    className="flex gap-3 pr-3 shrink-0"
                  >
                    {INFINITY_SAGA_PROJECTS.map((film, idx) => {
                      const num = idx + 1;
                      return (
                        <button
                          key={`${film.id}-${copy}`}
                          type="button"
                          tabIndex={isDuplicate ? -1 : 0}
                          onClick={() => {
                            if (filmstripDragRef.current.moved) {
                              filmstripDragRef.current.moved = false;
                              return;
                            }
                            onSelectProject(film);
                          }}
                          className="group relative w-[112px] sm:w-[132px] lg:w-[144px] shrink-0 aspect-[2/3] rounded-lg overflow-hidden bg-[#E7E2D7] ring-1 ring-inset ring-black/10 shadow-[0_6px_18px_rgba(20,20,19,0.08)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-[0_14px_28px_rgba(20,20,19,0.18)] active:scale-[0.98] cursor-pointer"
                          title={`#${String(num).padStart(2, '0')} ${film.title} (${film.year})`}
                        >
                          <img
                            src={film.poster}
                            alt={isDuplicate ? '' : `${film.title} official poster`}
                            loading="lazy"
                            draggable={false}
                            className="w-full h-full object-cover pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-left">
                            <div className="font-mono-tech text-[9px] text-amber-300/90 tabular-nums">
                              #{String(num).padStart(2, '0')} · {film.year}
                            </div>
                            <div className="text-[11px] font-medium text-white leading-tight line-clamp-2 mt-0.5">
                              {film.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Real Film Infinity Stones — Interactive Horizontal Specimen Gallery */}
        <div className="py-14 border-b border-[#DFD9CE]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#8A6A2C] mb-1.5">
                Artifacts of the Saga · Kinetic Film Specimens
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#121211]">
                The Six Infinity Stones
              </h3>
              <p className="mt-1.5 text-sm text-[#57524A] max-w-xl leading-relaxed">
                Drag, swipe, or step through the real MCU film specimens — select any stone to
                inspect it in 3D and trace its journey.
              </p>
            </div>

            {/* Precision Stepping Controls + Live Counter */}
            <div className="flex items-center gap-2 shrink-0 self-start md:self-end">
              <span className="font-mono-tech text-xs text-[#6B6559] tabular-nums mr-1">
                <strong className="text-[#121211] font-semibold">
                  {String(selectedStoneIdx + 1).padStart(2, '0')}
                </strong>{' '}
                / {String(INFINITY_STONES.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => selectStoneByIndex(selectedStoneIdx - 1)}
                aria-label="Previous Infinity Stone"
                className="w-9 h-9 rounded-full bg-white hover:bg-[#141413] text-[#141413] hover:text-[#F7F5F0] border border-[#D8D1C4] hover:border-[#141413] flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => selectStoneByIndex(selectedStoneIdx + 1)}
                aria-label="Next Infinity Stone"
                className="w-9 h-9 rounded-full bg-white hover:bg-[#141413] text-[#141413] hover:text-[#F7F5F0] border border-[#D8D1C4] hover:border-[#141413] flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Snap-Scroll Specimen Rail with Edge Fades & Mouse Drag */}
          <div className="relative -mx-4 sm:-mx-6 lg:-mx-8 mb-5">
            {/* Soft Left / Right Scroll Affordance Fades */}
            <div
              className={`pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 z-20 bg-gradient-to-r from-[#F7F5F0] to-transparent transition-opacity duration-200 ${
                canScrollLeft ? 'opacity-100' : 'opacity-0'
              }`}
            />
            <div
              className={`pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 z-20 bg-gradient-to-l from-[#F7F5F0] to-transparent transition-opacity duration-200 ${
                canScrollRight ? 'opacity-100' : 'opacity-0'
              }`}
            />

            <div
              ref={railRef}
              onScroll={updateRailFades}
              onMouseDown={handleRailMouseDown}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  selectStoneByIndex(selectedStoneIdx + 1);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  selectStoneByIndex(selectedStoneIdx - 1);
                }
              }}
              role="listbox"
              aria-label="The Six Infinity Stones"
              tabIndex={0}
              className={`flex gap-4 overflow-x-auto no-scrollbar px-4 sm:px-6 lg:px-8 pt-2 pb-4 select-none rounded-2xl ${
                isDraggingRail
                  ? 'cursor-grabbing snap-none'
                  : 'cursor-grab snap-x snap-mandatory scroll-smooth'
              }`}
            >
              {INFINITY_STONES.map((stone, idx) => {
                const active = idx === selectedStoneIdx;
                return (
                  <motion.button
                    key={stone.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      if (dragStateRef.current.moved) {
                        dragStateRef.current.moved = false;
                        return;
                      }
                      selectStoneByIndex(idx);
                    }}
                    whileHover={{ y: active ? -2 : -3 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className={`group relative w-[224px] sm:w-[254px] lg:w-[272px] shrink-0 snap-center rounded-2xl p-3 text-left border transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'bg-[#141413] text-[#F7F5F0] border-[#141413] shadow-[0_16px_38px_rgba(20,20,19,0.22)]'
                        : 'bg-white text-[#141413] border-[#DFD9CE] hover:border-[#B5AD9E] shadow-[0_4px_14px_rgba(20,20,19,0.04)]'
                    }`}
                  >
                    {/* Subtle gemstone top hairline on active specimen */}
                    {active && (
                      <motion.span
                        layoutId="active-stone-accent-bar"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute top-0 left-5 right-5 h-[2px] rounded-b-full"
                        style={{ backgroundColor: stone.hex }}
                      />
                    )}

                    {/* Dark recessed containment chamber with levitating real MCU film stone */}
                    <div className="relative aspect-[5/4] rounded-xl overflow-hidden bg-[#080809] mb-3 ring-1 ring-inset ring-white/10 flex items-center justify-center">
                      <motion.div
                        animate={{ opacity: active ? [0.28, 0.48, 0.28] : [0.1, 0.2, 0.1] }}
                        transition={{
                          duration: 3.6 + idx * 0.35,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className="absolute w-24 h-24 rounded-full blur-2xl pointer-events-none"
                        style={{ backgroundColor: stone.hex }}
                      />
                      <motion.img
                        src={stone.image}
                        alt={`${stone.name} as seen in the Marvel films`}
                        draggable={false}
                        animate={{
                          y: [-4, 4, -4],
                          rotate: idx % 2 === 0 ? [-2, 2, -2] : [2, -2, 2],
                          scale: active ? [1.0, 1.05, 1.0] : [0.96, 1.0, 0.96],
                        }}
                        transition={{
                          duration: 4.0 + idx * 0.45,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 0.3,
                        }}
                        className="relative z-10 max-h-[82%] max-w-[78%] object-contain pointer-events-none drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)]"
                      />
                      <span className="absolute top-2.5 left-2.5 z-20 px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm font-mono-tech text-[10px] text-zinc-300 tabular-nums border border-white/10">
                        0{idx + 1}
                      </span>
                    </div>

                    {/* Clean specimen caption */}
                    <div className="px-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: stone.hex,
                              boxShadow: active ? `0 0 10px ${stone.hex}99` : 'none',
                            }}
                          />
                          <span className="font-display text-sm font-semibold tracking-tight truncate">
                            {stone.name}
                          </span>
                        </div>
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between gap-2 text-[11px] ${
                          active ? 'text-zinc-400' : 'text-[#6D675C]'
                        }`}
                      >
                        <span className="truncate">{stone.color}</span>
                        <span className="font-mono-tech text-[10px] opacity-80 truncate max-w-[115px]">
                          {stone.vessel.split('/')[0].trim()}
                        </span>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Interactive 6-Stone Scrubber Pill Track */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {INFINITY_STONES.map((stone, idx) => {
              const active = idx === selectedStoneIdx;
              return (
                <button
                  key={stone.id}
                  type="button"
                  onClick={() => selectStoneByIndex(idx)}
                  aria-label={`Select ${stone.name}`}
                  className="group py-1.5 px-0.5 cursor-pointer"
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="block h-1.5 rounded-full transition-opacity"
                    style={{
                      width: active ? 32 : 10,
                      backgroundColor: active ? stone.hex : '#CFC8BA',
                      opacity: active ? 1 : 0.75,
                    }}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Specimen Inspection Sheet with Directional Transition & Interactive 3D Chamber */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selectedStone.id}
              initial={{ opacity: 0, x: stoneDir * 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: stoneDir * -16 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="rounded-2xl bg-white border border-[#DFD9CE] p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-4">
                <InteractiveStoneStage stone={selectedStone} />
                <div className="mt-3 flex items-center justify-between text-xs text-[#6B6559]">
                  <span className="font-mono-tech uppercase tracking-wider text-[10px]">
                    MCU Film Appearance
                  </span>
                  <span className="font-medium text-[#141413]">{selectedStone.color}</span>
                </div>
                <p className="mt-1.5 text-xs text-[#59534A] leading-relaxed">
                  {selectedStone.filmCut}
                </p>
              </div>

              <div className="lg:col-span-8 grid sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#8A6A2C]">
                      Vessel: {selectedStone.vessel}
                    </div>
                    <h4 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#121211] mt-1">
                      {selectedStone.name}
                    </h4>
                  </div>
                  <p className="text-sm text-[#3B3832] leading-relaxed">{selectedStone.power}</p>
                  <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#E5E0D6]">
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#7A7367] mb-1">
                      Plain-English Analogy
                    </div>
                    <p className="font-serif-editorial text-lg italic text-[#1E1C19] leading-snug">
                      “{selectedStone.beginnerAnalogy}”
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#7A7367] mb-2.5">
                      Film-by-Film Trail
                    </div>
                    <ol className="space-y-2 border-l border-[#E2DCD0] pl-3.5">
                      {selectedStone.journey.map((step, i) => (
                        <li key={i} className="text-xs text-[#3B3832] leading-relaxed">
                          <span className="font-mono-tech text-[10px] text-[#8A6A2C] mr-1.5">
                            0{i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#ECE7DD] text-xs text-[#57524A] leading-relaxed">
                    <strong className="text-[#141413]">Final Fate:</strong>{' '}
                    {selectedStone.finalFate}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Phase I / II / III Selector & Official Poster Grid */}
        <div className="pt-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#121211]">
                Complete 23-Film Index
              </h3>
              <p className="text-sm text-[#57524A] mt-1">
                Select any theatrical poster to read its full beginner summary, Easter eggs, and
                post-credits scene.
              </p>
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-[#EAE5DA] border border-[#DDD6C8] w-fit">
              {([1, 2, 3, 'all'] as const).map((tab) => {
                const active = activePhase === tab;
                return (
                  <button
                    key={String(tab)}
                    onClick={() => setActivePhase(tab)}
                    className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      active ? 'text-[#F7F5F0]' : 'text-[#544F47] hover:text-[#141413]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="infinity-phase-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#141413]"
                      />
                    )}
                    <span className="relative z-10">
                      {tab === 'all'
                        ? `All ${INFINITY_SAGA_PROJECTS.length} Films`
                        : `${PHASE_META[tab].numeral} (${INFINITY_SAGA_PROJECTS.filter((p) => p.phase === tab).length})`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activePhase !== 'all' && (
            <div className="mb-8 p-5 rounded-xl bg-white border border-[#DFD9CE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8A6A2C]">
                  {PHASE_META[activePhase].numeral} · {PHASE_META[activePhase].years}
                </div>
                <h4 className="font-serif-editorial text-2xl font-medium text-[#121211] mt-0.5">
                  {PHASE_META[activePhase].title}
                </h4>
                <p className="text-sm text-[#524E46] mt-1 max-w-3xl leading-relaxed">
                  {PHASE_META[activePhase].arc}
                </p>
              </div>
            </div>
          )}

          {/* Crisp Official Poster Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-8">
            {visibleProjects.map((film) => {
              const catalogNumber = INFINITY_SAGA_PROJECTS.findIndex((p) => p.id === film.id) + 1;
              const isWatched = watchedIds.includes(film.id);
              return (
                <article
                  key={film.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProject(film)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(film);
                    }
                  }}
                  aria-label={`Open briefing for ${film.title} (${film.year})`}
                  className="group cursor-pointer flex flex-col rounded-xl"
                >
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-[#E6E0D4] ring-1 ring-inset ring-black/10 shadow-[0_8px_24px_rgba(20,20,19,0.08)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:shadow-[0_16px_36px_rgba(20,20,19,0.16)]">
                    <PosterImage
                      src={film.poster}
                      projectId={film.id}
                      alt={`${film.title} (${film.year}) official poster`}
                      className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded bg-[#141413]/85 backdrop-blur-sm text-[#F7F5F0] font-mono-tech text-[10px] font-medium tabular-nums">
                      #{String(catalogNumber).padStart(2, '0')}
                    </span>
                    {film.inDoomsdayWatchlist && (
                      <span
                        className={`absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono-tech text-[10px] font-semibold backdrop-blur-sm ${
                          isWatched
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#141413]/85 text-emerald-300 border border-emerald-400/50'
                        }`}
                      >
                        {isWatched && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        {isWatched ? 'Watched' : 'Watchlist'}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-[#7A7367]">
                        <span>
                          P{film.phase} · {film.year}
                        </span>
                        <span>{film.runtime}</span>
                      </div>
                      <h4 className="mt-1 font-display text-base font-semibold tracking-[-0.015em] text-[#141413] group-hover:text-[#8A6A2C] transition-colors leading-snug">
                        {film.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#59544B] leading-relaxed line-clamp-2">
                        {film.tagline}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-[#E6E0D5] flex items-center justify-between text-[11px] font-medium text-[#6C655A]">
                      <span>{film.easterEggs.length} Easter Eggs</span>
                      <span className="inline-flex items-center gap-0.5 text-[#141413] group-hover:text-[#8A6A2C] transition-colors">
                        Briefing <ArrowUpRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
