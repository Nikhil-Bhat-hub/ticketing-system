import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Bell, ChevronLeft, ExternalLink, Eye, Sparkles } from 'lucide-react';
import { formatINR } from '../data/tixoraData';
import type { LiveEvent } from '../data/liveEventsData';

interface ArenaZone {
  id: string;
  label: string;
  price: number;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: number;
  desc: string;
}

interface IndoorArenaSceneProps {
  event: LiveEvent;
  onBack: () => void;
  onNotify: (ev: LiveEvent) => void;
}

function createStageLedTexture(event: LiveEvent): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, event.accentFrom);
  g.addColorStop(0.5, '#090d1a');
  g.addColorStop(1, event.accentTo);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TIXORA LIVE · ${event.setting.toUpperCase()}`, w / 2, 76);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px Inter, sans-serif';
  ctx.fillText(event.title.slice(0, 32), w / 2, 188);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '600 26px Inter, sans-serif';
  ctx.fillText(`${event.venueName} · ${event.city}`, w / 2, 260);
  ctx.fillText(`${event.dateText} · ${event.timeText}`, w / 2, 312);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const IndoorArenaScene: React.FC<IndoorArenaSceneProps> = ({
  event,
  onBack,
  onNotify,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isComedy = event.category === 'comedy';
  const isIndoor = event.setting === 'Indoor Arena' || event.setting === 'Auditorium';

  const zones = useMemo<ArenaZone[]>(() => {
    const base = event.minPrice;
    const hi = event.maxPrice ?? base * 3;
    return [
      {
        id: 'pit',
        label: isComedy ? 'Front VIP Rows' : 'Fan Pit / Front Standing',
        price: Math.round((base + (hi - base) * 0.72) / 10) * 10,
        x: 0,
        y: 0.45,
        z: -5.5,
        w: 16,
        h: 0.8,
        d: 7,
        color: 0x3b82f6,
        desc: 'Closest sightline to stage & artist',
      },
      {
        id: 'gold',
        label: isComedy ? 'Premium Orchestra' : 'Gold Zone',
        price: Math.round((base + (hi - base) * 0.4) / 10) * 10,
        x: 0,
        y: 0.9,
        z: 3.5,
        w: 22,
        h: 1.4,
        d: 8,
        color: 0x8b5cf6,
        desc: 'Balanced center acoustic sweet spot',
      },
      {
        id: 'silver',
        label: isComedy ? 'Lower Circle' : 'Silver Seated Bowl',
        price: base,
        x: 0,
        y: 3.2,
        z: 14.5,
        w: 30,
        h: 2.2,
        d: 9,
        color: 0x06b6d4,
        desc: 'Elevated full-stage panoramic view',
      },
      {
        id: 'balcony',
        label: isComedy ? 'Balcony Deck' : 'VIP Balcony / Lounge',
        price: hi,
        x: 0,
        y: 7.4,
        z: 22.5,
        w: 34,
        h: 1.8,
        d: 6,
        color: 0xf59e0b,
        desc: 'Raised luxury deck with clear framing',
      },
    ];
  }, [event, isComedy]);

  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[1].id);
  const [viewMode, setViewMode] = useState<'overview' | 'pov'>('overview');

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const stateRef = useRef({ selectedZoneId, viewMode, zones });
  useEffect(() => {
    stateRef.current = { selectedZoneId, viewMode, zones };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isIndoor ? '#090b13' : '#080c18');
    scene.fog = new THREE.FogExp2(isIndoor ? '#0c0e18' : '#111524', 0.012);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.2, 220);
    camera.position.set(22, 16, 26);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xa5b4fc, 0x1e1b2e, 0.72));
    const keyLight = new THREE.SpotLight(0xfff4e0, 90, 90, Math.PI / 3.2, 0.55);
    keyLight.position.set(0, 22, -4);
    keyLight.target.position.set(0, 2, -16);
    scene.add(keyLight, keyLight.target);

    // Arena Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 86),
      new THREE.MeshStandardMaterial({ color: 0x111520, roughness: 0.78, metalness: 0.16 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Indoor Vaulted Dome Roof + Hanging Truss Rig (when Indoor Arena or Auditorium)
    if (isIndoor) {
      const dome = new THREE.Mesh(
        new THREE.CylinderGeometry(28, 30, 17, 40, 1, true, 0, Math.PI * 2),
        new THREE.MeshStandardMaterial({
          color: 0x151925,
          roughness: 0.85,
          side: THREE.BackSide,
        })
      );
      dome.scale.set(1, 1, 1.15);
      dome.position.set(0, 8.5, 4);
      scene.add(dome);

      const cap = new THREE.Mesh(
        new THREE.CircleGeometry(28.5, 40),
        new THREE.MeshStandardMaterial({ color: 0x0f121d, roughness: 0.9, side: THREE.DoubleSide })
      );
      cap.rotation.x = Math.PI / 2;
      cap.scale.set(1, 1.15, 1);
      cap.position.set(0, 17, 4);
      scene.add(cap);

      // Acoustic ceiling ribs
      const ribMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.35 });
      for (const rz of [-14, -4, 6, 16]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(52, 0.55, 0.65), ribMat);
        rib.position.set(0, 16.4, rz);
        scene.add(rib);
      }
    }

    // Main Concert / Comedy Stage
    const stageDeck = new THREE.Mesh(
      new THREE.BoxGeometry(22, 1.8, 9),
      new THREE.MeshStandardMaterial({ color: 0x1a1e2a, roughness: 0.4, metalness: 0.5 })
    );
    stageDeck.position.set(0, 0.9, -17);
    scene.add(stageDeck);

    // Stage LED Backdrop Screen
    const ledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(18.5, 7.2),
      new THREE.MeshBasicMaterial({ map: createStageLedTexture(event) })
    );
    ledScreen.position.set(0, 5.8, -20.8);
    scene.add(ledScreen);

    // Side Speaker Line Arrays
    const spkMat = new THREE.MeshStandardMaterial({ color: 0x0b0e15, roughness: 0.45, metalness: 0.6 });
    for (const sx of [-11.5, 11.5]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.2, 1.4), spkMat);
      spk.position.set(sx, 6.2, -16.8);
      scene.add(spk);
    }

    // Center Microphone & Spotlight (Comedy) OR Concert Laser Beams
    if (isComedy) {
      const micStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9 })
      );
      micStand.position.set(0, 2.65, -14.8);
      scene.add(micStand);

      const spotCone = new THREE.Mesh(
        new THREE.ConeGeometry(4.2, 15, 24, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xffedd5,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        })
      );
      spotCone.position.set(0, 9.2, -14.8);
      scene.add(spotCone);
    } else {
      const beamColors = [0x38bdf8, 0xe879f9, 0xfbbf24, 0x60a5fa];
      const beamGeo = new THREE.ConeGeometry(3.5, 20, 18, 1, true);
      [-8, -2.8, 2.8, 8].forEach((bx, i) => {
        const b = new THREE.Mesh(
          beamGeo,
          new THREE.MeshBasicMaterial({
            color: beamColors[i % beamColors.length],
            transparent: true,
            opacity: 0.11,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          })
        );
        b.position.set(bx, 10, -10);
        b.rotation.x = 0.45;
        b.rotation.z = (i - 1.5) * -0.14;
        scene.add(b);
      });
    }

    // Interactive Selectable Zones
    const zoneMeshes = new Map<string, THREE.Mesh>();
    zones.forEach((z) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(z.w, z.h, z.d),
        new THREE.MeshStandardMaterial({
          color: z.color,
          emissive: z.color,
          emissiveIntensity: 0.18,
          transparent: true,
          opacity: 0.65,
          roughness: 0.35,
          metalness: 0.25,
        })
      );
      mesh.position.set(z.x, z.y, z.z);
      mesh.userData.zoneId = z.id;
      scene.add(mesh);
      zoneMeshes.set(z.id, mesh);
    });

    // Pointer Look-Around & Zone Click
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let yaw = 0.55;
    let pitch = 0.05;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      moved = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.005;
      pitch = Math.max(-0.25, Math.min(0.45, pitch + dy * 0.003));
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 9) {
        const rect = renderer.domElement.getBoundingClientRect();
        ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ptr, camera);
        const hits = raycaster.intersectObjects(Array.from(zoneMeshes.values()), false);
        if (hits.length > 0) {
          setSelectedZoneId(hits[0].object.userData.zoneId as string);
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

    const camPos = new THREE.Vector3(24, 16, 26);
    const camLook = new THREE.Vector3(0, 3, -6);
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const clock = new THREE.Clock();
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;
      const z = st.zones.find((zz) => zz.id === st.selectedZoneId) ?? st.zones[0];

      zoneMeshes.forEach((m, id) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (id === st.selectedZoneId) {
          mat.emissiveIntensity = 0.72;
          mat.opacity = 0.92;
        } else {
          mat.emissiveIntensity = 0.14;
          mat.opacity = 0.45;
        }
      });

      if (st.viewMode === 'overview') {
        targetPos.set(Math.sin(yaw) * 32, 13.5 + pitch * 14, Math.cos(yaw) * 32 + 4);
        targetLook.set(0, 3.2, -5);
      } else {
        targetPos.set(z.x, z.y + z.h / 2 + 1.45, z.z);
        targetLook.set(
          Math.sin(yaw * 0.45 - 0.25) * 10,
          4.8 + pitch * 6,
          -19
        );
      }

      const alpha = 1 - Math.exp(-4 * dt);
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
  }, [event, isComedy, isIndoor, zones]);

  return (
    <div className="fixed inset-0 z-40 bg-[#070911]">
      <div ref={containerRef} className="fixed inset-0 w-full h-full touch-none select-none" />

      {/* Top Bar */}
      <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 safe-top flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="glass-pill w-10 h-10 rounded-full flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="glass-panel rounded-full px-4 py-1.5">
            <div className="text-xs sm:text-sm font-semibold text-white leading-tight truncate max-w-[200px] sm:max-w-[340px]">
              {event.title}
            </div>
            <div className="text-[10px] text-white/55 truncate">
              {event.setting} · {event.venueName}, {event.city}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto glass-panel rounded-full px-3 py-1.5 text-[11px] text-sky-200 hidden sm:inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Drag to orbit · Tap a glowing zone
        </div>
      </header>

      {/* Bottom Zone Picker & Action Dock */}
      <div className="fixed bottom-0 inset-x-0 z-50 px-3 sm:px-6 safe-bottom flex flex-col items-center gap-2.5 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full">
          {zones.map((z) => {
            const active = z.id === selectedZoneId;
            return (
              <button
                key={z.id}
                onClick={() => setSelectedZoneId(z.id)}
                className={`px-3.5 py-2 rounded-2xl text-left whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? 'bg-blue-600/90 border-sky-300 text-white shadow-[0_0_20px_rgba(37,99,235,0.5)]'
                    : 'glass-panel text-white/75 hover:text-white border-white/12'
                }`}
              >
                <div className="text-xs font-semibold">{z.label}</div>
                <div className="text-[10px] opacity-80">{formatINR(z.price)}</div>
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto glass-pill rounded-full p-1.5 pl-4 pr-2 flex items-center gap-3 max-w-full">
          <div className="min-w-0 leading-tight hidden sm:block">
            <div className="text-xs font-semibold text-white truncate">{selectedZone.label}</div>
            <div className="text-[10px] text-white/55 truncate">{selectedZone.desc}</div>
          </div>

          <button
            onClick={() => setViewMode(viewMode === 'overview' ? 'pov' : 'overview')}
            className="h-10 px-4 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{viewMode === 'overview' ? 'Stage POV' : 'Overview'}</span>
          </button>

          {event.ticketStatus === 'coming_soon' ? (
            <button
              onClick={() => onNotify(event)}
              className="h-10 px-5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Notify Me</span>
            </button>
          ) : (
            <a
              href={event.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-electric h-10 px-5 rounded-full text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <span>Book · {formatINR(selectedZone.price)}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
