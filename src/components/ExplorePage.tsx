import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  Building2,
  ExternalLink,
  Eye,
  Laugh,
  MapPin,
  Mic2,
  Music,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import {
  ALL_MATCHES,
  formatINR,
  TEAMS,
  VENUES,
  type CricketMatch,
  type TournamentId,
} from '../data/tixoraData';
import {
  LIVE_EVENTS,
  type EventCategory,
  type LiveEvent,
  type VenueSetting,
} from '../data/liveEventsData';
import { TeamCrest } from './TeamCrest';

interface ExplorePageProps {
  initialCategory: 'all' | EventCategory;
  onBackHome: () => void;
  onOpen3DMatch: (match: CricketMatch) => void;
  onQuickNotifyMatch: (match: CricketMatch) => void;
  onQuickNotifyEvent: (event: LiveEvent) => void;
  onOpenHub: () => void;
  onOpenInfo: () => void;
  hubCount: number;
  savedAlertMatchIds: Set<string>;
}

const CATEGORY_TABS: Array<{
  id: 'all' | EventCategory;
  label: string;
  icon: React.ElementType;
}> = [
  { id: 'all', label: 'All Events', icon: Trophy },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'concerts', label: 'Concerts', icon: Music },
  { id: 'comedy', label: 'Comedy', icon: Laugh },
  { id: 'festivals', label: 'Festivals', icon: Mic2 },
];

export const ExplorePage: React.FC<ExplorePageProps> = ({
  initialCategory,
  onBackHome,
  onOpen3DMatch,
  onQuickNotifyMatch,
  onQuickNotifyEvent,
  onOpenHub,
  onOpenInfo,
  hubCount,
  savedAlertMatchIds,
}) => {
  const [category, setCategory] = useState<'all' | EventCategory>(initialCategory);
  const [sportsSub, setSportsSub] = useState<'all' | TournamentId>('all');
  const [venueType, setVenueType] = useState<'all' | VenueSetting>('all');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const filteredSports = useMemo(() => {
    if (venueType !== 'all' && venueType !== 'Outdoor Stadium') return [];
    return ALL_MATCHES.filter((m) => {
      if (sportsSub !== 'all' && m.tournament !== sportsSub) return false;
      if (!q) return true;
      const venue = VENUES[m.venueId];
      const home = TEAMS[m.homeTeam];
      const away = TEAMS[m.awayTeam];
      return `${m.stageLabel} ${home.name} ${home.shortName} ${away.name} ${away.shortName} ${venue.name} ${venue.city} ${m.tournament} ${m.formatLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [sportsSub, venueType, q]);

  const filterLive = (cat: Exclude<EventCategory, 'sports'>) =>
    LIVE_EVENTS.filter((e) => {
      if (e.category !== cat) return false;
      if (venueType !== 'all' && e.setting !== venueType) return false;
      if (!q) return true;
      return `${e.title} ${e.subtitle} ${e.venueName} ${e.city} ${e.setting} ${e.partnerName}`
        .toLowerCase()
        .includes(q);
    });

  const filteredConcerts = useMemo(() => filterLive('concerts'), [venueType, q]);
  const filteredComedy = useMemo(() => filterLive('comedy'), [venueType, q]);
  const filteredFestivals = useMemo(() => filterLive('festivals'), [venueType, q]);

  const showSports = category === 'all' || category === 'sports';
  const showConcerts = category === 'all' || category === 'concerts';
  const showComedy = category === 'all' || category === 'comedy';
  const showFestivals = category === 'all' || category === 'festivals';

  const renderEventCard = (ev: LiveEvent) => {
    const isSoon = ev.ticketStatus === 'coming_soon';
    const alerted = savedAlertMatchIds.has(ev.id);

    return (
      <div
        key={ev.id}
        className="group relative rounded-3xl glass-panel overflow-hidden flex flex-col justify-between hover:border-white/25 transition-all"
      >
        {/* Colored Editorial Header Banner */}
        <div
          className="h-24 px-5 pt-4 pb-3 flex flex-col justify-between relative"
          style={{
            background: `linear-gradient(135deg, ${ev.accentFrom}44 0%, ${ev.accentTo}26 65%, rgba(12,14,20,0.92) 100%)`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-black/45 border border-white/15 text-white/90">
              <Building2 className="w-3 h-3 text-sky-300" />
              {ev.setting}
            </span>
            <span
              className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                isSoon
                  ? 'bg-amber-500/20 border-amber-400/35 text-amber-200'
                  : 'bg-emerald-500/20 border-emerald-400/35 text-emerald-200'
              }`}
            >
              {isSoon ? (alerted ? 'Alert Set' : 'Soon') : 'Live'}
            </span>
          </div>
          {ev.tag && (
            <span className="text-[10px] font-semibold text-white/80 tracking-wide uppercase">
              {ev.tag}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5 pt-3.5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-[16px] text-white leading-snug">
              {ev.title}
            </h3>
            <p className="text-xs text-white/55 mt-1 leading-relaxed">{ev.subtitle}</p>
            <div className="mt-3 space-y-1 text-[11.5px] text-white/70">
              <div>{ev.dateText} · {ev.timeText}</div>
              <div className="inline-flex items-center gap-1 text-white/55">
                <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                <span>{ev.venueName}, {ev.city}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-white/45">
                {ev.priceIsEstimate ? 'Est. Price' : 'Tickets'}
              </div>
              <div className="font-display font-bold text-sm text-white truncate">
                {formatINR(ev.minPrice)}
                {ev.maxPrice ? `–${formatINR(ev.maxPrice)}` : '+'}
              </div>
            </div>

            {isSoon ? (
              <button
                onClick={() => onQuickNotifyEvent(ev)}
                className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                  alerted
                    ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{alerted ? 'Notified' : 'Notify Me'}</span>
              </button>
            ) : (
              <a
                href={ev.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-electric h-9 px-4 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0"
              >
                <span>Book</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overflow-x-hidden bg-[#060811]/92 backdrop-blur-md">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 py-3 bg-[#060811]/82 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackHome}
              className="w-9 h-9 rounded-full glass-panel flex items-center justify-center text-white/80 hover:text-white hover:bg-white/12 transition cursor-pointer"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button onClick={onBackHome} className="text-left cursor-pointer">
              <div className="font-display font-bold text-lg sm:text-xl tracking-tight text-white leading-none">
                Tix<span className="text-sky-400">ora</span>
              </div>
              <div className="text-[10px] text-white/50 mt-0.5 hidden sm:block">
                Seamless Ticketing Experience
              </div>
            </button>
          </div>

          {/* Search */}
          <div className="order-3 sm:order-2 w-full sm:w-[280px] md:w-[340px] h-9 rounded-full glass-panel px-3.5 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-white/45 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search artist, team, comedy, or city..."
              className="bg-transparent text-xs text-white placeholder:text-white/40 outline-none w-full"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="text-white/50 hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="order-2 sm:order-3 flex items-center gap-2">
            <button
              onClick={onOpenHub}
              className="relative glass-panel h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-white hover:bg-white/12 transition cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">My Hub</span>
              {hubCount > 0 && (
                <span className="min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold inline-flex items-center justify-center">
                  {hubCount}
                </span>
              )}
            </button>
            <button
              onClick={onOpenInfo}
              className="glass-panel h-9 px-3 rounded-full text-xs font-medium text-white/80 hover:text-white hover:bg-white/12 transition cursor-pointer"
            >
              Info
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-7 pb-20 space-y-12">
        {/* Category Tabs + Indoor/Outdoor Venue Filter */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_TABS.map((t) => {
              const active = category === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setCategory(t.id)}
                  className={`h-9 px-4 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer border ${
                    active
                      ? 'bg-blue-600 border-sky-400/70 text-white shadow-[0_0_20px_rgba(37,99,235,0.45)]'
                      : 'glass-panel text-white/65 hover:text-white border-white/10'
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'Outdoor Stadium', 'Indoor Arena', 'Open-Air Ground', 'Auditorium'] as const).map(
              (vt) => (
                <button
                  key={vt}
                  onClick={() => setVenueType(vt)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition cursor-pointer border ${
                    venueType === vt
                      ? 'bg-white/16 border-white/30 text-white'
                      : 'bg-white/5 border-white/8 text-white/55 hover:text-white'
                  }`}
                >
                  {vt === 'all' ? 'All Venues' : vt}
                </button>
              )
            )}
          </div>
        </div>

        {/* ── SECTION 1: SPORTS (Cricket in 3D) ── */}
        {showSports && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-300 mb-0.5">
                  Outdoor Stadiums · Interactive 3D Seat Preview
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                  Sports ({filteredSports.length})
                </h2>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-full glass-panel">
                {(
                  [
                    ['all', 'All Cricket'],
                    ['wpl', 'WPL 2027'],
                    ['india', 'Team India'],
                    ['ipl', 'IPL 2027'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setSportsSub(id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                      sportsSub === id ? 'bg-blue-600 text-white' : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredSports.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-xs text-white/55">
                No sports matches match your current filter. (All cricket matches are hosted in Outdoor Stadiums.)
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {filteredSports.map((m) => {
                  const home = TEAMS[m.homeTeam];
                  const away = TEAMS[m.awayTeam];
                  const venue = VENUES[m.venueId];
                  const isSoon = m.ticketStatus === 'coming_soon';
                  const alerted = savedAlertMatchIds.has(m.id);

                  return (
                    <div
                      key={m.id}
                      className="rounded-3xl glass-panel p-4 flex flex-col justify-between gap-3.5 hover:border-sky-400/40 transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center -space-x-2">
                            <TeamCrest teamId={m.homeTeam} size={32} />
                            <TeamCrest teamId={m.awayTeam} size={32} />
                          </div>
                          <span
                            className={`text-[9.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                              isSoon
                                ? 'bg-amber-500/18 border-amber-400/35 text-amber-200'
                                : 'bg-emerald-500/18 border-emerald-400/35 text-emerald-200'
                            }`}
                          >
                            {isSoon ? (alerted ? 'Alert Set' : 'Soon') : 'Live'}
                          </span>
                        </div>

                        <div className="text-[10px] text-white/45 font-medium mb-0.5">
                          {m.tournament.toUpperCase()} · {m.formatLabel} · {m.stageLabel}
                        </div>
                        <div className="font-display font-semibold text-[15px] text-white truncate">
                          {m.homeLabel ?? home.shortName}{' '}
                          <span className="text-white/40 font-normal">vs</span>{' '}
                          {m.awayLabel ?? away.shortName}
                        </div>
                        <div className="text-[11px] text-white/60 mt-1">{m.displayDate} · {m.timeIST}</div>
                        <div className="text-[11px] text-white/45 mt-0.5 truncate inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                          <span>{venue.shortName}</span>
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-white/10 space-y-2">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-white/45 text-[10.5px]">
                            {isSoon ? 'Est. range' : 'Official price'}
                          </span>
                          <span className="font-display font-bold text-white">
                            {formatINR(m.minPrice)}–{formatINR(m.maxPrice)}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onOpen3DMatch(m)}
                            className="flex-1 h-9 rounded-xl btn-electric text-xs font-semibold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>3D View</span>
                          </button>
                          {isSoon ? (
                            <button
                              onClick={() => onQuickNotifyMatch(m)}
                              className="h-9 px-3 rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-200 text-xs font-semibold cursor-pointer"
                            >
                              {alerted ? 'Saved' : 'Notify'}
                            </button>
                          ) : (
                            <a
                              href={m.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-9 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-semibold text-white/90 inline-flex items-center gap-1"
                            >
                              <span>Book</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.section>
        )}

        {/* ── SECTION 2: CONCERTS ── */}
        {showConcerts && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-fuchsia-300 mb-0.5">
                Outdoor Stadiums &amp; Indoor Arenas
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Concerts ({filteredConcerts.length})
              </h2>
            </div>
            {filteredConcerts.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-xs text-white/55">
                No concerts match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredConcerts.map(renderEventCard)}
              </div>
            )}
          </motion.section>
        )}

        {/* ── SECTION 3: STAND-UP / COMEDY SHOWS ── */}
        {showComedy && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-amber-300 mb-0.5">
                Indoor Domes, Arenas &amp; Auditoriums
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Stand-Up &amp; Comedy ({filteredComedy.length})
              </h2>
            </div>
            {filteredComedy.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-xs text-white/55">
                No comedy shows match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredComedy.map(renderEventCard)}
              </div>
            )}
          </motion.section>
        )}

        {/* ── SECTION 4: FESTIVALS ── */}
        {showFestivals && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-300 mb-0.5">
                Multi-Genre Weekends &amp; Open-Air Grounds
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Festivals &amp; Mega Live ({filteredFestivals.length})
              </h2>
            </div>
            {filteredFestivals.length === 0 ? (
              <div className="glass-panel rounded-2xl p-6 text-xs text-white/55">
                No festivals match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredFestivals.map(renderEventCard)}
              </div>
            )}
          </motion.section>
        )}
      </main>
    </div>
  );
};
