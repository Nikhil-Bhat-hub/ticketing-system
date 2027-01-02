import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Bell, ChevronLeft, ExternalLink, Eye, Sparkles } from 'lucide-react';
import { formatINR } from '../data/tixoraData';
import { REAL_THEATERS, type MovieItem, type RealTheater } from '../data/moviesData';

interface CinemaSeat {
  id: string;
  row: number;
  col: number;
  label: string;
  tier: 'Front' | 'Middle' | 'Prime / Balcony' | 'Recliner';
  price: number;
  taken: boolean;
  x: number;
  y: number;
  z: number;
}

interface CinemaSceneProps {
  movie: MovieItem;
  initialTheater?: RealTheater;
  onBack: () => void;
  onNotify: (movie: MovieItem) => void;
}

function createMovieScreenTexture(movie: MovieItem, theater: RealTheater): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, movie.accentFrom);
  g.addColorStop(0.55, '#0b0e18');
  g.addColorStop(1, movie.accentTo);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle cinema glow vignette
  const rad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.56);
  rad.addColorStop(0, 'rgba(255,255,255,0.16)');
  rad.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(theater.screenLabel, w / 2, 108);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 72px Inter, sans-serif';
  ctx.fillText(movie.title.toUpperCase(), w / 2, 260);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText(`${movie.tagline}  ·  ${movie.rating}`, w / 2, 336);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText(`${theater.shortName} · ${theater.city} · ${theater.soundSystem}`, w / 2, 406);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const CinemaScene: React.FC<CinemaSceneProps> = ({
  movie,
  initialTheater,
  onBack,
  onNotify,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [theater, setTheater] = useState<RealTheater>(initialTheater ?? REAL_THEATERS[0]);
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'select' | 'pov'>('select');

  const seats = useMemo<CinemaSeat[]>(() => {
    const out: CinemaSeat[] = [];
    const totalW = Math.min(24, theater.seatsPerRow * (theater.id === 'inox-insignia-delhi' ? 1.55 : 0.96));
    const stepZ = theater.id === 'inox-insignia-delhi' ? 2.1 : theater.id === 'pvr-imax-mumbai' ? 1.28 : 1.18;
    const riseY = theater.id === 'pvr-imax-mumbai' ? 0.56 : theater.id === 'prasads-pcx' ? 0.48 : theater.id === 'raj-mandir' ? 0.34 : 0.38;

    for (let r = 0; r < theater.rows; r++) {
      const rowNum = r + 1;
      const isBalconyRow = theater.hasBalcony && r >= Math.floor(theater.rows * 0.68);
      const isRecliner = theater.reclinerRows.includes(rowNum);
      const tier: CinemaSeat['tier'] = isRecliner
        ? 'Recliner'
        : isBalconyRow
        ? 'Prime / Balcony'
        : r < Math.floor(theater.rows * 0.32)
        ? 'Front'
        : 'Middle';
      const price =
        tier === 'Recliner'
          ? theater.priceTiers.recliner
          : tier === 'Prime / Balcony'
          ? theater.priceTiers.balconyOrPrime
          : tier === 'Front'
          ? theater.priceTiers.front
          : theater.priceTiers.middle;

      const balconyLift = isBalconyRow ? (theater.id === 'raj-mandir' ? 4.4 : 3.6) : 0;
      const balconyBack = isBalconyRow ? 1.6 : 0;

      for (let c = 0; c < theater.seatsPerRow; c++) {
        // Compute x with authentic aisle gaps per real theater
        const aisleOffset = theater.aisleCols.filter((a) => c >= a).length * 0.9;
        const rawSpan = (theater.seatsPerRow - 1) * (totalW / theater.seatsPerRow) + theater.aisleCols.length * 0.9;
        const x = c * (totalW / theater.seatsPerRow) + aisleOffset - rawSpan / 2;
        const y = r * riseY + balconyLift + 0.35;
        const z = -2 + r * stepZ + balconyBack;

        // Deterministic sold/taken seats
        const seed = (r * 31 + c * 17 + theater.id.length * 7 + movie.id.length * 13) % 11;
        const isCenterGood = r >= Math.floor(theater.rows * 0.4) && r <= Math.floor(theater.rows * 0.7) && c >= Math.floor(theater.seatsPerRow * 0.35) && c <= Math.floor(theater.seatsPerRow * 0.65);
        const taken = !(r === Math.floor(theater.rows * 0.5) && (c === 8 || c === 9)) && (isCenterGood ? seed < 5 : seed < 2);

        const rowChar = String.fromCharCode(65 + r);
        out.push({
          id: `${theater.id}-${rowChar}${c + 1}`,
          row: rowNum,
          col: c + 1,
          label: `${rowChar}${c + 1}`,
          tier,
          price,
          taken,
          x,
          y,
          z,
        });
      }
    }
    return out;
  }, [theater, movie.id]);

  const selectedSeats = useMemo(
    () => seats.filter((s) => selectedSeatIds.includes(s.id)),
    [seats, selectedSeatIds]
  );
  const total = selectedSeats.reduce((acc, s) => acc + s.price, 0);

  const stateRef = useRef({ seats, selectedSeatIds, viewMode, theater });
  useEffect(() => {
    stateRef.current = { seats, selectedSeatIds, viewMode, theater };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07080e);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(52, w / h, 0.2, 160);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    const wallW = theater.id === 'inox-insignia-delhi' ? 20 : theater.id === 'prasads-pcx' ? 34 : 30;
    const wallH = theater.id === 'prasads-pcx' ? 20 : theater.id === 'pvr-imax-mumbai' ? 18 : theater.id === 'raj-mandir' ? 17.5 : 14;
    const hallD = theater.rows * (theater.id === 'inox-insignia-delhi' ? 2.4 : 1.55) + 18;

    // Room Shell (unique wall color & dimensions per real theater!)
    const wallMat = new THREE.MeshStandardMaterial({
      color: theater.wallColor,
      roughness: 0.85,
      metalness: 0.12,
      side: THREE.BackSide,
    });
    const room = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, hallD), wallMat);
    room.position.set(0, wallH / 2 - 0.5, hallD / 2 - 14);
    scene.add(room);

    // Subtle ambient + dramatic screen spill light
    scene.add(new THREE.HemisphereLight(theater.accentColor, 0x111118, 0.55));
    const screenGlow = new THREE.PointLight(theater.accentColor, 18, 55, 1.2);
    screenGlow.position.set(0, wallH * 0.48, -9);
    scene.add(screenGlow);

    // Iconic Screen Geometry (size & curve match real theater!)
    const screenW =
      theater.id === 'prasads-pcx'
        ? 29.5
        : theater.id === 'pvr-imax-mumbai'
        ? 24.5
        : theater.id === 'inox-insignia-delhi'
        ? 14.5
        : theater.id === 'pvr-4dx-bengaluru'
        ? 18.5
        : 22.0;
    const screenH =
      theater.id === 'prasads-pcx'
        ? 15.2
        : theater.id === 'pvr-imax-mumbai'
        ? 13.8
        : theater.id === 'inox-insignia-delhi'
        ? 6.8
        : 10.2;

    const screenGeo = new THREE.PlaneGeometry(screenW, screenH, 24, 1);
    const pos = screenGeo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const curve = theater.id === 'pvr-imax-mumbai' || theater.id === 'prasads-pcx' ? 0.0085 : 0.004;
      pos.setZ(i, -(px * px) * curve + 0.8);
    }
    screenGeo.computeVertexNormals();

    const screenMesh = new THREE.Mesh(
      screenGeo,
      new THREE.MeshBasicMaterial({ map: createMovieScreenTexture(movie, theater) })
    );
    screenMesh.position.set(0, screenH / 2 + 1.8, -12.6);
    scene.add(screenMesh);

    // ── UNIQUE ARCHITECTURAL SIGNATURES PER REAL THEATER ──
    if (theater.ceilingStyle === 'domed-chandelier') {
      // RAJ MANDIR (Jaipur): gilded proscenium arch + pink Art Deco ceiling + 3 glowing chandeliers!
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(screenW * 0.56, 0.55, 10, 48, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xf7c59f, metalness: 0.72, roughness: 0.25 })
      );
      arch.position.set(0, screenH / 2 + 1.8, -11.9);
      scene.add(arch);

      for (const cz of [-2, 6, 14]) {
        const ch = new THREE.Mesh(
          new THREE.SphereGeometry(0.95, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xffedd5 })
        );
        ch.position.set(0, wallH - 2.4, cz);
        scene.add(ch);
        const p = new THREE.PointLight(0xffd2a6, 8, 26);
        p.position.copy(ch.position);
        scene.add(p);
      }
    } else if (theater.ceilingStyle === 'neon-fins') {
      // PVR 4DX (Bengaluru): futuristic neon cyan diagonal acoustic wall fins!
      const finMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
      for (let z = -8; z <= 14; z += 4) {
        for (const side of [-1, 1]) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9.5, 0.35), finMat);
          fin.position.set(side * (wallW / 2 - 0.5), 6.2, z);
          fin.rotation.x = 0.28;
          scene.add(fin);
        }
      }
    } else if (theater.ceilingStyle === 'imax-dark') {
      // PVR ICON IMAX (Mumbai): dual glowing cobalt aisle light runners!
      const runnerMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      for (const side of [-1, 1]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, hallD * 0.75), runnerMat);
        strip.position.set(side * 6.4, 2.2, 6);
        strip.rotation.x = -0.34;
        scene.add(strip);
      }
    } else if (theater.ceilingStyle === 'acoustic-clouds') {
      // SATHYAM (Chennai): floating champagne acoustic ceiling clouds
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xf4a261,
        emissive: 0x7c3f12,
        emissiveIntensity: 0.35,
        roughness: 0.6,
      });
      for (const cz of [-6, 1, 8, 15]) {
        const cloud = new THREE.Mesh(new THREE.BoxGeometry(wallW * 0.78, 0.32, 3.2), cloudMat);
        cloud.position.set(0, wallH - 1.5, cz);
        cloud.rotation.x = 0.1;
        scene.add(cloud);
      }
    } else if (theater.ceilingStyle === 'heritage-cove') {
      // INOX INSIGNIA (Delhi): warm golden wall cove strips
      const coveMat = new THREE.MeshBasicMaterial({ color: 0xfde68a });
      for (const side of [-1, 1]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, hallD * 0.8), coveMat);
        strip.position.set(side * (wallW / 2 - 0.6), wallH - 2.2, 2);
        scene.add(strip);
      }
    }

    // Balcony concrete lip for PCX & Raj Mandir
    if (theater.hasBalcony) {
      const balcZ = -2 + Math.floor(theater.rows * 0.68) * 1.18 + 0.4;
      const lip = new THREE.Mesh(
        new THREE.BoxGeometry(wallW * 0.94, 1.1, 0.6),
        new THREE.MeshStandardMaterial({ color: theater.accentColor, roughness: 0.5, metalness: 0.3 })
      );
      lip.position.set(0, Math.floor(theater.rows * 0.68) * (theater.id === 'prasads-pcx' ? 0.48 : 0.34) + 2.6, balcZ);
      scene.add(lip);
    }

    // Instanced Cinema Seats (recliners are wider!)
    const seatGeo = new THREE.BoxGeometry(
      theater.id === 'inox-insignia-delhi' ? 1.18 : 0.72,
      0.78,
      theater.id === 'inox-insignia-delhi' ? 0.92 : 0.64
    );
    const seatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, metalness: 0.12 });
    const inst = new THREE.InstancedMesh(seatGeo, seatMat, seats.length);
    const dummy = new THREE.Object3D();
    seats.forEach((s, i) => {
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(-0.08, 0, 0);
      dummy.scale.set(1, s.tier === 'Recliner' ? 1.15 : 1, s.tier === 'Recliner' ? 1.25 : 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    scene.add(inst);

    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let moved = 0;
    let lookYaw = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      moved = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      lookYaw = Math.max(-0.65, Math.min(0.65, lookYaw - dx * 0.004));
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 9) {
        const rect = renderer.domElement.getBoundingClientRect();
        ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ptr, camera);
        const hits = raycaster.intersectObject(inst, false);
        if (hits.length > 0 && hits[0].instanceId !== undefined) {
          const seat = stateRef.current.seats[hits[0].instanceId];
          if (seat && !seat.taken) {
            setSelectedSeatIds((prev) =>
              prev.includes(seat.id)
                ? prev.filter((id) => id !== seat.id)
                : prev.length >= 6
                ? prev
                : [...prev, seat.id]
            );
          }
        }
      }
      dragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const resize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const camPos = new THREE.Vector3(0, wallH * 0.72, hallD * 0.65);
    const camLook = new THREE.Vector3(0, screenH * 0.42, -10);
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const col = new THREE.Color();
    const clock = new THREE.Clock();
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;

      st.seats.forEach((s, i) => {
        if (st.selectedSeatIds.includes(s.id)) col.setHex(0x3b82f6);
        else if (s.taken) col.setHex(0x1f2430);
        else if (s.tier === 'Recliner') col.setHex(0xd97706);
        else col.setHex(st.theater.seatColor);
        inst.setColorAt(i, col);
      });
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

      if (st.viewMode === 'pov') {
        const chosen = st.seats.filter((s) => st.selectedSeatIds.includes(s.id));
        if (chosen.length > 0) {
          const ax = chosen.reduce((a, b) => a + b.x, 0) / chosen.length;
          const ay = chosen.reduce((a, b) => a + b.y, 0) / chosen.length + 1.05;
          const az = chosen.reduce((a, b) => a + b.z, 0) / chosen.length;
          targetPos.set(ax, ay, az);
        } else {
          const mid = st.seats[Math.floor(st.seats.length / 2)];
          targetPos.set(mid.x, mid.y + 1.05, mid.z);
        }
        targetLook.set(Math.sin(lookYaw) * 14, screenH * 0.46 + 1.6, -12.5);
      } else {
        targetPos.set(Math.sin(lookYaw) * (wallW * 0.36), wallH * 0.66, hallD * 0.56);
        targetLook.set(0, 3.2, -3.5);
      }

      const alpha = 1 - Math.exp(-4.2 * dt);
      camPos.lerp(targetPos, alpha);
      camLook.lerp(targetLook, alpha);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [theater, movie, seats]);

  return (
    <div className="fixed inset-0 z-40 bg-[#07080e]">
      <div ref={containerRef} className="fixed inset-0 w-full h-full touch-none select-none" />

      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 safe-top flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            className="glass-pill w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="glass-panel rounded-full px-4 py-1.5 min-w-0">
            <div className="text-xs sm:text-sm font-semibold text-white truncate">
              {movie.title} · {theater.shortName}
            </div>
            <div className="text-[10px] text-white/55 truncate">
              {theater.city} · {theater.screenSizeText} · {theater.soundSystem}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto hidden md:inline-flex items-center gap-1.5 glass-panel rounded-full px-3 py-1.5 text-[11px] text-sky-200">
          <Sparkles className="w-3.5 h-3.5" />
          Tap seats in 3D · Drag to look
        </div>
      </header>

      {/* Bottom Real Theater Switcher & Seat Controls */}
      <div className="fixed bottom-0 inset-x-0 z-50 px-3 sm:px-6 safe-bottom flex flex-col items-center gap-2 pointer-events-none">
        {/* Unique real Indian theater switcher */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
          {REAL_THEATERS.map((th) => (
            <button
              key={th.id}
              onClick={() => {
                setTheater(th);
                setSelectedSeatIds([]);
                setViewMode('select');
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap border transition cursor-pointer ${
                th.id === theater.id
                  ? 'bg-blue-600 border-sky-300 text-white shadow-[0_0_16px_rgba(37,99,235,0.5)]'
                  : 'glass-panel text-white/70 hover:text-white border-white/12'
              }`}
            >
              {th.shortName} ({th.city})
            </button>
          ))}
        </div>

        <div className="pointer-events-auto text-[10.5px] text-white/65 px-3 py-1 rounded-full glass-panel max-w-[92vw] truncate">
          {theater.architectureNote}
        </div>

        {/* Action pill */}
        <div className="pointer-events-auto glass-pill rounded-full p-1.5 pl-4 pr-2 flex items-center gap-2.5 sm:gap-4 max-w-full">
          <div className="min-w-0 leading-tight">
            <div className="text-xs font-semibold text-white truncate">
              {selectedSeats.length > 0
                ? selectedSeats.map((s) => s.label).join(', ')
                : 'Select seats above'}
            </div>
            <div className="text-[10px] text-white/55">
              {selectedSeats.length > 0 ? `${formatINR(total)} total` : `From ${formatINR(theater.priceTiers.front)}`}
            </div>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'select' ? 'pov' : 'select')}
            className="h-10 px-4 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{viewMode === 'select' ? 'Screen POV' : 'Seat Map'}</span>
          </button>

          {movie.ticketStatus === 'coming_soon' ? (
            <button
              onClick={() => onNotify(movie)}
              className="h-10 px-5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Notify</span>
            </button>
          ) : (
            <a
              href={theater.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-electric h-10 px-5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <span>Book{total > 0 ? ` · ${formatINR(total)}` : ''}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
