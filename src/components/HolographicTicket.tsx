import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  ExternalLink,
  Lock,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  buildOfficialRedirectUrl,
  formatINR,
  TEAMS,
  VENUES,
  type BlockConfig,
  type CricketMatch,
  type SavedAlert,
  type SavedPass,
  type SeatData,
  type StandConfig,
} from '../data/tixoraData';
import { TeamCrest } from './TeamCrest';

interface HolographicTicketProps {
  match: CricketMatch;
  stand: StandConfig;
  block: BlockConfig;
  selectedSeats: SeatData[];
  onBack: () => void;
  onSavePass: (pass: SavedPass) => void;
  onSaveAlert: (alert: SavedAlert) => void;
  existingAlert?: SavedAlert;
}

function downloadICS(match: CricketMatch, stand: StandConfig, block: BlockConfig, seats: SeatData[]) {
  const venue = VENUES[match.venueId];
  const start = new Date(match.dateISO);
  const end = new Date(start.getTime() + (match.formatLabel === 'Test' ? 8 : 4) * 60 * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const home = match.homeLabel ?? TEAMS[match.homeTeam].name;
  const away = match.awayLabel ?? TEAMS[match.awayTeam].name;
  const seatDesc = seats.map((s) => `R${s.row} S${s.seatNumber}`).join(', ');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tixora 3D//Cricket Tickets//EN',
    'BEGIN:VEVENT',
    `UID:${match.id}-${Date.now()}@tixora`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${match.tournament.toUpperCase()} 2027: ${home} vs ${away}`,
    `LOCATION:${venue.name}, ${venue.city}, ${venue.state}`,
    `DESCRIPTION:${stand.name} | ${block.label} | ${seatDesc} | Tixora 3D Preview`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Tixora-${match.id}-${match.homeTeam}-vs-${match.awayTeam}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const HolographicTicket: React.FC<HolographicTicketProps> = ({
  match,
  stand,
  block,
  selectedSeats,
  onBack,
  onSavePass,
  onSaveAlert,
  existingAlert,
}) => {
  const venue = VENUES[match.venueId];
  const homeTeam = TEAMS[match.homeTeam];
  const awayTeam = TEAMS[match.awayTeam];
  const isComingSoon = match.ticketStatus === 'coming_soon';

  const [unlocked, setUnlocked] = useState(Boolean(existingAlert));
  const [copied, setCopied] = useState(false);
  const [contact, setContact] = useState(existingAlert?.contact ?? '');
  const [contactErr, setContactErr] = useState('');
  const [alertSaved, setAlertSaved] = useState(Boolean(existingAlert));
  const [sliderProgress, setSliderProgress] = useState(existingAlert ? 1 : 0);
  const [dragging, setDragging] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const bookingRef = useMemo(() => {
    const code = Math.abs(
      Array.from(`${match.id}-${block.id}-${selectedSeats.map((s) => s.id).join('')}`).reduce(
        (acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0,
        7
      )
    )
      .toString(36)
      .toUpperCase()
      .slice(0, 6);
    return `TXR27-${code}`;
  }, [match.id, block.id, selectedSeats]);

  const sortedSeats = useMemo(
    () =>
      [...selectedSeats].sort((a, b) =>
        a.row !== b.row ? a.row - b.row : a.seatNumber - b.seatNumber
      ),
    [selectedSeats]
  );

  const rowsText = useMemo(() => Array.from(new Set(sortedSeats.map((s) => s.row))).join(', '), [sortedSeats]);
  const seatsText = useMemo(() => sortedSeats.map((s) => s.seatNumber).join(', '), [sortedSeats]);
  const totalPrice = useMemo(() => sortedSeats.reduce((sum, s) => sum + s.price, 0), [sortedSeats]);

  const redirectUrl = useMemo(
    () => buildOfficialRedirectUrl(match, stand, block, sortedSeats, bookingRef),
    [match, stand, block, sortedSeats, bookingRef]
  );

  const summaryClipboardText = useMemo(() => {
    const home = match.homeLabel ?? homeTeam.name;
    const away = match.awayLabel ?? awayTeam.name;
    return [
      `Tixora — ${match.stageLabel}`,
      `${home} vs ${away}`,
      `${match.displayDate} · ${match.timeIST}`,
      `${venue.name}, ${venue.city}`,
      `Stand: ${stand.name} (Gate ${stand.gate})`,
      `Block: ${block.label} (${block.tier} Tier)`,
      `Row: ${rowsText} · Seats: ${seatsText}`,
      `Est. Total: ${formatINR(totalPrice)}`,
      `Ref: ${bookingRef}`,
      isComingSoon ? 'Status: Tickets not yet released' : `Official Checkout: ${redirectUrl}`,
    ].join('\n');
  }, [match, homeTeam, awayTeam, venue, stand, block, rowsText, seatsText, totalPrice, bookingRef, redirectUrl, isComingSoon]);

  const copySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summaryClipboardText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      // ignore
    }
  }, [summaryClipboardText]);

  const triggerUnlock = useCallback(() => {
    if (unlocked) return;
    setSliderProgress(1);
    setUnlocked(true);
    setDragging(false);
    copySummary();
    if (!isComingSoon) {
      onSavePass({
        bookingRef,
        matchId: match.id,
        matchTitle: `${match.homeLabel ?? homeTeam.shortName} vs ${match.awayLabel ?? awayTeam.shortName}`,
        venueName: venue.shortName,
        dateText: `${match.displayDate} · ${match.timeIST}`,
        standName: stand.name,
        blockLabel: block.label,
        seatsText: `Row ${rowsText} · Seats ${seatsText}`,
        totalPrice,
        redirectUrl,
        createdAt: new Date().toISOString(),
      });
      // Immediately open the exact individual match booking page in a new tab
      window.open(redirectUrl, '_blank', 'noopener,noreferrer');
    }
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(25);
    }
  }, [unlocked, copySummary, isComingSoon, onSavePass, bookingRef, match, homeTeam, awayTeam, venue, stand, block, rowsText, seatsText, totalPrice, redirectUrl]);

  useEffect(() => {
    if (!dragging || unlocked) return;
    const handleMove = (e: PointerEvent) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const knobSize = 52;
      const maxX = Math.max(1, rect.width - knobSize - 8);
      const x = Math.min(maxX, Math.max(0, e.clientX - rect.left - knobSize / 2 - 4));
      const pct = x / maxX;
      setSliderProgress(pct);
      if (pct >= 0.9) triggerUnlock();
    };
    const handleUp = () => {
      setDragging(false);
      if (!unlocked) setSliderProgress(0);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [dragging, unlocked, triggerUnlock]);

  const handleSaveAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    const looksEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const looksPhone = /^\+?[0-9\s-]{8,15}$/.test(val);
    if (!looksEmail && !looksPhone) {
      setContactErr('Enter a valid email or mobile number.');
      return;
    }
    setContactErr('');
    onSaveAlert({
      id: `${match.id}-${Date.now()}`,
      matchId: match.id,
      matchTitle: `${match.homeLabel ?? homeTeam.shortName} vs ${match.awayLabel ?? awayTeam.shortName}`,
      venueName: venue.shortName,
      dateText: `${match.displayDate} · ${match.timeIST}`,
      contact: val,
      preferredStand: `${stand.name} · ${block.label} (R${rowsText} S${seatsText})`,
      createdAt: new Date().toISOString(),
    });
    setAlertSaved(true);
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-start sm:justify-center px-3.5 sm:px-6 pt-16 pb-6 sm:py-16 overflow-y-auto">
      <motion.div
        ref={cardRef}
        onPointerMove={handleCardPointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        initial={{ opacity: 0, scale: 0.92, y: 28 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: tilt.rx, rotateY: tilt.ry }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1100 }}
        className="relative w-full max-w-[680px] rounded-[22px] sm:rounded-[24px] ticket-holo overflow-hidden shrink-0 my-auto"
      >
        <div className="absolute inset-0 ticket-sheen pointer-events-none" />
        {unlocked && (
          <div
            className="absolute inset-0 pointer-events-none rounded-[24px]"
            style={{
              boxShadow: isComingSoon
                ? 'inset 0 0 0 1.5px rgba(251,191,36,0.55), 0 0 48px rgba(245,158,11,0.28)'
                : 'inset 0 0 0 1.5px rgba(96,165,250,0.65), 0 0 50px rgba(59,130,246,0.35)',
            }}
          />
        )}

        <div className="relative z-10 flex flex-col sm:flex-row">
          <div className="flex-1 p-4 sm:p-6 md:p-7">
            <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
              <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-white/75 truncate">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">Tixora · {match.stageLabel}</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-white/75 border border-white/10 whitespace-nowrap shrink-0">
                {bookingRef}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3.5 flex-wrap mb-2.5">
              <TeamCrest teamId={match.homeTeam} size={34} />
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                {match.homeLabel ?? homeTeam.shortName}
              </span>
              <span className="text-xs font-medium text-white/45">vs</span>
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                {match.awayLabel ?? awayTeam.shortName}
              </span>
              <TeamCrest teamId={match.awayTeam} size={34} />
            </div>

            <p className="text-xs sm:text-[13px] text-white/65 mb-4 sm:mb-5">
              {match.displayDate} · {match.timeIST} · {venue.name}, {venue.city}
            </p>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-y-3 gap-x-3 pt-4 border-t border-white/12">
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">Gate</div>
                <div className="text-sm font-semibold text-white">{stand.gate}</div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">Stand</div>
                <div className="text-[13px] font-semibold text-white leading-tight">{stand.shortName}</div>
              </div>
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">Block</div>
                <div className="text-sm font-semibold text-white">{block.label.replace('Block ', '')}</div>
              </div>
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">Row</div>
                <div className="text-sm font-semibold text-white">{rowsText}</div>
              </div>
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">
                  Seat{sortedSeats.length > 1 ? 's' : ''}
                </div>
                <div className="text-sm font-semibold text-white">{seatsText}</div>
              </div>
              <div>
                <div className="text-[9.5px] uppercase tracking-wider text-white/45 mb-0.5">
                  {isComingSoon ? 'Est.' : 'Price'}
                </div>
                <div className="text-sm font-bold text-sky-300">{formatINR(totalPrice)}</div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-white/50">
              <span>{block.tier} Tier · {sortedSeats.length} {sortedSeats.length === 1 ? 'Ticket' : 'Tickets'}</span>
              <span className="truncate">{venue.transitTip.split('·')[0]}</span>
            </div>
          </div>

          <div className="relative flex sm:flex-col items-center justify-center">
            <div className="hidden sm:block w-5 h-5 rounded-full bg-[#07080d]/90 border border-white/12 -mt-2.5 shrink-0" />
            <div className="w-full sm:w-0 sm:flex-1 h-0 border-t sm:border-t-0 sm:border-l border-dashed border-white/20 mx-5 sm:mx-0 my-1 sm:my-2" />
            <div className="hidden sm:block w-5 h-5 rounded-full bg-[#07080d]/90 border border-white/12 -mb-2.5 shrink-0" />
          </div>

          <div className="w-full sm:w-[196px] shrink-0 p-4 sm:p-5 flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-3 text-center">
            <div className="text-left sm:text-center">
              <div className="text-[10px] font-medium uppercase tracking-wider text-white/55 mb-1.5">
                {isComingSoon ? 'Alert Pass' : sortedSeats.length === 1 ? 'Admit one' : `Admit ${sortedSeats.length}`}
              </div>

              <div className="relative inline-flex items-center justify-center w-[88px] h-[88px] sm:w-[112px] sm:h-[112px] rounded-2xl bg-white p-1.5 sm:p-2 shadow-xl overflow-hidden">
                {isComingSoon ? (
                  <div className="flex flex-col items-center justify-center text-slate-900 px-1">
                    <Bell className={`w-7 h-7 mb-1 ${alertSaved ? 'text-emerald-600' : 'text-amber-500'}`} />
                    <span className="text-[9px] font-bold uppercase tracking-tight leading-tight">
                      {alertSaved ? 'Alert Active' : 'Not Released'}
                    </span>
                  </div>
                ) : (
                  <>
                    <div
                      className={`transition-all duration-700 ${
                        unlocked ? 'blur-0 opacity-100 scale-100' : 'blur-[6px] opacity-35 scale-95'
                      }`}
                    >
                      <QRCodeSVG
                        value={redirectUrl}
                        size={96}
                        level="M"
                        fgColor="#0b1020"
                        bgColor="#ffffff"
                        className="w-[76px] h-[76px] sm:w-[96px] sm:h-[96px]"
                      />
                    </div>
                    {!unlocked && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/65 text-white px-2">
                        <Lock className="w-4 h-4 mb-1 text-white/80" />
                        <span className="text-[9px] leading-tight text-white/75 font-medium">
                          Slide below to unlock
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-center gap-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isComingSoon
                      ? alertSaved
                        ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                        : 'bg-amber-400'
                      : unlocked
                      ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                      : 'bg-amber-400'
                  }`}
                />
                <span className={unlocked && (!isComingSoon || alertSaved) ? 'text-emerald-300' : 'text-amber-200'}>
                  {isComingSoon
                    ? alertSaved
                      ? 'We will notify you'
                      : 'Awaiting release'
                    : unlocked
                    ? 'Ready for checkout'
                    : 'Awaiting slide'}
                </span>
              </div>
              <span className="text-[10px] text-white/45 leading-snug max-w-[140px]">
                {isComingSoon
                  ? `Partner: ${match.ticketPartnerName}`
                  : unlocked
                  ? `Saved & copied! Finish on ${match.ticketPartnerName}.`
                  : `Official partner: ${match.ticketPartnerName}`}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* BOTTOM ACTION DOCK */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.35 }}
        className="mt-5 w-full max-w-[520px] flex flex-col items-center gap-3 shrink-0"
      >
        {!unlocked ? (
          <div className="flex items-center gap-2.5 w-full">
            <button
              onClick={onBack}
              className="glass-pill w-14 h-14 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition shrink-0 cursor-pointer"
              aria-label="Back to seat view"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div
              ref={trackRef}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                if ((e.clientX - rect.left) / rect.width > 0.78) triggerUnlock();
              }}
              className="relative flex-1 h-14 rounded-full glass-pill p-1 flex items-center select-none touch-none overflow-hidden"
            >
              <div
                className="absolute inset-y-1 left-1 rounded-full pointer-events-none transition-[width] duration-75"
                style={{
                  width: `calc(${Math.max(0, sliderProgress) * 100}% + ${52 * (1 - sliderProgress)}px)`,
                  background: isComingSoon
                    ? 'linear-gradient(90deg, rgba(217,119,6,0.45), rgba(251,191,36,0.58))'
                    : 'linear-gradient(90deg, rgba(37,99,235,0.45), rgba(96,165,250,0.6))',
                  opacity: sliderProgress > 0.02 ? 1 : 0,
                }}
              />
              <div
                className="absolute inset-0 flex items-center justify-center pointer-events-none text-sm font-semibold text-white/85 gap-1.5"
                style={{ opacity: Math.max(0, 1 - sliderProgress * 1.45) }}
              >
                <span className="ml-6">
                  {isComingSoon ? 'Slide to get release alert' : 'Slide to book'}
                </span>
                <span className={`inline-flex tracking-tighter text-xs ${isComingSoon ? 'text-amber-300' : 'text-sky-300'}`}>
                  <span className="chevron-pulse-1">&rsaquo;</span>
                  <span className="chevron-pulse-2">&rsaquo;</span>
                  <span className="chevron-pulse-3">&rsaquo;</span>
                </span>
              </div>
              <div
                role="slider"
                tabIndex={0}
                aria-label={isComingSoon ? 'Slide to set release alert' : 'Slide to unlock checkout link'}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(sliderProgress * 100)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') triggerUnlock();
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragging(true);
                }}
                style={{ transform: `translateX(calc(${sliderProgress} * (100% - 52px)))` }}
                className="relative z-10 w-full h-12 pointer-events-none"
              >
                <div className="pointer-events-auto w-[52px] h-12 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-[0_6px_22px_rgba(255,255,255,0.45)] cursor-grab active:cursor-grabbing active:scale-95 transition-transform">
                  {isComingSoon ? <Bell className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                </div>
              </div>
            </div>
          </div>
        ) : isComingSoon ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full glass-panel rounded-3xl p-4 sm:p-5 flex flex-col gap-3"
          >
            {alertSaved ? (
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-emerald-500/12 border border-emerald-400/30">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <div className="font-semibold text-emerald-200">You&rsquo;re on the Tixora release list!</div>
                  <p className="text-white/70 mt-0.5">
                    Saved locally for <span className="text-white font-medium">{contact}</span> with your preferred seats ({stand.shortName} · {block.label}). View alerts anytime from the bell icon in the header.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveAlertSubmit} className="flex flex-col gap-2.5">
                <div className="flex items-start gap-2.5">
                  <Bell className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="font-semibold text-white">Tickets are not yet released</div>
                    <p className="text-white/60 mt-0.5 leading-snug">
                      {match.statusNote ??
                        'Enter your email or mobile number and we will notify you when official tickets open.'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Email or mobile number"
                    className="flex-1 h-11 px-3.5 rounded-xl bg-white/8 border border-white/15 text-xs sm:text-sm text-white placeholder:text-white/40 outline-none focus:border-amber-400/70"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm whitespace-nowrap transition cursor-pointer"
                  >
                    Notify Me
                  </button>
                </div>
                {contactErr && <p className="text-[11px] text-rose-300">{contactErr}</p>}
              </form>
            )}

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={copySummary}
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                onClick={() => downloadICS(match, stand, block, sortedSeats)}
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>Calendar</span>
              </button>
              <a
                href={match.fallbackPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <span>Official</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            </div>
            <div className="flex items-center justify-between text-[10.5px] text-white/45 pt-0.5">
              <button onClick={onBack} className="hover:text-white underline underline-offset-2 cursor-pointer">
                Change seats
              </button>
              <span>Alerts stored locally in this browser</span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full glass-panel rounded-3xl p-4 flex flex-col gap-3"
          >
            <a
              href={redirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-electric w-full py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 text-sm sm:text-[15px] font-semibold text-white cursor-pointer"
            >
              <span>Proceed to {match.ticketPartnerName} Official Checkout</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={copySummary}
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                onClick={() => downloadICS(match, stand, block, sortedSeats)}
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Calendar</span>
              </button>
              <a
                href={match.fallbackPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-2 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-[11px] sm:text-xs font-medium text-white/90 inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer"
              >
                <span>Portal</span>
                <ExternalLink className="w-3 h-3 opacity-75 shrink-0" />
              </a>
            </div>

            <div className="flex items-start justify-between gap-3 pt-1">
              <button
                onClick={onBack}
                className="text-[11px] text-white/55 hover:text-white transition underline underline-offset-2 shrink-0 cursor-pointer"
              >
                Change seats
              </button>
              <p className="text-[10.5px] leading-snug text-white/50 text-right">
                Opened the direct match page on{' '}
                <span className="text-white/75 font-medium">{match.ticketPartnerName}</span>. Selection copied to clipboard &amp; saved in My Hub.
              </p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
