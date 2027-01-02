import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle2, ExternalLink, Ticket, Trash2, X } from 'lucide-react';
import { formatINR, TEAMS, VENUES, type CricketMatch, type SavedAlert, type SavedPass } from '../data/tixoraData';
import type { LiveEvent } from '../data/liveEventsData';
import type { MovieItem } from '../data/moviesData';

interface NotifyDrawerProps {
  mode: 'quick-alert' | 'hub';
  quickMatch?: CricketMatch | null;
  quickEvent?: LiveEvent | null;
  quickMovie?: MovieItem | null;
  defaultContact?: string;
  alerts: SavedAlert[];
  passes: SavedPass[];
  onClose: () => void;
  onSaveAlert: (alert: SavedAlert) => void;
  onDeleteAlert: (id: string) => void;
  onDeletePass: (ref: string) => void;
}

export const NotifyDrawer: React.FC<NotifyDrawerProps> = ({
  mode,
  quickMatch,
  quickEvent,
  quickMovie,
  defaultContact = '',
  alerts,
  passes,
  onClose,
  onSaveAlert,
  onDeleteAlert,
  onDeletePass,
}) => {
  const [tab, setTab] = useState<'alerts' | 'passes'>(alerts.length > 0 || passes.length === 0 ? 'alerts' : 'passes');
  const [contact, setContact] = useState(defaultContact);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^\+?[0-9\s-]{8,15}$/.test(val);
    if (!valid) {
      setErr('Please enter a valid email address or mobile number.');
      return;
    }
    if (quickMatch) {
      const venue = VENUES[quickMatch.venueId];
      onSaveAlert({
        id: `${quickMatch.id}-${Date.now()}`,
        matchId: quickMatch.id,
        matchTitle: `${quickMatch.homeLabel ?? TEAMS[quickMatch.homeTeam].shortName} vs ${
          quickMatch.awayLabel ?? TEAMS[quickMatch.awayTeam].shortName
        }`,
        venueName: venue.shortName,
        dateText: `${quickMatch.displayDate} · ${quickMatch.timeIST}`,
        contact: val,
        createdAt: new Date().toISOString(),
      });
    } else if (quickEvent) {
      onSaveAlert({
        id: `${quickEvent.id}-${Date.now()}`,
        matchId: quickEvent.id,
        matchTitle: quickEvent.title,
        venueName: `${quickEvent.venueName}, ${quickEvent.city}`,
        dateText: `${quickEvent.dateText} · ${quickEvent.timeText}`,
        contact: val,
        createdAt: new Date().toISOString(),
      });
    } else if (quickMovie) {
      onSaveAlert({
        id: `${quickMovie.id}-${Date.now()}`,
        matchId: quickMovie.id,
        matchTitle: quickMovie.title,
        venueName: 'Indian Cinemas (3D)',
        dateText: quickMovie.releaseDate,
        contact: val,
        createdAt: new Date().toISOString(),
      });
    } else {
      return;
    }
    setErr('');
    setDone(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel rounded-3xl max-w-md w-full p-6 relative max-h-[82vh] flex flex-col"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {mode === 'quick-alert' && (quickMatch || quickEvent || quickMovie) ? (
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10.5px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-3">
              <Bell className="w-3 h-3" />
              Tickets Not Yet Released
            </div>
            <div className="font-display font-bold text-lg text-white">
              {quickMatch
                ? `${quickMatch.homeLabel ?? TEAMS[quickMatch.homeTeam].name} vs ${
                    quickMatch.awayLabel ?? TEAMS[quickMatch.awayTeam].name
                  }`
                : quickEvent?.title ?? quickMovie?.title}
            </div>
            <p className="text-xs text-white/60 mt-1 mb-4">
              {quickMatch
                ? `${quickMatch.displayDate} · ${VENUES[quickMatch.venueId].shortName}`
                : quickEvent
                ? `${quickEvent.dateText} · ${quickEvent.venueName}, ${quickEvent.city}`
                : `${quickMovie?.releaseDate} · ${quickMovie?.language}`}
            </p>

            {done ? (
              <div className="p-4 rounded-2xl bg-emerald-500/12 border border-emerald-400/30 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-white/80 leading-relaxed">
                  <div className="font-semibold text-emerald-200 mb-0.5">Notification Saved!</div>
                  When tickets are released, Tixora will notify <span className="text-white font-medium">{contact}</span>. (Saved locally in this browser.)
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuickSubmit} className="space-y-3">
                <p className="text-xs text-white/75 leading-relaxed">
                  {(quickMatch?.statusNote ?? quickEvent?.statusNote) ??
                    'Advance bookings for this release are not open yet. Enter your email or mobile number and we will notify you the moment tickets go live.'}
                </p>
                <input
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or mobile number (+91 ...)"
                  autoFocus
                  className="w-full h-11 px-3.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none focus:border-amber-400/70"
                />
                {err && <p className="text-[11px] text-rose-300">{err}</p>}
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition cursor-pointer"
                >
                  Notify Me When Released
                </button>
                <p className="text-[10.5px] text-white/45 text-center">
                  Stored locally in your browser · No spam
                </p>
              </form>
            )}
          </div>
        ) : (
          <>
            <div className="font-display font-bold text-lg text-white mb-3">
              My Tixora Hub
            </div>

            <div className="flex gap-1 p-1 rounded-full bg-white/8 border border-white/10 mb-4">
              <button
                onClick={() => setTab('alerts')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  tab === 'alerts' ? 'bg-amber-500 text-slate-950' : 'text-white/65 hover:text-white'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                Alerts ({alerts.length})
              </button>
              <button
                onClick={() => setTab('passes')}
                className={`flex-1 py-1.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  tab === 'passes' ? 'bg-blue-600 text-white' : 'text-white/65 hover:text-white'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                Passes ({passes.length})
              </button>
            </div>

            <div className="overflow-y-auto space-y-2.5 pr-1">
              {tab === 'alerts' ? (
                alerts.length === 0 ? (
                  <p className="text-xs text-white/50 text-center py-8">
                    No ticket release alerts yet. Tap &ldquo;Notify&rdquo; on any upcoming IPL 2027 or India Test match!
                  </p>
                ) : (
                  alerts.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 text-xs">
                        <div className="font-semibold text-white truncate">{a.matchTitle}</div>
                        <div className="text-[11px] text-white/55 truncate">
                          {a.dateText} · {a.venueName}
                        </div>
                        {a.preferredStand && (
                          <div className="text-[10.5px] text-sky-300 mt-0.5 truncate">
                            {a.preferredStand}
                          </div>
                        )}
                        <div className="text-[10.5px] text-amber-300 mt-1 truncate">
                          Alert: {a.contact}
                        </div>
                      </div>
                      <button
                        onClick={() => onDeleteAlert(a.id)}
                        className="p-1.5 text-white/40 hover:text-rose-400 transition shrink-0 cursor-pointer"
                        aria-label="Remove alert"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )
              ) : passes.length === 0 ? (
                <p className="text-xs text-white/50 text-center py-8">
                  No saved passes yet. Unlock a match ticket in 3D to save it here!
                </p>
              ) : (
                passes.map((p) => (
                  <div
                    key={p.bookingRef}
                    className="p-3 rounded-2xl bg-white/5 border border-white/10 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 text-xs">
                        <div className="font-semibold text-white truncate">{p.matchTitle}</div>
                        <div className="text-[11px] text-white/55 truncate">
                          {p.dateText} · {p.venueName}
                        </div>
                        <div className="text-[11px] text-sky-300 mt-0.5">
                          {p.standName} · {p.blockLabel} · {p.seatsText}
                        </div>
                      </div>
                      <button
                        onClick={() => onDeletePass(p.bookingRef)}
                        className="p-1.5 text-white/40 hover:text-rose-400 transition shrink-0 cursor-pointer"
                        aria-label="Remove pass"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-white/10">
                      <span className="text-[10.5px] font-mono text-white/60">
                        {p.bookingRef} · {formatINR(p.totalPrice)}
                      </span>
                      <a
                        href={p.redirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                      >
                        Checkout <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};
