import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, ChevronLeft, ChevronRight, Search, Ticket, X } from 'lucide-react';
import {
  formatINR,
  TEAMS,
  TOURNAMENTS,
  VENUES,
  type CricketMatch,
  type TournamentId,
} from '../data/tixoraData';
import { TeamCrest } from './TeamCrest';

interface MatchCarouselProps {
  matches: CricketMatch[];
  activeTournament: TournamentId;
  onChangeTournament: (id: TournamentId) => void;
  selectedMatch: CricketMatch;
  onSelectMatch: (match: CricketMatch) => void;
  onGetTickets: () => void;
  onQuickNotify: (match: CricketMatch) => void;
  savedAlertMatchIds: Set<string>;
}

export const MatchCarousel: React.FC<MatchCarouselProps> = ({
  matches,
  activeTournament,
  onChangeTournament,
  selectedMatch,
  onSelectMatch,
  onGetTickets,
  onQuickNotify,
  savedAlertMatchIds,
}) => {
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const tournamentMatches = useMemo(
    () => matches.filter((m) => m.tournament === activeTournament),
    [matches, activeTournament]
  );

  const cities = useMemo(() => {
    const uniq = Array.from(new Set(tournamentMatches.map((m) => VENUES[m.venueId].city)));
    return uniq.slice(0, 4);
  }, [tournamentMatches]);

  const filteredMatches = useMemo(() => {
    return tournamentMatches.filter((m) => {
      if (cityFilter !== 'all' && VENUES[m.venueId].city !== cityFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const venue = VENUES[m.venueId];
        const home = TEAMS[m.homeTeam];
        const away = TEAMS[m.awayTeam];
        const hay = `${m.stageLabel} ${home.name} ${home.shortName} ${away.name} ${away.shortName} ${venue.name} ${venue.city} ${m.formatLabel}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [tournamentMatches, cityFilter, query]);

  const scrollBy = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 310, behavior: 'smooth' });
  };

  const handleCardPick = (match: CricketMatch) => {
    onSelectMatch(match);
    setCollapsed(true);
  };

  const switchTournament = (id: TournamentId) => {
    onChangeTournament(id);
    setCityFilter('all');
    setQuery('');
    const first = matches.find((m) => m.tournament === id);
    if (first) onSelectMatch(first);
    scrollerRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const homeTeam = TEAMS[selectedMatch.homeTeam];
  const awayTeam = TEAMS[selectedMatch.awayTeam];
  const venue = VENUES[selectedMatch.venueId];
  const isComingSoon = selectedMatch.ticketStatus === 'coming_soon';
  const hasAlert = savedAlertMatchIds.has(selectedMatch.id);

  if (collapsed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed bottom-0 inset-x-0 z-20 flex flex-col items-center px-3 sm:px-4 safe-bottom pointer-events-none"
      >
        <div className="pointer-events-auto glass-pill rounded-full p-1.5 pl-2.5 sm:pl-3 flex items-center gap-2 sm:gap-3 max-w-full shadow-2xl">
          <button
            onClick={() => setCollapsed(false)}
            className="flex items-center gap-2 text-left min-w-0 hover:opacity-90 transition cursor-pointer"
            title="Change match"
          >
            <div className="flex items-center -space-x-1.5 shrink-0">
              <TeamCrest teamId={selectedMatch.homeTeam} size={30} />
              <TeamCrest teamId={selectedMatch.awayTeam} size={30} />
            </div>
            <div className="min-w-0 pr-1">
              <div className="text-xs sm:text-sm font-semibold text-white truncate">
                {selectedMatch.homeLabel ?? homeTeam.shortName}{' '}
                <span className="text-white/45 font-normal">vs</span>{' '}
                {selectedMatch.awayLabel ?? awayTeam.shortName}
              </div>
              <div className="text-[10px] sm:text-[11px] text-white/55 truncate">
                {selectedMatch.dayShort} · {venue.city} ·{' '}
                <span className={isComingSoon ? 'text-amber-300' : 'text-emerald-300'}>
                  {isComingSoon ? 'Not released' : 'Live'}
                </span>
              </div>
            </div>
          </button>

          {isComingSoon && (
            <button
              onClick={() => onQuickNotify(selectedMatch)}
              className={`shrink-0 h-10 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer border ${
                hasAlert
                  ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                  : 'bg-amber-500/20 border-amber-400/45 text-amber-200 hover:bg-amber-500/30'
              }`}
              title="Notify when tickets release"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hasAlert ? 'Alert set' : 'Notify'}</span>
            </button>
          )}

          <button
            onClick={onGetTickets}
            className="btn-electric shrink-0 h-10 sm:h-11 px-4 sm:px-5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-white cursor-pointer"
          >
            <Ticket className="w-4 h-4" />
            <span>{isComingSoon ? 'Explore 3D' : 'Get tickets'}</span>
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-0 inset-x-0 z-20 flex flex-col gap-2.5 safe-bottom pointer-events-none"
    >
      {/* Top control bar: Tournament tabs + City filter + Search */}
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 pointer-events-auto max-w-full overflow-x-auto no-scrollbar">
          {/* Tournament Segmented Tabs */}
          <div className="flex items-center gap-1 p-0.5 rounded-full glass-panel shrink-0">
            {TOURNAMENTS.map((t) => {
              const active = t.id === activeTournament;
              return (
                <button
                  key={t.id}
                  onClick={() => switchTournament(t.id)}
                  className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-blue-600/90 text-white shadow-[0_0_16px_rgba(37,99,235,0.5)]'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span>{t.shortLabel}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      t.liveCount > 0 ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* City quick chips on desktop */}
          <div className="hidden lg:flex items-center gap-1 p-0.5 rounded-full glass-panel shrink-0">
            <button
              onClick={() => setCityFilter('all')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                cityFilter === 'all' ? 'bg-white/18 text-white' : 'text-white/55 hover:text-white'
              }`}
            >
              All ({tournamentMatches.length})
            </button>
            {cities.map((c) => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                  cityFilter === c ? 'bg-white/18 text-white' : 'text-white/55 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Search + Desktop arrows */}
        <div className="flex items-center gap-1.5 pointer-events-auto ml-auto">
          {searchOpen ? (
            <div className="glass-panel rounded-full px-3 h-8 flex items-center gap-1.5 w-[165px] sm:w-[210px]">
              <Search className="w-3.5 h-3.5 text-white/50 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or team..."
                autoFocus
                className="bg-transparent text-xs text-white placeholder:text-white/40 outline-none w-full"
              />
              <button
                onClick={() => {
                  setQuery('');
                  setSearchOpen(false);
                }}
                className="text-white/55 hover:text-white cursor-pointer"
                aria-label="Close search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setSearchOpen(true)}
              className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-white/75 hover:text-white hover:bg-white/12 transition cursor-pointer"
              aria-label="Search matches"
              title="Search team or city"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => scrollBy(-1)}
              className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-white/75 hover:text-white hover:bg-white/12 transition cursor-pointer"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              className="w-8 h-8 rounded-full glass-panel flex items-center justify-center text-white/75 hover:text-white hover:bg-white/12 transition cursor-pointer"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* IPL / Tournament Release Notice Banner (subtle) */}
      {activeTournament === 'ipl' && (
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-6 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 backdrop-blur-md text-[10.5px] text-amber-200">
            <Bell className="w-3 h-3 shrink-0" />
            <span>
              IPL 2027 window: Mar 27 – May 30 (74 matches). Tickets not yet released — explore 3D stadiums &amp; tap Notify Me!
            </span>
          </div>
        </div>
      )}

      {/* Horizontal Match Cards */}
      <div
        ref={scrollerRef}
        className="w-full overflow-x-auto no-scrollbar pointer-events-auto snap-x snap-mandatory px-3 sm:px-6 pb-1"
      >
        <div className="flex items-stretch gap-3 w-max">
          {filteredMatches.length === 0 ? (
            <div className="glass-panel rounded-2xl px-6 py-8 text-sm text-white/60">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredMatches.map((m) => {
              const isSelected = m.id === selectedMatch.id;
              const home = TEAMS[m.homeTeam];
              const away = TEAMS[m.awayTeam];
              const mVenue = VENUES[m.venueId];
              const coming = m.ticketStatus === 'coming_soon';
              const alerted = savedAlertMatchIds.has(m.id);

              return (
                <div
                  key={m.id}
                  onClick={() => handleCardPick(m)}
                  className={`snap-start w-[256px] sm:w-[276px] rounded-[20px] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'glass-card-active scale-[1.01]'
                      : 'glass-panel hover:bg-white/[0.08] hover:border-white/20'
                  }`}
                >
                  {/* Top: Crests + Status/Date */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center -space-x-2">
                      <TeamCrest teamId={m.homeTeam} size={32} />
                      <TeamCrest teamId={m.awayTeam} size={32} />
                    </div>
                    <div className="text-right">
                      <div className="text-[10.5px] font-semibold text-white/85">
                        {m.displayDate}
                      </div>
                      <div className="text-[10px] text-white/50">{m.timeIST}</div>
                    </div>
                  </div>

                  {/* Matchup Title + Format Badge */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/80">
                        {m.formatLabel}
                      </span>
                      {coming ? (
                        <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                          {alerted ? 'Alert Set' : 'Soon'}
                        </span>
                      ) : (
                        <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-emerald-400/18 text-emerald-300 border border-emerald-400/30">
                          Live
                        </span>
                      )}
                      <span className="text-[10px] text-white/45 truncate">{m.stageLabel}</span>
                    </div>
                    <div className="font-display font-semibold text-[15px] text-white leading-tight truncate">
                      {m.homeLabel ?? home.shortName}{' '}
                      <span className="text-white/40 font-normal">·</span>{' '}
                      {m.awayLabel ?? away.shortName}
                    </div>
                    <div className="text-[11px] text-white/50 mt-0.5 truncate">
                      {mVenue.shortName}
                    </div>
                  </div>

                  {/* Bottom: Price / Partner & CTA */}
                  <div className="flex items-center justify-between pt-1">
                    {coming ? (
                      <div className="text-[11px] text-amber-200/85 font-medium">
                        Est. {formatINR(m.minPrice)}–{formatINR(m.maxPrice)}
                      </div>
                    ) : (
                      <div className="text-xs text-white/55">
                        <span className="text-white font-semibold text-[13px]">
                          {formatINR(m.minPrice)}–{formatINR(m.maxPrice)}
                        </span>
                      </div>
                    )}

                    {coming ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectMatch(m);
                          onQuickNotify(m);
                        }}
                        className={`h-8 px-2.5 rounded-full inline-flex items-center gap-1 text-[10.5px] font-semibold transition cursor-pointer ${
                          alerted
                            ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                            : 'bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/35'
                        }`}
                        title="Notify me when tickets release"
                      >
                        <Bell className="w-3 h-3" />
                        <span>{alerted ? 'Notified' : 'Notify'}</span>
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectMatch(m);
                          onGetTickets();
                        }}
                        className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition cursor-pointer ${
                          isSelected
                            ? 'btn-electric text-white'
                            : 'bg-white/10 text-white/75 hover:bg-blue-500 hover:text-white'
                        }`}
                        title="Select seats in 3D"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
};
