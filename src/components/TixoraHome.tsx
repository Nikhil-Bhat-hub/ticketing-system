import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Box,
  Compass,
  ExternalLink,
  Eye,
  MapPin,
  ShieldCheck,
  Sparkles,
  Ticket,
} from 'lucide-react';
import {
  ALL_MATCHES,
  BCCI_PORTAL_URL,
  DISTRICT_URL,
  formatINR,
  IPL_PORTAL_URL,
  TEAMS,
  TOURNAMENTS,
  VENUES,
  WPL_OFFICIAL_URL,
  WPL_PORTAL_URL,
  type CricketMatch,
  type TournamentId,
  type VenueId,
} from '../data/tixoraData';
import { TeamCrest } from './TeamCrest';

interface TixoraHomeProps {
  onEnterExplorer: (tournament?: TournamentId, match?: CricketMatch) => void;
  onQuickNotify: (match: CricketMatch) => void;
  onOpenHub: () => void;
  onOpenInfo: () => void;
  hubCount: number;
  savedAlertMatchIds: Set<string>;
}

const FEATURED_MATCH_IDS = [
  'wpl-27-m01',
  'wpl-27-m12',
  'ind-zim-odi-1',
  'ind-zim-odi-3',
];

export const TixoraHome: React.FC<TixoraHomeProps> = ({
  onEnterExplorer,
  onQuickNotify,
  onOpenHub,
  onOpenInfo,
  hubCount,
  savedAlertMatchIds,
}) => {
  const featuredMatches = FEATURED_MATCH_IDS.map((id) =>
    ALL_MATCHES.find((m) => m.id === id)
  ).filter((m): m is CricketMatch => Boolean(m));

  const venueIds = Object.keys(VENUES) as VenueId[];

  const getTournamentPriceRange = (tid: TournamentId): string => {
    const list = ALL_MATCHES.filter((m) => m.tournament === tid);
    const liveList = list.filter((m) => m.ticketStatus === 'live');
    const source = liveList.length > 0 ? liveList : list;
    const min = Math.min(...source.map((m) => m.minPrice));
    return liveList.length > 0 ? `From ${formatINR(min)}` : `Est. from ${formatINR(min)}`;
  };

  const handleVenueJump = (vid: VenueId) => {
    const matchAtVenue =
      ALL_MATCHES.find((m) => m.venueId === vid && m.ticketStatus === 'live') ??
      ALL_MATCHES.find((m) => m.venueId === vid);
    if (matchAtVenue) onEnterExplorer(matchAtVenue.tournament, matchAtVenue);
  };

  return (
    <div className="fixed inset-0 z-30 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#060811]/55 via-[#060811]/72 to-[#05070e]/95 backdrop-blur-[3px]">
      {/* Subtle Top Navbar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between bg-[#060811]/65 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center gap-6">
          <button
            onClick={() => onEnterExplorer('wpl')}
            className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white cursor-pointer"
          >
            Tix<span className="text-sky-400">ora</span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            {TOURNAMENTS.map((t) => (
              <button
                key={t.id}
                onClick={() => onEnterExplorer(t.id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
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
      </header>

      <main className="w-full max-w-[1220px] mx-auto px-4 sm:px-8 pt-10 sm:pt-16 pb-20 space-y-16 sm:space-y-20">
        {/* HERO SECTION */}
        <section className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-[11px] sm:text-xs font-medium text-white/85 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
            <span>2027 Cricket Season · 14 Indian Stadiums in Interactive 3D</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.5 }}
            className="font-display font-bold text-4xl sm:text-6xl md:text-[66px] leading-[1.04] tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
          >
            See your seat in <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-300">3D</span>
            <br />
            before you book.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            className="mt-5 text-sm sm:text-base md:text-lg text-white/70 max-w-xl leading-relaxed"
          >
            Fly over real Indian cricket stadiums at dusk, check the exact pitch sightline from your
            row, and jump straight to the official match booking page for{' '}
            <strong className="text-white/95 font-medium">WPL</strong>,{' '}
            <strong className="text-white/95 font-medium">Team India</strong> &amp;{' '}
            <strong className="text-white/95 font-medium">IPL 2027</strong>.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.45 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              onClick={() => onEnterExplorer('wpl')}
              className="btn-electric h-12 px-7 rounded-full inline-flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-white cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Explore 3D Stadiums</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#featured-live"
              className="glass-pill h-12 px-6 rounded-full inline-flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white hover:bg-white/12 transition"
            >
              <Ticket className="w-4 h-4 text-emerald-300" />
              <span>Live Tickets</span>
            </a>
          </motion.div>

          {/* Subtle quick stats bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.28, duration: 0.4 }}
            className="mt-10 grid grid-cols-3 gap-6 sm:gap-12 pt-6 border-t border-white/10"
          >
            <div>
              <div className="font-display font-bold text-xl sm:text-2xl text-white">{ALL_MATCHES.length}</div>
              <div className="text-[11px] sm:text-xs text-white/50">Matches Tracked</div>
            </div>
            <div>
              <div className="font-display font-bold text-xl sm:text-2xl text-white">{venueIds.length}</div>
              <div className="text-[11px] sm:text-xs text-white/50">3D Indian Venues</div>
            </div>
            <div>
              <div className="font-display font-bold text-xl sm:text-2xl text-emerald-300">
                {ALL_MATCHES.filter((m) => m.ticketStatus === 'live').length}
              </div>
              <div className="text-[11px] sm:text-xs text-white/50">Direct Live Pages</div>
            </div>
          </motion.div>
        </section>

        {/* TOURNAMENT SHOWCASE CARDS */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-300 mb-1">
                2027 Calendar
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Choose a Tournament
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TOURNAMENTS.map((t) => {
              const list = ALL_MATCHES.filter((m) => m.tournament === t.id);
              const liveCount = list.filter((m) => m.ticketStatus === 'live').length;
              const soonCount = list.length - liveCount;
              const isAllSoon = liveCount === 0;
              const accentBorder =
                t.id === 'wpl'
                  ? 'from-rose-500/20 via-blue-500/10 to-transparent'
                  : t.id === 'india'
                  ? 'from-blue-500/22 via-amber-400/10 to-transparent'
                  : 'from-amber-500/22 via-purple-500/10 to-transparent';

              return (
                <button
                  key={t.id}
                  onClick={() => onEnterExplorer(t.id)}
                  className="text-left group relative rounded-3xl glass-panel p-5 sm:p-6 overflow-hidden hover:border-sky-400/45 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-5"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${accentBorder} opacity-70 group-hover:opacity-100 transition pointer-events-none`}
                  />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10.5px] font-semibold px-2.5 py-1 rounded-full border ${
                          isAllSoon
                            ? 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                            : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isAllSoon ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                        />
                        {isAllSoon
                          ? 'Not Yet Released'
                          : soonCount > 0
                          ? `${liveCount} Live · ${soonCount} Soon`
                          : `${liveCount} Live Matches`}
                      </span>
                      <span className="text-[11px] font-semibold text-white/75">
                        {getTournamentPriceRange(t.id)}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                      {t.label}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-white/60 mt-1.5 leading-relaxed">
                      {t.id === 'wpl' &&
                        'Jan 14 – Feb 7, 2027 · BCA Stadium (Vadodara) & Wankhede Stadium (Mumbai). Matches 1–20 live on thumpN.'}
                      {t.id === 'india' &&
                        'IND vs ZIM ODIs (Kolkata, Hyderabad, Mumbai) + IND vs AUS 5-Test Border-Gavaskar Trophy across 5 iconic venues.'}
                      {t.id === 'ipl' &&
                        'Confirmed window: Mar 27 – May 30, 2027 (74 matches). Explore all 10 franchise home grounds & set release alerts.'}
                    </p>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-3 border-t border-white/10">
                    <span className="text-xs font-medium text-white/55">
                      {list.length} fixtures listed
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 group-hover:translate-x-0.5 transition">
                      {isAllSoon ? 'Preview & Notify' : 'Open 3D Explorer'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* FEATURED LIVE MATCHES */}
        <section id="featured-live" className="scroll-mt-20">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-emerald-300 mb-1">
                Direct Official Pages
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
                Featured Live Matches
              </h2>
            </div>
            <button
              onClick={() => onEnterExplorer('wpl')}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
            >
              View all matches <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {featuredMatches.map((m) => {
              const home = TEAMS[m.homeTeam];
              const away = TEAMS[m.awayTeam];
              const venue = VENUES[m.venueId];
              const coming = m.ticketStatus === 'coming_soon';
              const alerted = savedAlertMatchIds.has(m.id);

              return (
                <div
                  key={m.id}
                  className="rounded-3xl glass-panel p-4 flex flex-col justify-between gap-4 hover:border-white/25 transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center -space-x-2">
                        <TeamCrest teamId={m.homeTeam} size={34} />
                        <TeamCrest teamId={m.awayTeam} size={34} />
                      </div>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
                        {m.tournament.toUpperCase()} · {m.formatLabel}
                      </span>
                    </div>

                    <div className="font-display font-semibold text-[16px] text-white">
                      {home.shortName} <span className="text-white/40 font-normal">vs</span>{' '}
                      {away.shortName}
                    </div>
                    <div className="text-xs text-white/55 mt-1">{m.displayDate} · {m.timeIST}</div>
                    <div className="text-[11px] text-white/45 mt-0.5 inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                      <span className="truncate">{venue.shortName}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] text-white/50">Official start</span>
                      <span className="font-display font-bold text-base text-white">
                        {formatINR(m.minPrice)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => onEnterExplorer(m.tournament, m)}
                        className="flex-1 h-9 rounded-xl btn-electric text-xs font-semibold text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>3D View</span>
                      </button>

                      {coming ? (
                        <button
                          onClick={() => onQuickNotify(m)}
                          className="h-9 px-3 rounded-xl bg-amber-500/20 border border-amber-400/35 text-amber-200 text-xs font-semibold cursor-pointer"
                        >
                          {alerted ? 'Saved' : 'Notify'}
                        </button>
                      ) : (
                        <a
                          href={m.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-white/90 text-xs font-semibold inline-flex items-center justify-center gap-1 transition"
                          title={`Book directly on ${m.ticketPartnerName}`}
                        >
                          <span>{m.ticketPartnerName}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section>
          <div className="text-center max-w-xl mx-auto mb-8">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-300 mb-1">
              How Tixora Works
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Zero guesswork on match day
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                icon: Box,
                title: '1. Fly into the 3D bowl',
                desc: 'Pick any match across WPL, Team India, or IPL 2027 and tap glowing stands and blocks directly on the 3D model.',
              },
              {
                icon: Eye,
                title: '2. Preview your exact sightline',
                desc: 'Drop right into your chosen row & seats to look across the pitch, wickets, dugouts, and opposite stands before paying.',
              },
              {
                icon: ShieldCheck,
                title: '3. Book on the official page',
                desc: 'Slide to jump straight to that exact match page on thumpN or District — or set a local Notify Me alert for unreleased games.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl glass-panel p-5 sm:p-6">
                <div className="w-10 h-10 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 mb-4">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-semibold text-base text-white mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 14 INDIAN STADIUMS QUICK JUMP */}
        <section>
          <div className="flex items-end justify-between gap-4 mb-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-300 mb-1">
                Explore by Ground
              </div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                14 Indian Cricket Stadiums in 3D
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {venueIds.map((vid) => {
              const v = VENUES[vid];
              return (
                <button
                  key={vid}
                  onClick={() => handleVenueJump(vid)}
                  className="glass-panel hover:bg-white/12 hover:border-sky-400/45 rounded-full px-3.5 py-2 text-xs text-white/85 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-sky-400" />
                  <span className="font-medium">{v.city}</span>
                  <span className="text-white/40 hidden sm:inline">· {v.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-white/45">
          <div>
            <div className="font-display font-bold text-base text-white mb-1">
              Tix<span className="text-sky-400">ora</span>
            </div>
            <p className="max-w-md leading-relaxed">
              Interactive 3D stadium seat previews &amp; official match redirects. Live per-seat
              availability is indicative; final booking &amp; payments happen solely on official
              partner websites.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a href={WPL_OFFICIAL_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white inline-flex items-center gap-1">
              thumpN <ExternalLink className="w-3 h-3" />
            </a>
            <a href={DISTRICT_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white inline-flex items-center gap-1">
              District <ExternalLink className="w-3 h-3" />
            </a>
            <a href={WPL_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white inline-flex items-center gap-1">
              wplt20.com <ExternalLink className="w-3 h-3" />
            </a>
            <a href={BCCI_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white inline-flex items-center gap-1">
              bcci.tv <ExternalLink className="w-3 h-3" />
            </a>
            <a href={IPL_PORTAL_URL} target="_blank" rel="noopener noreferrer" className="hover:text-white inline-flex items-center gap-1">
              iplt20.com <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
};
