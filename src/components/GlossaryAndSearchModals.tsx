import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Search, X } from 'lucide-react';
import { ALL_PROJECTS, BEGINNER_GLOSSARY, CHARACTERS } from '../data';
import { CharacterProfile, GlossaryItem, ProjectEntry } from '../types';
import { PosterImage } from './PosterImage';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface GlossaryModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlossaryModal: React.FC<GlossaryModalProps> = ({ open, onClose }) => {
  const [cat, setCat] = useState<'All' | GlossaryItem['category']>('All');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const items = useMemo(() => {
    if (cat === 'All') return BEGINNER_GLOSSARY;
    return BEGINNER_GLOSSARY.filter((g) => g.category === cat);
  }, [cat]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="glossary-modal-title"
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 12 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-[#111114] border border-white/[0.12] text-zinc-100 shadow-2xl"
          >
            <div className="sticky top-0 z-10 bg-[#111114]/95 backdrop-blur-md px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <div>
                <h3 id="glossary-modal-title" className="font-display font-semibold text-base text-white">
                  Beginner MCU Glossary
                </h3>
                <p className="text-xs text-zinc-400">
                  Every Marvel term explained in plain English.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white cursor-pointer"
                aria-label="Close Glossary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap gap-1.5 mb-5">
                {(['All', 'Universe', 'Events', 'Multiverse', 'Artifacts', 'Factions'] as const).map(
                  (c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCat(c)}
                      className={`px-3 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        cat === c
                          ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                          : 'bg-white/[0.03] text-zinc-400 border-white/[0.08] hover:text-zinc-200'
                      }`}
                    >
                      {c}
                    </button>
                  )
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {items.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-xl bg-white/[0.02] border border-white/[0.07] p-4"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="font-display font-semibold text-sm text-white">{item.term}</h4>
                      <span className="font-mono-tech text-[10px] uppercase text-zinc-500">
                        {item.category}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{item.shortDef}</p>
                    <p className="mt-2 text-[11px] text-zinc-500">{item.example}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectEntry) => void;
  onSelectCharacter: (character: CharacterProfile) => void;
  onOpenGlossary: () => void;
}

type SearchResultItem =
  | { kind: 'project'; item: ProjectEntry }
  | { kind: 'character'; item: CharacterProfile }
  | { kind: 'glossary'; item: GlossaryItem };

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  open,
  onClose,
  onSelectProject,
  onSelectCharacter,
  onOpenGlossary,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        projects: ALL_PROJECTS.filter((p) => p.inDoomsdayWatchlist).slice(0, 5),
        characters: CHARACTERS.slice(0, 4),
        glossary: [] as GlossaryItem[],
      };
    }

    return {
      projects: ALL_PROJECTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.beginnerSummary.toLowerCase().includes(q) ||
          p.keyCharacters.some((c) => c.toLowerCase().includes(q)) ||
          p.easterEggs.some(
            (e) => e.title.toLowerCase().includes(q) || e.detail.toLowerCase().includes(q)
          )
      ).slice(0, 7),
      characters: CHARACTERS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.alias.toLowerCase().includes(q) ||
          c.actor.toLowerCase().includes(q) ||
          c.faction.toLowerCase().includes(q)
      ).slice(0, 6),
      glossary: BEGINNER_GLOSSARY.filter(
        (g) =>
          g.term.toLowerCase().includes(q) ||
          g.shortDef.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q)
      ).slice(0, 4),
    };
  }, [query]);

  const flatItems = useMemo<SearchResultItem[]>(
    () => [
      ...results.projects.map((item) => ({ kind: 'project' as const, item })),
      ...results.characters.map((item) => ({ kind: 'character' as const, item })),
      ...results.glossary.map((item) => ({ kind: 'glossary' as const, item })),
    ],
    [results]
  );

  // Reset search state on open/close and lock background scroll
  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const triggerItem = (entry: SearchResultItem) => {
    onClose();
    if (entry.kind === 'project') {
      onSelectProject(entry.item);
    } else if (entry.kind === 'character') {
      onSelectCharacter(entry.item);
    } else {
      onOpenGlossary();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (flatItems.length > 0 ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          flatItems.length > 0 ? (prev - 1 + flatItems.length) % flatItems.length : 0
        );
      } else if (e.key === 'Enter' && flatItems[activeIndex]) {
        e.preventDefault();
        triggerItem(flatItems[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, flatItems, activeIndex]);

  const projOffset = 0;
  const charOffset = results.projects.length;
  const glossOffset = charOffset + results.characters.length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-20"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search MCU Codex"
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.985 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-[#111114] border border-white/[0.12] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
              <Search className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search films, series, Doctor Doom, X-Men, Incursions, Easter eggs..."
                aria-label="Search MCU Codex"
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search query"
                  className="px-1.5 py-0.5 rounded text-[11px] text-zinc-400 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {results.projects.length > 0 && (
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-500 px-2.5 mb-1.5">
                    {query ? 'Films & Series' : 'Countdown to Doomsday Highlights'}
                  </div>
                  <div className="space-y-0.5">
                    {results.projects.map((p, idx) => {
                      const flatIdx = projOffset + idx;
                      const selected = flatIdx === activeIndex;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => triggerItem({ kind: 'project', item: p })}
                          className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-3 transition-colors cursor-pointer ${
                            selected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="w-8 h-12 rounded overflow-hidden bg-zinc-900 shrink-0 ring-1 ring-white/10">
                            <PosterImage src={p.poster} projectId={p.id} alt={p.title} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white truncate">
                              {p.title}{' '}
                              <span className="text-xs font-normal text-zinc-500">({p.year})</span>
                            </div>
                            <div className="text-xs text-zinc-400 truncate">{p.tagline}</div>
                          </div>
                          <span className="font-mono-tech text-[10px] uppercase text-zinc-500 shrink-0">
                            {p.saga === 'fox' ? 'legacy' : p.saga}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.characters.length > 0 && (
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-500 px-2.5 mb-1.5">
                    Characters (Opens Dossier)
                  </div>
                  <div className="space-y-0.5">
                    {results.characters.map((c, idx) => {
                      const flatIdx = charOffset + idx;
                      const selected = flatIdx === activeIndex;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => triggerItem({ kind: 'character', item: c })}
                          className={`w-full text-left flex items-center gap-3 px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                            selected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'
                          }`}
                        >
                          <img
                            src={c.portrait}
                            alt={c.name}
                            className="w-8 h-10 rounded object-cover object-top bg-zinc-900 shrink-0 ring-1 ring-white/10"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white truncate">
                              {c.name}{' '}
                              <span className="text-xs font-normal text-emerald-300/90">
                                ({c.alias})
                              </span>
                            </div>
                            <div className="text-xs text-zinc-500 truncate">
                              {c.actor} · {c.faction}
                            </div>
                          </div>
                          <span className="font-mono-tech text-[10px] uppercase text-zinc-500 shrink-0">
                            Dossier
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.glossary.length > 0 && (
                <div>
                  <div className="font-mono-tech text-[10px] uppercase tracking-widest text-zinc-500 px-2.5 mb-1.5">
                    Glossary Terms
                  </div>
                  <div className="space-y-0.5">
                    {results.glossary.map((g, idx) => {
                      const flatIdx = glossOffset + idx;
                      const selected = flatIdx === activeIndex;
                      return (
                        <button
                          key={g.term}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIdx)}
                          onClick={() => triggerItem({ kind: 'glossary', item: g })}
                          className={`w-full text-left flex items-center gap-3 px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                            selected ? 'bg-white/[0.09]' : 'hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0">
                            <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white truncate">{g.term}</div>
                            <div className="text-xs text-zinc-400 truncate">{g.shortDef}</div>
                          </div>
                          <span className="font-mono-tech text-[10px] uppercase text-zinc-500 shrink-0">
                            {g.category}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {flatItems.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-zinc-400 mb-3">
                    No direct matches for “{query}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenGlossary();
                    }}
                    className="px-3.5 py-1.5 rounded-md bg-white/[0.08] text-zinc-200 text-xs font-medium cursor-pointer"
                  >
                    Open Beginner Glossary
                  </button>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center justify-between px-4 py-2.5 border-t border-white/[0.07] bg-black/25 font-mono-tech text-[10px] text-zinc-500">
              <span>↑↓ Navigate · ↵ Open · Esc Close</span>
              <span>Shortcut: / or ⌘K</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
