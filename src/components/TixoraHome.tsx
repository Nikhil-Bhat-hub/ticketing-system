import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Compass,
  ExternalLink,
  Film,
  Laugh,
  LogOut,
  Mic2,
  Music,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import {
  BCCI_PORTAL_URL,
  DISTRICT_URL,
  IPL_PORTAL_URL,
  WPL_OFFICIAL_URL,
  WPL_PORTAL_URL,
} from '../data/tixoraData';
import type { EventCategory } from '../data/liveEventsData';
import type { TixoraUser } from './AuthModal';

interface TixoraHomeProps {
  user: TixoraUser | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onExploreCategory: (category: 'all' | EventCategory) => void;
  onEnter3DSports: () => void;
  onOpenHub: () => void;
  onOpenInfo: () => void;
  hubCount: number;
}

export const TixoraHome: React.FC<TixoraHomeProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onExploreCategory,
  onEnter3DSports,
  onOpenHub,
  onOpenInfo,
  hubCount,
}) => {
  const categories: Array<{
    id: EventCategory;
    label: string;
    subtitle: string;
    ctaLabel: string;
    icon: React.ElementType;
    gradient: string;
    iconTint: string;
  }> = [
    {
      id: 'sports',
      label: 'Sports',
      subtitle: 'WPL, Team India & IPL · 3D outdoor stadiums',
      ctaLabel: 'Browse Sports',
      icon: Trophy,
      gradient: 'from-blue-500/22 via-sky-500/10 to-transparent',
      iconTint: 'text-sky-300 bg-sky-500/15 border-sky-400/25',
    },
    {
      id: 'concerts',
      label: 'Concerts',
      subtitle: 'Outdoor stadiums & 3D indoor arena tours',
      ctaLabel: 'Browse Concerts',
      icon: Music,
      gradient: 'from-purple-500/22 via-pink-500/10 to-transparent',
      iconTint: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/25',
    },
    {
      id: 'comedy',
      label: 'Stand-Up & Comedy',
      subtitle: 'Indoor domes, auditoriums & arena shows',
      ctaLabel: 'Browse Comedy',
      icon: Laugh,
      gradient: 'from-amber-500/22 via-orange-500/10 to-transparent',
      iconTint: 'text-amber-300 bg-amber-500/15 border-amber-400/25',
    },
    {
      id: 'festivals',
      label: 'Festivals',
      subtitle: 'Mega live weekends & open-air stages',
      ctaLabel: 'Browse Festivals',
      icon: Mic2,
      gradient: 'from-emerald-500/22 via-cyan-500/10 to-transparent',
      iconTint: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25',
    },
    {
      id: 'movies',
      label: 'Movies',
      subtitle: 'Real Indian theaters with unique 3D seat views',
      ctaLabel: 'Browse Movies',
      icon: Film,
      gradient: 'from-rose-500/22 via-indigo-500/10 to-transparent',
      iconTint: 'text-rose-300 bg-rose-500/15 border-rose-400/25',
    },
  ];

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto overflow-x-hidden bg-gradient-to-b from-[#060811]/50 via-[#060811]/66 to-[#05070e]/92 backdrop-blur-[2px]">
      {/* Minimal Glass Navbar */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex items-center justify-between bg-[#060811]/60 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center gap-6">
          <div className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white">
            Tix<span className="text-sky-400">ora</span>
          </div>

          <nav className="hidden lg:flex items-center gap-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => onExploreCategory(c.id)}
                className="px-3 py-1.5 rounded-full text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                {c.label}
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

          {user ? (
            <div className="glass-panel h-9 pl-2 pr-2 rounded-full inline-flex items-center gap-2 text-xs">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-[10.5px] inline-flex items-center justify-center">
                {user.name[0]?.toUpperCase()}
              </span>
              <span className="hidden sm:inline font-medium text-white/90 max-w-[100px] truncate">
                {user.name.split(' ')[0]}
              </span>
              <button
                onClick={onLogout}
                className="text-white/50 hover:text-rose-300 p-0.5 cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="glass-panel h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white hover:bg-white/12 transition cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-sky-300" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={onOpenInfo}
            className="glass-panel h-9 px-3 rounded-full text-xs font-medium text-white/80 hover:text-white hover:bg-white/12 transition cursor-pointer hidden sm:inline-flex items-center"
          >
            Info
          </button>
        </div>
      </header>

      {/* Clean Focused Hero */}
      <main className="w-full max-w-[1260px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex-1 flex flex-col justify-center gap-12 sm:gap-14">
        <section className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-[11px] sm:text-xs font-medium text-white/85 mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-300" />
            <span>Seamless Ticketing Experience</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06, duration: 0.45 }}
            className="font-display font-bold text-5xl sm:text-6xl md:text-7xl leading-[1.03] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.7)]"
          >
            Tix<span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-300">ora</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.45 }}
            className="mt-4 text-sm sm:text-base md:text-lg text-white/75 leading-relaxed max-w-lg"
          >
            Sports, stadium concerts, stand-up comedy, festivals &amp; iconic movie theaters across
            India — previewed in interactive 3D before you book.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.45 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              onClick={() => onExploreCategory('all')}
              className="btn-electric h-12 px-7 rounded-full inline-flex items-center gap-2 text-sm sm:text-[15px] font-semibold text-white cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Explore All Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onEnter3DSports}
              className="glass-pill h-12 px-6 rounded-full inline-flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white hover:bg-white/12 transition cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-sky-300" />
              <span>3D Stadium View</span>
            </button>
          </motion.div>
        </section>

        {/* 5 Clean Category Gateways (no numbers!) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {categories.map((cat, idx) => (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.05, duration: 0.4 }}
              onClick={() => onExploreCategory(cat.id)}
              className="text-left group relative rounded-3xl glass-panel p-5 overflow-hidden hover:border-sky-400/45 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-5"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-75 group-hover:opacity-100 transition pointer-events-none`}
              />

              <div className="relative z-10">
                <div
                  className={`w-10 h-10 rounded-2xl border inline-flex items-center justify-center mb-4 ${cat.iconTint}`}
                >
                  <cat.icon className="w-5 h-5" />
                </div>
                <h2 className="font-display font-bold text-lg text-white">{cat.label}</h2>
                <p className="text-xs text-white/60 mt-1 leading-relaxed">{cat.subtitle}</p>
              </div>

              <div className="relative z-10 inline-flex items-center gap-1 text-xs font-semibold text-sky-300 group-hover:translate-x-0.5 transition">
                <span>{cat.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.button>
          ))}
        </section>

        <section className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] sm:text-xs text-white/50">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Direct Official Partner Links
          </span>
          <span>•</span>
          <span>3D Outdoor Stadiums, Indoor Arenas &amp; Real Cinemas</span>
          <span>•</span>
          <span>Instant Release Alerts</span>
        </section>
      </main>

      <footer className="px-4 sm:px-8 py-5 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/45">
        <div>
          <span className="font-display font-semibold text-white/80">Tixora</span> · Seamless Ticketing Experience
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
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
    </div>
  );
};
