import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Bell, ChevronLeft, ExternalLink, Eye, Sparkles } from 'lucide-react';
import { formatINR } from '../data/tixoraData';
import type { LiveEvent, StageZoneDef } from '../data/liveEventsData';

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
  g.addColorStop(0.5, '#070a14');
  g.addColorStop(1, event.accentTo);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${event.venueName.toUpperCase()} · ${event.city.toUpperCase()}`, w / 2, 76);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px Inter, sans-serif';
  ctx.fillText(event.title.slice(0, 34), w / 2, 188);

  ctx.fillStyle = 'rgba(255,255,255,0.84)';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText(`${event.dateText}  ·  ${event.timeText}`, w / 2, 265);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 18px Inter, sans-serif';
  ctx.fillText('STANDING GROUND & STAGE LAYOUT · TIXORA', w / 2, 326);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTurfTexture(isRacecourse: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = isRacecourse ? '#1b2b1a' : '#182619';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, y, 512, 32);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const IndoorArenaScene: React.FC<IndoorArenaSceneProps> = ({
  event,
  onBack,
  onNotify,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zones: StageZoneDef[] = event.zones ?? [];
  const layout = event.layoutType ?? 'standing-lawn';
  const isIndoor = layout === 'ig-indoor-arena';
  const isStadium = layout === 'stadium-end-stage';
  const isRacecourse = layout === 'standing-racecourse';

  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id ?? '');
  const [viewMode, setViewMode] = useState<'overview' | 'pov'>('overview');

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const stateRef = useRef({ selectedZoneId, viewMode, zones });
  useEffect(() => {
    stateRef.current = { selectedZoneId, viewMode, zones };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container || zones.length === 0) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isIndoor ? '#080b13' : '#0b0e1a');
    scene.fog = new THREE.FogExp2(isIndoor ? '#0d101c' : '#131626', 0.0085);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, w / h, 0.2, 260);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    container.appendChild(renderer.domElement);

    // Dusk sky gradient for outdoor venues
    if (!isIndoor) {
      const skyGeo = new THREE.SphereGeometry(180, 24, 16);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color('#050814') },
          hor: { value: new THREE.Color('#2c2130') },
        },
        vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(hor, top, smoothstep(-0.05,0.45,h)), 1.); }`,
      });
      scene.add(new THREE.Mesh(skyGeo, skyMat));
    }

    scene.add(new THREE.HemisphereLight(0xb8c9f8, 0x1e1918, 0.8));
    const stageLight = new THREE.SpotLight(0xfff4e0, 120, 110, Math.PI / 2.8, 0.55);
    stageLight.position.set(0, 26, 6);
    stageLight.target.position.set(0, 3, -6);
    scene.add(stageLight, stageLight.target);

    // 1. REAL GROUND SURFACE (Open-air grass turf / Indoor arena floor)
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 160),
      isIndoor
        ? new THREE.MeshStandardMaterial({ color: 0x141724, roughness: 0.8 })
        : new THREE.MeshStandardMaterial({ map: createTurfTexture(isRacecourse), roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // 2. SURROUNDING VENUE ARCHITECTURE
    if (isIndoor) {
      // Indira Gandhi Indoor Arena real curved oval bowl around the floor
      const bowlWall = new THREE.Mesh(
        new THREE.CylinderGeometry(36, 38, 19, 48, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x1b2030, roughness: 0.8, side: THREE.BackSide })
      );
      bowlWall.scale.set(0.86, 1, 1.12);
      bowlWall.position.set(0, 9.5, 12);
      scene.add(bowlWall);

      const roofCap = new THREE.Mesh(
        new THREE.CircleGeometry(37, 48),
        new THREE.MeshStandardMaterial({ color: 0x0e111a, roughness: 0.9, side: THREE.DoubleSide })
      );
      roofCap.rotation.x = Math.PI / 2;
      roofCap.scale.set(0.86, 1.12, 1);
      roofCap.position.set(0, 19, 12);
      scene.add(roofCap);

      // Suspended steel truss lighting ring
      const rigRing = new THREE.Mesh(
        new THREE.TorusGeometry(20, 0.35, 8, 48),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.28 })
      );
      rigRing.rotation.x = Math.PI / 2;
      rigRing.position.set(0, 16.5, 10);
      scene.add(rigRing);
    } else if (isStadium) {
      // End-stage stadium conversion: curved seating bowl surrounding the standing outfield!
      const standMat = new THREE.MeshStandardMaterial({ color: 0x222836, roughness: 0.82, side: THREE.DoubleSide });
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(42, 34, 16, 48, 1, true, -Math.PI * 0.15, Math.PI * 1.3),
        standMat
      );
      bowl.rotation.y = Math.PI;
      bowl.position.set(0, 8, 20);
      scene.add(bowl);

      // Stadium LED fascia ring around the bowl
      const fascia = new THREE.Mesh(
        new THREE.CylinderGeometry(36.2, 36.2, 0.65, 48, 1, true, -Math.PI * 0.15, Math.PI * 1.3),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(event.accentFrom), side: THREE.DoubleSide })
      );
      fascia.rotation.y = Math.PI;
      fascia.position.set(0, 7.6, 20);
      scene.add(fascia);
    } else if (isRacecourse) {
      // Mahalaxmi Race Course: white oval track boundary rail + distant trees & skyline lamps!
      const railGeo = new THREE.BoxGeometry(0.28, 1.0, 96);
      const railMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.5 });
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.position.set(side * 28, 0.5, 22);
        scene.add(rail);
      }
      const treeMat = new THREE.MeshStandardMaterial({ color: 0x1c2b1c, roughness: 0.9 });
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const tree = new THREE.Mesh(new THREE.DodecahedronGeometry(2.8, 0), treeMat);
        tree.position.set(side * (35 + (i % 3) * 3), 2.8, -4 + Math.floor(i / 2) * 5.2);
        scene.add(tree);
      }
    }

    // 3. AUTHENTIC MULTI-PART CONCERT / FESTIVAL STAGE (at z = -5)
    const stageZ = -5.5;
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(24, 1.8, 10),
      new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.45, metalness: 0.55 })
    );
    deck.position.set(0, 0.9, stageZ);
    scene.add(deck);

    // Center runway thrust into Fan Pit for stadium tours
    if (isStadium || isRacecourse) {
      const runway = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 1.65, 9),
        new THREE.MeshStandardMaterial({ color: 0x181c26, roughness: 0.4, metalness: 0.5 })
      );
      runway.position.set(0, 0.82, stageZ + 7.5);
      scene.add(runway);
    }

    // Steel truss vertical towers + top curved stage roof
    const trussMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.3 });
    for (const tx of [-12.2, 12.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 13.5, 0.9), trussMat);
      col.position.set(tx, 6.75, stageZ + 3.2);
      scene.add(col);
      const backCol = new THREE.Mesh(new THREE.BoxGeometry(0.8, 13.5, 0.8), trussMat);
      backCol.position.set(tx, 6.75, stageZ - 4.2);
      scene.add(backCol);
    }
    const stageRoof = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.9, 10.5),
      new THREE.MeshStandardMaterial({ color: 0x0f121a, roughness: 0.5, metalness: 0.65 })
    );
    stageRoof.position.set(0, 13.6, stageZ - 0.5);
    scene.add(stageRoof);

    // Center main LED screen + Twin portrait IMAG wing screens
    const ledMat = new THREE.MeshBasicMaterial({ map: createStageLedTexture(event) });
    const mainScreen = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 6.6), ledMat);
    mainScreen.position.set(0, 6.6, stageZ - 3.6);
    scene.add(mainScreen);

    const wingMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(event.accentFrom) });
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 7.6), wingMat);
      wing.position.set(side * 12.2, 6.8, stageZ - 0.2);
      wing.rotation.y = side * -0.18;
      scene.add(wing);

      // Hanging line-array speaker stacks
      const spk = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 4.8, 1.0),
        new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.4, metalness: 0.65 })
      );
      spk.position.set(side * 9.8, 9.2, stageZ + 2.5);
      scene.add(spk);
    }

    // FOH (Front of House) sound/light mixing booth tent in the middle of the standing field
    const foh = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 2.2, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x1e2433, roughness: 0.7 })
    );
    foh.position.set(0, 1.1, 21.5);
    scene.add(foh);

    // Twin delay speaker towers on massive racecourse / stadium grounds
    if (isRacecourse || isStadium) {
      for (const side of [-1, 1]) {
        const dt = new THREE.Mesh(new THREE.BoxGeometry(0.65, 9.5, 0.65), trussMat);
        dt.position.set(side * 11, 4.75, 25);
        scene.add(dt);
        const topSpk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.8, 1.2), new THREE.MeshBasicMaterial({ color: 0x111827 }));
        topSpk.position.set(side * 11, 8.2, 25);
        scene.add(topSpk);
      }
    }

    // Subtle sweeping stage light cones
    const beamGeo = new THREE.ConeGeometry(3.2, 20, 16, 1, true);
    [-7.5, -2.5, 2.5, 7.5].forEach((bx, i) => {
      const colHex = i % 2 === 0 ? event.accentFrom : event.accentTo;
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(colHex),
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        })
      );
      beam.position.set(bx, 11, stageZ + 7);
      beam.rotation.x = 0.55;
      scene.add(beam);
    });

    // 4. REAL FLAT STANDING FLOOR ZONES + STEEL BARRICADES + CROWD SILHOUETTES (NO FAKE BOX SLABS!)
    const zoneHitMeshes = new Map<string, THREE.Mesh>();
    const zoneBorderMats = new Map<string, THREE.MeshBasicMaterial>();
    const dummy = new THREE.Object3D();
    const personGeo = new THREE.CylinderGeometry(0.16, 0.22, 1.35, 6);

    zones.forEach((z) => {
      const depth = z.zEnd - z.zStart;
      const zMid = (z.zStart + z.zEnd) / 2;
      const isDeck = z.accessType === 'Elevated Deck';
      const xPos = isDeck ? 20.5 : 0;
      const yBase = z.elevatedY ?? 0.08;

      if (isDeck) {
        // Real elevated VIP Hospitality Deck with support legs & railing
        const deckSlab = new THREE.Mesh(
          new THREE.BoxGeometry(z.width, 0.35, depth),
          new THREE.MeshStandardMaterial({ color: z.color, emissive: z.color, emissiveIntensity: 0.2, roughness: 0.5 })
        );
        deckSlab.position.set(xPos, yBase, zMid);
        deckSlab.userData.zoneId = z.id;
        scene.add(deckSlab);
        zoneHitMeshes.set(z.id, deckSlab);

        for (const lx of [-z.width / 2 + 0.5, z.width / 2 - 0.5]) {
          for (const lz of [-depth / 2 + 0.5, depth / 2 - 0.5]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.35, yBase, 0.35), trussMat);
            leg.position.set(xPos + lx, yBase / 2, zMid + lz);
            scene.add(leg);
          }
        }
      } else {
        // Flat painted ground standing zone directly on the turf
        const pad = new THREE.Mesh(
          new THREE.PlaneGeometry(z.width, depth),
          new THREE.MeshBasicMaterial({
            color: z.color,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
          })
        );
        pad.rotation.x = -Math.PI / 2;
        pad.position.set(xPos, yBase, zMid);
        pad.userData.zoneId = z.id;
        scene.add(pad);
        zoneHitMeshes.set(z.id, pad);

        // Glowing steel barricade border strip around each standing zone
        const borderMat = new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.55 });
        const frontBar = new THREE.Mesh(new THREE.BoxGeometry(z.width, 0.55, 0.22), borderMat);
        frontBar.position.set(xPos, 0.35, z.zStart);
        scene.add(frontBar);
        zoneBorderMats.set(z.id, borderMat);

        // Realistic standing crowd dots (sparse, atmospheric — never chairs in a standing field!)
        const count = z.accessType === 'Standing' ? Math.min(220, Math.round(z.width * depth * 0.36)) : Math.min(120, Math.round(z.width * depth * 0.2));
        const crowdMat = new THREE.MeshStandardMaterial({
          color: z.accessType === 'Standing' ? 0x334155 : z.color,
          roughness: 0.85,
        });
        const crowd = new THREE.InstancedMesh(personGeo, crowdMat, count);
        for (let i = 0; i < count; i++) {
          const rx = ((i * 73) % 100) / 100 - 0.5;
          const rz = ((i * 41) % 100) / 100 - 0.5;
          // Leave center clear around FOH booth at z≈21.5
          const px = xPos + rx * (z.width - 1.6);
          const pz = zMid + rz * (depth - 1.2);
          const nearFoh = Math.abs(px) < 3.4 && Math.abs(pz - 21.5) < 2.6;
          dummy.position.set(nearFoh ? px + 5 : px, yBase + (z.accessType === 'Standing' ? 0.68 : 0.45), pz);
          dummy.scale.set(1, z.accessType === 'Standing' ? 0.92 + (i % 3) * 0.08 : 0.58, 1);
          dummy.updateMatrix();
          crowd.setMatrixAt(i, dummy.matrix);
        }
        crowd.instanceMatrix.needsUpdate = true;
        scene.add(crowd);
      }
    });

    // Pointer Interactions
    const raycaster = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let moved = 0;
    let yaw = 0.58;
    let pitch = 0.04;

    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; moved = 0; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw -= dx * 0.0045;
      pitch = Math.max(-0.22, Math.min(0.45, pitch + dy * 0.003));
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 9) {
        const rect = renderer.domElement.getBoundingClientRect();
        ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ptr, camera);
        const hits = raycaster.intersectObjects(Array.from(zoneHitMeshes.values()), false);
        if (hits.length > 0) setSelectedZoneId(hits[0].object.userData.zoneId as string);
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

    const camPos = new THREE.Vector3(32, 26, 46);
    const camLook = new THREE.Vector3(0, 4, 8);
    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const clock = new THREE.Clock();
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const st = stateRef.current;
      const z = st.zones.find((zz) => zz.id === st.selectedZoneId) ?? st.zones[0];

      zoneHitMeshes.forEach((m, id) => {
        const mat = m.material as THREE.MeshBasicMaterial | THREE.MeshStandardMaterial;
        if ('opacity' in mat) mat.opacity = id === st.selectedZoneId ? 0.52 : 0.2;
      });
      zoneBorderMats.forEach((bm, id) => {
        bm.opacity = id === st.selectedZoneId ? 1.0 : 0.35;
      });

      if (st.viewMode === 'overview') {
        targetPos.set(Math.sin(yaw) * 48, 24 + pitch * 18, Math.cos(yaw) * 48 + 16);
        targetLook.set(0, 3.5, 10);
      } else {
        const zMid = (z.zStart + z.zEnd) / 2;
        const px = z.accessType === 'Elevated Deck' ? 19.5 : 0;
        const py = (z.elevatedY ?? 0) + 1.85;
        targetPos.set(px, py, zMid);
        targetLook.set(Math.sin(yaw * 0.45 - 0.25) * 10, 6.2 + pitch * 6, stageZ - 1);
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
  }, [event, isIndoor, isRacecourse, isStadium, zones]);

  if (!selectedZone) return null;

  return (
    <div className="fixed inset-0 z-40 bg-[#070911]">
      <div ref={containerRef} className="fixed inset-0 w-full h-full touch-none select-none" />

      <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 safe-top flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={onBack}
            className="glass-pill w-10 h-10 rounded-full flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="glass-panel rounded-full px-4 py-1.5">
            <div className="text-xs sm:text-sm font-semibold text-white leading-tight truncate max-w-[200px] sm:max-w-[360px]">
              {event.title}
            </div>
            <div className="text-[10px] text-white/55 truncate">
              {event.venueName}, {event.city} ·{' '}
              {isIndoor ? 'Indoor Bowl' : isStadium ? 'End-Stage Stadium' : 'Standing Ground'}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto glass-panel rounded-full px-3 py-1.5 text-[11px] text-sky-200 hidden sm:inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Tap a zone · Drag to orbit
        </div>
      </header>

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
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <span>{z.label}</span>
                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-white/15">
                    {z.accessType}
                  </span>
                </div>
                <div className="text-[10px] opacity-80">{formatINR(z.price)}</div>
              </button>
            );
          })}
        </div>

        <div className="pointer-events-auto glass-pill rounded-full p-1.5 pl-4 pr-2 flex items-center gap-3 max-w-full">
          <div className="min-w-0 leading-tight hidden sm:block">
            <div className="text-xs font-semibold text-white truncate">
              {selectedZone.label} · {selectedZone.accessType}
            </div>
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
