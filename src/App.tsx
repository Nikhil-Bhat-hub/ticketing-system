import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  Info,
  MapPin,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  ALL_MATCHES,
  BCCI_PORTAL_URL,
  computeSeatGridForBlock,
  DISTRICT_URL,
  formatINR,
  getVenueStands,
  IPL_PORTAL_URL,
  TEAMS,
  VENUES,
  WPL_OFFICIAL_URL,
  WPL_PORTAL_URL,
  type BlockConfig,
  type CricketMatch,
  type SavedAlert,
  type SavedPass,
  type SeatData,
  type StandConfig,
  type TournamentId,
} from './data/tixoraData';
import {
  StadiumScene,
  type BookingStage,
  type ProjectedLabel,
} from './components/StadiumScene';
import { MatchCarousel } from './components/MatchCarousel';
import { HolographicTicket } from './components/HolographicTicket';
import { NotifyDrawer } from './components/NotifyDrawer';
import { TixoraHome } from './components/TixoraHome';
import { ExplorePage } from './components/ExplorePage';
import { IndoorArenaScene } from './components/IndoorArenaScene';
import { CinemaScene } from './components/CinemaScene';
import { AuthModal, type TixoraUser } from './components/AuthModal';
import { TeamCrest } from './components/TeamCrest';
import type { EventCategory, LiveEvent } from './data/liveEventsData';
import type { MovieItem } from './data/moviesData';

const MAX_SEATS = 6;
const ALERTS_STORAGE_KEY = 'tixora_saved_alerts_v1';
const PASSES_STORAGE_KEY = 'tixora_saved_passes_v1';
const USER_STORAGE_KEY = 'tixora_user_v1';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [view, setView] = useState<'home' | 'explore' | 'explorer' | 'arena3d' | 'cinema3d'>('home');
  const [exploreCategory, setExploreCategory] = useState<'all' | EventCategory>('all');
  const [activeTournament, setActiveTournament] = useState<TournamentId>('wpl');
  const [activeArenaEvent, setActiveArenaEvent] = useState<LiveEvent | null>(null);
  const [activeMovie, setActiveMovie] = useState<MovieItem | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState<TixoraUser | null>(() => loadFromStorage(USER_STORAGE_KEY, null));

  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, [user]);
  const [selectedMatch, setSelectedMatch] = useState<CricketMatch>(ALL_MATCHES[0]);
  const [stage, setStage] = useState<BookingStage>('MATCH_SELECT');
  const [selectedStandId, setSelectedStandId] = useState<string | null>(null);
  const [hoveredStandId, setHoveredStandId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);

  const [infoOpen, setInfoOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [quickNotifyMatch, setQuickNotifyMatch] = useState<CricketMatch | null>(null);
  const [quickNotifyEvent, setQuickNotifyEvent] = useState<LiveEvent | null>(null);
  const [quickNotifyMovie, setQuickNotifyMovie] = useState<MovieItem | null>(null);

  const [alerts, setAlerts] = useState<SavedAlert[]>(() => loadFromStorage(ALERTS_STORAGE_KEY, []));
  const [passes, setPasses] = useState<SavedPass[]>(() => loadFromStorage(PASSES_STORAGE_KEY, []));

  useEffect(() => {
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // ignore storage errors
    }
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(PASSES_STORAGE_KEY, JSON.stringify(passes));
    } catch {
      // ignore storage errors
    }
  }, [passes]);

  const savedAlertMatchIds = useMemo(() => new Set(alerts.map((a) => a.matchId)), [alerts]);
  const activeAlert = useMemo(
    () => alerts.find((a) => a.matchId === selectedMatch.id),
    [alerts, selectedMatch.id]
  );

  const handleSaveAlert = useCallback((newAlert: SavedAlert) => {
    setAlerts((prev) => [newAlert, ...prev.filter((a) => a.matchId !== newAlert.matchId)]);
  }, []);

  const handleDeleteAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleSavePass = useCallback((newPass: SavedPass) => {
    setPasses((prev) => [newPass, ...prev.filter((p) => p.bookingRef !== newPass.bookingRef)].slice(0, 20));
  }, []);

  const handleDeletePass = useCallback((ref: string) => {
    setPasses((prev) => prev.filter((p) => p.bookingRef !== ref));
  }, []);

  const [projectedLabels, setProjectedLabels] = useState<{
    stands: ProjectedLabel[];
    blocks: ProjectedLabel[];
  }>({ stands: [], blocks: [] });

  const venue = VENUES[selectedMatch.venueId];
  const homeTeam = TEAMS[selectedMatch.homeTeam];
  const awayTeam = TEAMS[selectedMatch.awayTeam];

  const stands = useMemo(
    () => getVenueStands(selectedMatch.venueId, selectedMatch),
    [selectedMatch]
  );

  const selectedStand = useMemo(
    () => stands.find((s) => s.id === selectedStandId) ?? null,
    [stands, selectedStandId]
  );

  const selectedBlock = useMemo(
    () => selectedStand?.blocks.find((b) => b.id === selectedBlockId) ?? null,
    [selectedStand, selectedBlockId]
  );

  const seatsForBlock = useMemo(() => {
    if (!selectedStand || !selectedBlock) return [];
    return computeSeatGridForBlock(selectedStand, selectedBlock, selectedMatch);
  }, [selectedStand, selectedBlock, selectedMatch]);

  const blockAvailability = useMemo(() => {
    const map = new Map<string, number>();
    if (!selectedStand) return map;
    selectedStand.blocks.forEach((b) => {
      const list = computeSeatGridForBlock(selectedStand, b, selectedMatch);
      map.set(b.id, list.filter((s) => s.status === 'available').length);
    });
    return map;
  }, [selectedStand, selectedMatch]);

  const selectedSeats = useMemo(
    () => seatsForBlock.filter((s) => selectedSeatIds.includes(s.id)),
    [seatsForBlock, selectedSeatIds]
  );

  const totalPrice = useMemo(
    () => selectedSeats.reduce((acc, s) => acc + s.price, 0),
    [selectedSeats]
  );

  const adjacentBlocks = useMemo(() => {
    if (!selectedStand || !selectedBlock) return { prev: null, next: null };
    const idx = selectedStand.blocks.findIndex((b) => b.id === selectedBlock.id);
    return {
      prev: idx > 0 ? selectedStand.blocks[idx - 1] : null,
      next: idx >= 0 && idx < selectedStand.blocks.length - 1 ? selectedStand.blocks[idx + 1] : null,
    };
  }, [selectedStand, selectedBlock]);

  const handleSelectMatch = useCallback((match: CricketMatch) => {
    setSelectedMatch(match);
    setActiveTournament(match.tournament);
    setSelectedStandId(null);
    setSelectedBlockId(null);
    setSelectedSeatIds([]);
  }, []);

  const handleSelectStand = useCallback((stand: StandConfig) => {
    setSelectedStandId(stand.id);
    setSelectedBlockId(null);
    setSelectedSeatIds([]);
    setHoveredStandId(null);
    setStage('BLOCK_SELECT');
  }, []);

  const handleSelectBlock = useCallback((block: BlockConfig) => {
    setSelectedBlockId(block.id);
    setSelectedSeatIds([]);
    setHoveredBlockId(null);
    setStage('SEAT_SELECT');
  }, []);

  const handleToggleSeat = useCallback((seat: SeatData) => {
    if (seat.status !== 'available') return;
    setSelectedSeatIds((prev) => {
      if (prev.includes(seat.id)) return prev.filter((id) => id !== seat.id);
      if (prev.length >= MAX_SEATS) return prev;
      return [...prev, seat.id];
    });
  }, []);

  const handleAutoPickTwo = useCallback(() => {
    const avail = seatsForBlock.filter((s) => s.status === 'available');
    for (let i = 0; i < avail.length - 1; i++) {
      const a = avail[i];
      const b = avail[i + 1];
      if (a.row === b.row && b.seatNumber === a.seatNumber + 1) {
        setSelectedSeatIds([a.id, b.id]);
        return;
      }
    }
    if (avail.length > 0) setSelectedSeatIds(avail.slice(0, 2).map((s) => s.id));
  }, [seatsForBlock]);

  const handleBack = () => {
    if (stage === 'STAND_SELECT') setStage('MATCH_SELECT');
    else if (stage === 'BLOCK_SELECT') {
      setSelectedBlockId(null);
      setStage('STAND_SELECT');
    } else if (stage === 'SEAT_SELECT') {
      setSelectedSeatIds([]);
      setStage('BLOCK_SELECT');
    } else if (stage === 'SEAT_VIEW') setStage('SEAT_SELECT');
    else if (stage === 'TICKET_CONFIRM') setStage('SEAT_VIEW');
  };

  const handleEnterExplorer = useCallback(
    (tournament?: TournamentId, match?: CricketMatch) => {
      if (match) {
        setSelectedMatch(match);
        setActiveTournament(match.tournament);
      } else if (tournament) {
        setActiveTournament(tournament);
        const first = ALL_MATCHES.find((m) => m.tournament === tournament);
        if (first) setSelectedMatch(first);
      }
      setSelectedStandId(null);
      setSelectedBlockId(null);
      setSelectedSeatIds([]);
      setStage('MATCH_SELECT');
      setView('explorer');
    },
    []
  );

  const resetToHome = () => {
    setStage('MATCH_SELECT');
    setSelectedStandId(null);
    setSelectedBlockId(null);
    setSelectedSeatIds([]);
    setView('home');
  };

  const rowSeatSummary = useMemo(() => {
    if (selectedSeats.length === 0) return '';
    const sorted = [...selectedSeats].sort((a, b) =>
      a.row !== b.row ? a.row - b.row : a.seatNumber - b.seatNumber
    );
    const rows = Array.from(new Set(sorted.map((s) => s.row)));
    return `Row ${rows.join(', ')} · Seat${sorted.length > 1 ? 's' : ''} ${sorted
      .map((s) => s.seatNumber)
      .join(', ')}`;
  }, [selectedSeats]);

  const hoveredStand = stands.find((s) => s.id === hoveredStandId) ?? null;
  const hubBadgeCount = alerts.length + passes.length;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07080d] text-white">
      {/* FULL-SCREEN INTERACTIVE 3D STADIUM (stays alive as ambient dusk canvas behind Home too!) */}
      <StadiumScene
        match={selectedMatch}
        stage={view === 'explorer' ? stage : 'MATCH_SELECT'}
        stands={stands}
        selectedStand={selectedStand}
        hoveredStandId={hoveredStandId}
        selectedBlock={selectedBlock}
        hoveredBlockId={hoveredBlockId}
        seatsForBlock={seatsForBlock}
        selectedSeatIds={selectedSeatIds}
        hoveredSeatId={hoveredSeatId}
        onHoverStand={setHoveredStandId}
        onSelectStand={handleSelectStand}
        onHoverBlock={setHoveredBlockId}
        onSelectBlock={handleSelectBlock}
        onHoverSeat={setHoveredSeatId}
        onToggleSeat={handleToggleSeat}
        onProjectedLabels={setProjectedLabels}
      />

      {/* TIXORA LANDING HOME PAGE */}
      <AnimatePresence>
        {view === 'home' && (
          <motion.div
            key="tixora-home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <TixoraHome
              user={user}
              onOpenAuth={() => setAuthOpen(true)}
              onLogout={() => setUser(null)}
              onExploreCategory={(cat) => {
                setExploreCategory(cat);
                setView('explore');
              }}
              onEnter3DSports={() => handleEnterExplorer('wpl')}
              onOpenHub={() => setHubOpen(true)}
              onOpenInfo={() => setInfoOpen(true)}
              hubCount={hubBadgeCount}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTIONED EXPLORE ALL EVENTS PAGE */}
      <AnimatePresence>
        {view === 'explore' && (
          <motion.div
            key="tixora-explore"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <ExplorePage
              user={user}
              onOpenAuth={() => setAuthOpen(true)}
              onLogout={() => setUser(null)}
              initialCategory={exploreCategory}
              onBackHome={() => setView('home')}
              onOpen3DMatch={(m) => handleEnterExplorer(m.tournament, m)}
              onOpen3DArena={(ev) => {
                setActiveArenaEvent(ev);
                setView('arena3d');
              }}
              onOpen3DCinema={(mv) => {
                setActiveMovie(mv);
                setView('cinema3d');
              }}
              onQuickNotifyMatch={(m) => setQuickNotifyMatch(m)}
              onQuickNotifyEvent={(ev) => setQuickNotifyEvent(ev)}
              onQuickNotifyMovie={(mv) => setQuickNotifyMovie(mv)}
              onOpenHub={() => setHubOpen(true)}
              onOpenInfo={() => setInfoOpen(true)}
              hubCount={hubBadgeCount}
              savedAlertMatchIds={savedAlertMatchIds}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D INDOOR ARENA / CONCERT / COMEDY VIEW */}
      <AnimatePresence>
        {view === 'arena3d' && activeArenaEvent && (
          <IndoorArenaScene
            event={activeArenaEvent}
            onBack={() => setView('explore')}
            onNotify={(ev) => setQuickNotifyEvent(ev)}
          />
        )}
      </AnimatePresence>

      {/* 3D REAL INDIAN THEATER VIEW (6 Unique Architectural Halls) */}
      <AnimatePresence>
        {view === 'cinema3d' && activeMovie && (
          <CinemaScene
            movie={activeMovie}
            onBack={() => setView('explore')}
            onNotify={(mv) => setQuickNotifyMovie(mv)}
          />
        )}
      </AnimatePresence>

      {/* Soft cinematic vignette */}
      {view === 'explorer' && (
        <div
          className="fixed inset-0 pointer-events-none z-10"
          style={{
            background: 'radial-gradient(ellipse at center, transparent 48%, rgba(5,6,11,0.58) 100%)',
          }}
        />
      )}

      {/* TOP EDITORIAL HEADER BAR (Explorer Mode) */}
      {view === 'explorer' && (
      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-7 safe-top flex items-center justify-between pointer-events-none">
        <button
          onClick={resetToHome}
          className="pointer-events-auto flex items-center gap-2.5 group cursor-pointer"
          title="Return to Tixora home"
        >
          <span className="font-display font-bold text-xl sm:text-2xl tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            Tix<span className="text-sky-400">ora</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full glass-panel text-[11px] font-medium text-white/85">
            <MapPin className="w-3 h-3 text-sky-400" />
            <span>{venue.shortName}</span>
          </span>
        </button>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel text-[11px] text-white/80">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                selectedMatch.ticketStatus === 'live'
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : 'bg-amber-400 shadow-[0_0_8px_#fbbf24]'
              }`}
            />
            <span>
              {selectedMatch.tournament === 'wpl'
                ? 'WPL 2027 · Tickets Live'
                : selectedMatch.tournament === 'ipl'
                ? 'IPL 2027 · Window Confirmed'
                : selectedMatch.ticketStatus === 'live'
                ? 'Team India · Tickets Live'
                : 'Team India · BGT Soon'}
            </span>
          </div>

          <button
            onClick={() => setHubOpen(true)}
            className="relative glass-panel h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-white hover:bg-white/12 transition cursor-pointer"
            aria-label="My alerts and saved passes"
          >
            <Bell className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">My Hub</span>
            {hubBadgeCount > 0 && (
              <span className="min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold inline-flex items-center justify-center">
                {hubBadgeCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setInfoOpen(true)}
            className="glass-panel w-9 h-9 sm:w-auto sm:px-3 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-white/85 hover:text-white hover:bg-white/12 transition cursor-pointer"
            aria-label="Official ticketing info"
          >
            <Info className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden sm:inline">Info</span>
          </button>
        </div>
      </header>
      )}

      {/* FLOATING 3D STAND LABELS */}
      {view === 'explorer' && stage === 'STAND_SELECT' && (
        <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
          {projectedLabels.stands.map((proj) => {
            if (!proj.visible) return null;
            const stand = stands.find((s) => s.id === proj.id);
            if (!stand) return null;
            const isHovered = hoveredStandId === stand.id;
            return (
              <button
                key={stand.id}
                onMouseEnter={() => setHoveredStandId(stand.id)}
                onMouseLeave={() => setHoveredStandId(null)}
                onClick={() => handleSelectStand(stand)}
                style={{ position: 'absolute', left: `${proj.x}px`, top: `${proj.y}px` }}
                className={`label-3d pointer-events-auto rounded-lg sm:rounded-xl px-1.5 sm:px-2.5 py-1 sm:py-1.5 text-center transition-all duration-150 cursor-pointer border ${
                  isHovered
                    ? 'bg-blue-600/90 border-sky-300/80 shadow-[0_0_24px_rgba(59,130,246,0.65)] scale-105'
                    : 'bg-slate-950/76 border-white/15 backdrop-blur-md hover:border-sky-400/60'
                }`}
              >
                <div className="text-[9px] sm:text-[11px] font-semibold text-white whitespace-nowrap leading-tight">
                  {stand.shortName}
                </div>
                <div className="text-[8px] sm:text-[9.5px] text-white/70 whitespace-nowrap leading-tight mt-0.5">
                  {formatINR(stand.priceMin)}–{formatINR(stand.priceMax)}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* FLOATING 3D BLOCK LABELS */}
      {view === 'explorer' && stage === 'BLOCK_SELECT' && selectedStand && (
        <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
          {projectedLabels.blocks.map((proj) => {
            if (!proj.visible) return null;
            const block = selectedStand.blocks.find((b) => b.id === proj.id);
            if (!block) return null;
            const isHovered = hoveredBlockId === block.id;
            const openCount = blockAvailability.get(block.id) ?? 0;
            return (
              <button
                key={block.id}
                onMouseEnter={() => setHoveredBlockId(block.id)}
                onMouseLeave={() => setHoveredBlockId(null)}
                onClick={() => handleSelectBlock(block)}
                style={{ position: 'absolute', left: `${proj.x}px`, top: `${proj.y}px` }}
                className={`label-3d pointer-events-auto rounded-lg sm:rounded-xl px-2 sm:px-3 py-1 sm:py-1.5 text-center transition-all duration-150 cursor-pointer border ${
                  isHovered
                    ? 'bg-blue-600/95 border-sky-300 shadow-[0_0_26px_rgba(59,130,246,0.7)] scale-105'
                    : 'bg-slate-950/78 border-white/16 backdrop-blur-md hover:border-sky-400/70'
                }`}
              >
                <div className="text-[9.5px] sm:text-xs font-semibold text-white whitespace-nowrap leading-tight">
                  {block.label.replace('Block ', '')}
                </div>
                <div className="text-[8.5px] sm:text-[10px] text-white/75 whitespace-nowrap leading-tight mt-0.5">
                  {formatINR(block.price)} ·{' '}
                  <span className={openCount < 15 ? 'text-amber-300' : 'text-emerald-300'}>
                    {openCount} left
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* SIDE ADJACENT BLOCK ARROWS */}
      {view === 'explorer' && stage === 'SEAT_SELECT' && (
        <>
          {adjacentBlocks.prev && (
            <button
              onClick={() => handleSelectBlock(adjacentBlocks.prev!)}
              className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 glass-pill rounded-full px-3 py-2 flex items-center gap-1.5 text-xs hover:bg-white/12 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-white/80" />
              <div className="hidden sm:block text-left leading-tight">
                <div className="font-semibold text-white">{adjacentBlocks.prev.label}</div>
                <div className="text-[10px] text-white/55">{formatINR(adjacentBlocks.prev.price)}</div>
              </div>
            </button>
          )}
          {adjacentBlocks.next && (
            <button
              onClick={() => handleSelectBlock(adjacentBlocks.next!)}
              className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 glass-pill rounded-full px-3 py-2 flex items-center gap-1.5 text-xs hover:bg-white/12 transition cursor-pointer"
            >
              <div className="hidden sm:block text-right leading-tight">
                <div className="font-semibold text-white">{adjacentBlocks.next.label}</div>
                <div className="text-[10px] text-white/55">{formatINR(adjacentBlocks.next.price)}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/80" />
            </button>
          )}
        </>
      )}

      {/* STAGE 1: MATCH CAROUSEL */}
      {view === 'explorer' && stage === 'MATCH_SELECT' && (
        <MatchCarousel
          matches={ALL_MATCHES}
          activeTournament={activeTournament}
          onChangeTournament={setActiveTournament}
          selectedMatch={selectedMatch}
          onSelectMatch={handleSelectMatch}
          onGetTickets={() => setStage('STAND_SELECT')}
          onQuickNotify={(m) => setQuickNotifyMatch(m)}
          savedAlertMatchIds={savedAlertMatchIds}
        />
      )}

      {/* STAGE 2: STAND SELECT PILL */}
      <AnimatePresence>
        {stage === 'STAND_SELECT' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 inset-x-0 z-20 flex flex-col items-center gap-2 px-4 safe-bottom pointer-events-none"
          >
            {hoveredStand && (
              <div className="px-3 py-1 rounded-full glass-panel text-[11px] text-sky-200 font-medium">
                {hoveredStand.name} · {hoveredStand.tierLabel} · {formatINR(hoveredStand.priceMin)}–
                {formatINR(hoveredStand.priceMax)}
              </div>
            )}
            <div className="pointer-events-auto glass-pill rounded-full p-1.5 pr-5 flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                aria-label="Back to matches"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center -space-x-1.5">
                <TeamCrest teamId={selectedMatch.homeTeam} size={28} />
                <TeamCrest teamId={selectedMatch.awayTeam} size={28} />
              </div>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-semibold text-white">
                  {selectedMatch.homeLabel ?? homeTeam.shortName} vs{' '}
                  {selectedMatch.awayLabel ?? awayTeam.shortName}
                </div>
                <div className="text-[10.5px] text-white/55">
                  Tap any glowing stand · {venue.city}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3: BLOCK SELECT PILL */}
      <AnimatePresence>
        {stage === 'BLOCK_SELECT' && selectedStand && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 inset-x-0 z-20 flex flex-col items-center gap-2 px-4 safe-bottom pointer-events-none"
          >
            <div className="pointer-events-auto glass-pill rounded-full p-1.5 pr-5 flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                aria-label="Back to stands"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="leading-tight">
                <div className="text-xs sm:text-sm font-semibold text-white">{selectedStand.name}</div>
                <div className="text-[10.5px] text-white/55">
                  {selectedStand.tierLabel} · {formatINR(selectedStand.priceMin)}–
                  {formatINR(selectedStand.priceMax)} · Tap a block
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 4: SEAT SELECT LEGEND + BOTTOM BAR */}
      <AnimatePresence>
        {stage === 'SEAT_SELECT' && selectedStand && selectedBlock && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-0 inset-x-0 z-20 flex flex-col items-center gap-2.5 px-3 sm:px-4 safe-bottom pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 px-3.5 py-1.5 rounded-full glass-panel text-[10.5px] sm:text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#526b96]" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#232732] border border-white/15" />
                Taken
              </span>
              <span className="text-white/45">
                {selectedSeats.length} / {MAX_SEATS} seats
              </span>
              {selectedSeats.length === 0 && (
                <button
                  onClick={handleAutoPickTwo}
                  className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 font-medium cursor-pointer"
                >
                  <Wand2 className="w-3 h-3" />
                  Auto-pick 2
                </button>
              )}
            </div>

            <div className="pointer-events-auto glass-pill rounded-full p-1.5 pl-2 pr-2 flex items-center gap-2.5 sm:gap-4 max-w-full shadow-2xl">
              <button
                onClick={handleBack}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition cursor-pointer"
                aria-label="Back to blocks"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="leading-tight min-w-0 pr-1">
                <div className="text-xs sm:text-sm font-semibold text-white truncate">
                  {selectedBlock.label}
                </div>
                <div className="text-[10.5px] text-white/55 truncate">
                  {selectedSeats.length > 0
                    ? rowSeatSummary
                    : `${selectedBlock.tier} · ${formatINR(selectedBlock.price)}/seat`}
                </div>
              </div>

              {selectedSeats.length > 0 ? (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedSeatIds([])}
                    className="hidden sm:inline-flex text-[11px] font-medium text-white/55 hover:text-white px-2 py-1 transition cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => setStage('SEAT_VIEW')}
                    className="btn-electric h-10 px-4 sm:px-5 rounded-full inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View from seats · {formatINR(totalPrice)}</span>
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-white/45 pr-3 shrink-0 hidden sm:inline">
                  Tap blue seats above
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 5: FIRST-PERSON SEAT POV */}
      <AnimatePresence>
        {stage === 'SEAT_VIEW' && selectedStand && selectedBlock && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="fixed top-16 sm:top-20 inset-x-0 z-20 flex justify-center pointer-events-none px-4"
            >
              <div className="px-3.5 py-1.5 rounded-full glass-panel text-[11px] text-white/80 inline-flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-sky-300" />
                <span>Drag anywhere to look around from your seats</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-0 inset-x-0 z-20 flex justify-center px-4 safe-bottom pointer-events-none"
            >
              <div className="pointer-events-auto glass-pill rounded-full p-1.5 pr-2 flex items-center gap-3 sm:gap-5 max-w-full shadow-2xl">
                <button
                  onClick={handleBack}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0 transition cursor-pointer"
                  aria-label="Back to seat selection"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="leading-tight min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-white">Seat view</div>
                  <div className="text-[10.5px] text-white/55 truncate">
                    {selectedBlock.label} · {rowSeatSummary}
                  </div>
                </div>
                <button
                  onClick={() => setStage('TICKET_CONFIRM')}
                  className="btn-electric h-10 px-5 sm:px-6 rounded-full inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white shrink-0 cursor-pointer"
                >
                  <span>
                    {selectedMatch.ticketStatus === 'coming_soon' ? 'Notify me' : 'Confirm'}
                  </span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* STAGE 6: HOLOGRAPHIC TICKET PASS OR NOTIFY ME PASS */}
      <AnimatePresence>
        {stage === 'TICKET_CONFIRM' && selectedStand && selectedBlock && selectedSeats.length > 0 && (
          <HolographicTicket
            match={selectedMatch}
            stand={selectedStand}
            block={selectedBlock}
            selectedSeats={selectedSeats}
            onBack={handleBack}
            onSavePass={handleSavePass}
            onSaveAlert={handleSaveAlert}
            existingAlert={activeAlert}
          />
        )}
      </AnimatePresence>

      {/* AUTH SIGN-IN MODAL */}
      <AnimatePresence>
        {authOpen && (
          <AuthModal
            onClose={() => setAuthOpen(false)}
            onLogin={(u) => setUser(u)}
          />
        )}
      </AnimatePresence>

      {/* QUICK NOTIFY MODAL OR MY HUB DRAWER */}
      <AnimatePresence>
        {(hubOpen || quickNotifyMatch || quickNotifyEvent || quickNotifyMovie) && (
          <NotifyDrawer
            mode={quickNotifyMatch || quickNotifyEvent || quickNotifyMovie ? 'quick-alert' : 'hub'}
            quickMatch={quickNotifyMatch}
            quickEvent={quickNotifyEvent}
            quickMovie={quickNotifyMovie}
            defaultContact={user?.email ?? ''}
            alerts={alerts}
            passes={passes}
            onClose={() => {
              setHubOpen(false);
              setQuickNotifyMatch(null);
              setQuickNotifyEvent(null);
              setQuickNotifyMovie(null);
            }}
            onSaveAlert={handleSaveAlert}
            onDeleteAlert={handleDeleteAlert}
            onDeletePass={handleDeletePass}
          />
        )}
      </AnimatePresence>

      {/* OFFICIAL TOURNAMENTS INFO MODAL */}
      <AnimatePresence>
        {infoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoOpen(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-3xl max-w-md w-full p-6 relative max-h-[85vh] overflow-y-auto"
            >
              <button
                onClick={() => setInfoOpen(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="font-display font-bold text-xl text-white mb-1">
                Tix<span className="text-sky-400">ora</span> · 2027 Cricket Guide
              </div>
              <p className="text-xs text-white/60 mb-4">
                Interactive 3D Stadium Previews · Verified Official Schedules
              </p>

              <div className="space-y-3 text-xs text-white/75 leading-relaxed">
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="font-semibold text-emerald-300 mb-1">● TATA WPL 2027 (₹99 / ₹149 / ₹299)</div>
                  <p>
                    Jan 14 – Feb 7, 2027 · Matches 1–20 live on <strong>thumpN</strong> across BCA
                    Stadium (Vadodara) &amp; Wankhede Stadium (Mumbai). Eliminator &amp; Final are
                    not yet listed on thumpN (marked Notify Me).
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="font-semibold text-sky-300 mb-1">● Team India Home Season 2027</div>
                  <p>
                    <strong>IND vs ZIM ODIs:</strong> 1st ODI Kolkata (<strong>₹500–₹1,500</strong>, Live on District),
                    2nd ODI Hyderabad (<strong>Soon</strong>), 3rd ODI Mumbai (<strong>₹600–₹2,030</strong>, Live on District).<br />
                    <strong>IND vs AUS 5-Test BGT (Soon):</strong> Typical Test slabs ₹100–₹1,000/day across Nagpur, Chennai, Guwahati, Ranchi &amp; Ahmedabad.
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <div className="font-semibold text-amber-300 mb-1">● TATA IPL 2027 (Not Yet Released)</div>
                  <p>
                    Window confirmed: <strong>Mar 27 – May 30, 2027</strong> (74 matches, 10 teams).
                    Fixtures &amp; official prices are not yet published by BCCI (estimated ₹800–₹3,500 league, ₹1,500–₹6,000 final). Set release alerts
                    with <strong>Notify Me</strong>!
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-white/60">
                  Individual 3D seat availability is indicative for sightline preview. Live seat
                  lock and final payments happen exclusively on official ticketing partner sites.
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <a
                    href={WPL_OFFICIAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-electric py-2.5 rounded-xl text-center font-semibold text-white inline-flex items-center justify-center gap-1"
                  >
                    <span>thumpN (WPL)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={DISTRICT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/12 text-center font-semibold text-white inline-flex items-center justify-center gap-1 transition"
                  >
                    <span>District (IND)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={IPL_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-center text-[11px] font-medium text-white/85 inline-flex items-center justify-center gap-1 transition"
                  >
                    <span>iplt20.com</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                  <a
                    href={BCCI_PORTAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-center text-[11px] font-medium text-white/85 inline-flex items-center justify-center gap-1 transition"
                  >
                    <span>bcci.tv</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                </div>
                <a
                  href={WPL_PORTAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-[10.5px] text-white/45 hover:text-white/80 underline underline-offset-2"
                >
                  Official WPL Portal: wplt20.com
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
