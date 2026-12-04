import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight, Sparkles, Globe, Film } from 'lucide-react';
import { ALL_PROJECTS } from '../data';
import { CharacterProfile, ProjectEntry } from '../types';

interface CharacterDossierModalProps {
  character: CharacterProfile | null;
  onClose: () => void;
  onSelectProject: (project: ProjectEntry) => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

function findMatchingProject(label: string): ProjectEntry | undefined {
  const norm = label.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  if (!norm) return undefined;
  return (
    ALL_PROJECTS.find((p) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === norm) ||
    ALL_PROJECTS.find((p) => {
      const t = p.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      return t.includes(norm) || norm.includes(t);
    })
  );
}

export const CharacterDossierModal: React.FC<CharacterDossierModalProps> = ({
  character,
  onClose,
  onSelectProject,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (character) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [character, onClose]);

  return (
    <AnimatePresence>
      {character && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6 overflow-y-auto"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="character-dossier-title"
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#111114] text-zinc-100 border border-white/[0.12] shadow-[0_32px_80px_rgba(0,0,0,0.65)]"
          >
            {/* Top Bar */}
            <div className="sticky top-0 z-10 px-6 py-3.5 border-b border-white/[0.08] bg-[#111114]/95 backdrop-blur-md flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-zinc-400 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: character.accent }}
                />
                <span className="truncate">{character.faction}</span>
                {character.castStatus && (
                  <>
                    <span>·</span>
                    <span
                      className={
                        character.castStatus === 'Rumored' ? 'text-amber-300' : 'text-emerald-400'
                      }
                    >
                      {character.castStatus}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close character dossier"
                className="p-1.5 rounded-md hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7 space-y-6">
              {/* Portrait + Header */}
              <div className="grid sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-5">
                  <div className="aspect-[3/4] w-44 sm:w-full mx-auto sm:mx-0 rounded-xl overflow-hidden bg-zinc-950 ring-1 ring-inset ring-white/15">
                    <img
                      src={character.portrait}
                      alt={`${character.name} (${character.actor})`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-4">
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-wider text-emerald-400">
                      {character.alias}
                    </div>
                    <h3
                      id="character-dossier-title"
                      className="font-display text-2xl sm:text-3xl font-bold text-white tracking-[-0.03em] leading-tight mt-0.5"
                    >
                      {character.name}
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">Portrayed by {character.actor}</p>
                  </div>

                  <div className="space-y-2 text-xs text-zinc-300 pt-2 border-t border-white/[0.08]">
                    <div className="flex items-start gap-2">
                      <Globe className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
                      <span>
                        <span className="text-zinc-500">Origin:</span> {character.originUniverse}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Film className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
                      <span>
                        <span className="text-zinc-500">Debut:</span> {character.debut}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                    <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      Powers &amp; Abilities
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">{character.powers}</p>
                  </div>
                </div>
              </div>

              {/* Plain-English Bio */}
              <div className="rounded-xl p-4 sm:p-5 bg-white/[0.02] border border-white/[0.08]">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2">
                  Beginner Background
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">{character.plainEnglishBio}</p>
              </div>

              {/* Status Before Doomsday + Role */}
              <div className="rounded-xl p-4 sm:p-5 bg-emerald-500/[0.07] border border-emerald-500/25 space-y-2.5">
                <div className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-emerald-400">
                  Entering Avengers: Doomsday
                </div>
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  {character.statusBeforeDoomsday}
                </p>
                <p className="text-xs sm:text-sm text-emerald-100 font-medium leading-relaxed">
                  {character.doomsdayRole}
                </p>
              </div>

              {/* Interactive Essential Appearances */}
              <div>
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-zinc-500 mb-2.5">
                  Essential Appearances (Click to Open Briefing)
                </div>
                <div className="flex flex-wrap gap-2">
                  {character.essentialAppearances.map((app) => {
                    const matched = findMatchingProject(app);
                    if (matched) {
                      return (
                        <button
                          key={app}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProject(matched);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-emerald-500/15 border border-white/[0.1] hover:border-emerald-400/40 text-xs font-medium text-zinc-200 hover:text-emerald-200 transition-colors cursor-pointer"
                        >
                          <span>{app}</span>
                          <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                        </button>
                      );
                    }
                    return (
                      <span
                        key={app}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.07] text-xs text-zinc-400"
                      >
                        {app}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
