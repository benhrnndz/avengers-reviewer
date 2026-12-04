import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { CHARACTERS } from '../data';
import { CharacterProfile } from '../types';

type FactionFilter = 'All' | CharacterProfile['faction'];

const FACTIONS: FactionFilter[] = [
  'All',
  'Doom & Latveria',
  'Avengers & New Avengers',
  'Fantastic Four',
  'X-Men & Mutants',
  'Young Avengers / Champions',
  'Cosmic & Multiverse',
  'Wakanda & Global Powers',
];

const INITIAL_ALL_COUNT = 12;

interface CharacterAtlasProps {
  onSelectCharacter: (character: CharacterProfile) => void;
}

export const CharacterAtlas: React.FC<CharacterAtlasProps> = ({ onSelectCharacter }) => {
  const [faction, setFaction] = useState<FactionFilter>('All');
  const [search, setSearch] = useState('');
  const [expandedAll, setExpandedAll] = useState(false);

  const factionCounts = useMemo(() => {
    const counts: Record<string, number> = { All: CHARACTERS.length };
    CHARACTERS.forEach((c) => {
      counts[c.faction] = (counts[c.faction] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredChars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (faction !== 'All' && c.faction !== faction) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.alias.toLowerCase().includes(q) ||
        c.actor.toLowerCase().includes(q) ||
        c.faction.toLowerCase().includes(q) ||
        c.originUniverse.toLowerCase().includes(q)
      );
    });
  }, [faction, search]);

  const isCollapsedAll = faction === 'All' && !search.trim() && !expandedAll;
  const visibleChars = isCollapsedAll
    ? filteredChars.slice(0, INITIAL_ALL_COUNT)
    : filteredChars;

  const statusBadge = (status?: CharacterProfile['castStatus']) => {
    if (status === 'Rumored')
      return 'bg-amber-500/20 text-amber-200 border-amber-400/35';
    return 'bg-black/75 text-zinc-200 border-white/15';
  };

  return (
    <section
      id="characters"
      className="py-24 bg-[#09090B] text-zinc-100 border-b border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-zinc-500 mb-2">
              Complete Cast &amp; Factions Atlas · {CHARACTERS.length} Players
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-[-0.03em]">
              Who’s Who in Avengers: Doomsday
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-zinc-400 max-w-2xl leading-relaxed">
              The complete confirmed ensemble across the Avengers, New Avengers, Fantastic Four,
              Fox X-Men, Wakanda, and Talokan — plus the{' '}
              <span className="text-emerald-400 font-medium">Young Avengers / Champions</span>.
              Select any portrait to open their full dossier and linked films.
            </p>
          </div>

          {/* Inline Quick Character Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by character or actor..."
                aria-label="Filter characters by name, alias, or actor"
                className="w-full h-9 pl-8.5 pr-8 rounded-lg bg-white/[0.04] border border-white/[0.09] focus:border-emerald-500/60 text-xs text-white placeholder:text-zinc-500 transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear character filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="font-mono-tech text-xs text-zinc-500 tabular-nums">
              Showing <span className="text-zinc-200 font-semibold">{visibleChars.length}</span> of{' '}
              {filteredChars.length}
            </div>
          </div>
        </div>

        {/* Horizontally Scrollable Faction Tabs */}
        <div className="overflow-x-auto no-scrollbar max-w-full pb-1 mb-8">
          <div className="inline-flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/[0.07] whitespace-nowrap">
            {FACTIONS.map((f) => {
              const active = faction === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFaction(f)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer shrink-0 ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="character-faction-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white/[0.11] border border-white/[0.12]"
                    />
                  )}
                  <span className="relative z-10">
                    {f}{' '}
                    <span className="font-mono-tech text-[10px] opacity-60 tabular-nums">
                      ({factionCounts[f] ?? 0})
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Properly Framed 3:4 Portrait Character Grid */}
        {visibleChars.length === 0 ? (
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-10 text-center space-y-3">
            <p className="text-sm text-zinc-400">
              No characters match “{search}” in {faction}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFaction('All');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] text-xs font-medium text-white cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {visibleChars.map((char) => (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => onSelectCharacter(char)}
                  className="group text-left rounded-xl bg-[#101014] border border-white/[0.08] hover:border-white/[0.22] overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 cursor-pointer"
                >
                  <div className="w-full">
                    {/* Native 3:4 Portrait Header matching vertical artwork */}
                    <div className="relative aspect-[3/4] bg-zinc-950 overflow-hidden border-b border-white/[0.07]">
                      <img
                        src={char.portrait}
                        alt={`${char.name} (${char.actor})`}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#101014] via-[#101014]/70 to-transparent" />
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-black/75 backdrop-blur-sm font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-200 border border-white/10 truncate">
                          {char.faction.split('/')[0].trim()}
                        </span>
                        {char.castStatus === 'Rumored' && (
                          <span
                            className={`px-1.5 py-0.5 rounded backdrop-blur-sm font-mono-tech text-[9px] uppercase tracking-wider border shrink-0 ${statusBadge(
                              char.castStatus
                            )}`}
                          >
                            {char.castStatus}
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-2.5 left-3 right-3">
                        <h3 className="font-display text-base sm:text-lg font-bold text-white tracking-[-0.02em] leading-tight">
                          {char.name}
                        </h3>
                        <div className="text-[11px] text-zinc-300 mt-0.5 truncate">
                          <span className="text-emerald-300 font-medium">{char.alias}</span> ·{' '}
                          {char.actor}
                        </div>
                      </div>
                    </div>

                    {/* Scannable Preview Bio */}
                    <div className="p-3.5">
                      <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-zinc-500 truncate mb-1.5">
                        {char.originUniverse}
                      </div>
                      <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
                        {char.doomsdayRole}
                      </p>
                    </div>
                  </div>

                  <div className="w-full px-3.5 pb-3 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] font-mono-tech text-zinc-500">
                    <span>{char.essentialAppearances.length} key titles</span>
                    <span className="inline-flex items-center gap-0.5 text-zinc-300 group-hover:text-emerald-300 transition-colors">
                      DOSSIER <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {faction === 'All' && !search.trim() && filteredChars.length > INITIAL_ALL_COUNT && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setExpandedAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] text-xs font-medium text-zinc-100 transition-all active:scale-[0.98] cursor-pointer"
                >
                  {expandedAll ? (
                    <>
                      Show Fewer Characters <ChevronUp className="w-4 h-4 text-zinc-400" />
                    </>
                  ) : (
                    <>
                      Show All {filteredChars.length} Characters{' '}
                      <ChevronDown className="w-4 h-4 text-emerald-400" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
