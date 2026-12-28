import * as THREE from 'three';
import { TEAMS, VENUES, type CricketMatch } from '../data/tixoraData';

/**
 * Generates a high-resolution procedural cricket outfield & pitch texture
 * with mowed stripes, cross bands, 30-yard circle, boundary cushion line, and center strip.
 */
export function createCricketFieldTexture(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Base lush floodlit turf
  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.52);
  bgGrad.addColorStop(0, '#448c3e');
  bgGrad.addColorStop(0.5, '#316e2d');
  bgGrad.addColorStop(0.84, '#245222');
  bgGrad.addColorStop(1, '#163316');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Crisp alternating mowed stripes (vertical)
  const stripeCount = 26;
  const stripeW = size / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 255, 200, 0.07)' : 'rgba(0, 22, 0, 0.065)';
    ctx.fillRect(i * stripeW, 0, stripeW, size);
  }

  // Concentric cross-mowed stadium rings
  for (let r = 90; r < size * 0.5; r += 84) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 40;
    ctx.strokeStyle =
      Math.floor(r / 84) % 2 === 0
        ? 'rgba(190, 240, 120, 0.048)'
        : 'rgba(10, 38, 10, 0.042)';
    ctx.stroke();
  }

  // Fine natural turf texture grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let i = 0; i < 8000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillRect(x, y, 2, 2);
  }

  // Warm orange-terracotta synthetic boundary track
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, 23.6 / 27.2);
  ctx.beginPath();
  ctx.arc(0, 0, 916, 0, Math.PI * 2);
  ctx.lineWidth = 28;
  ctx.strokeStyle = 'rgba(218, 106, 56, 0.65)';
  ctx.stroke();

  // Crisp white boundary rope line
  ctx.beginPath();
  ctx.arc(0, 0, 898, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.stroke();
  ctx.restore();

  // 30-yard fielding circle (dashed white ring + inner dots)
  ctx.save();
  ctx.setLineDash([28, 22]);
  ctx.beginPath();
  ctx.arc(cx, cy, 480, 0, Math.PI * 2);
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.stroke();
  ctx.restore();

  // Subtle close-in circle (15 yards)
  ctx.save();
  ctx.setLineDash([12, 18]);
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.stroke();
  ctx.restore();

  // Central pitch square apron
  const squareW = 248;
  const squareH = 390;
  ctx.fillStyle = 'rgba(138, 182, 98, 0.25)';
  ctx.fillRect(cx - squareW / 2, cy - squareH / 2, squareW, squareH);

  // Side practice strips
  for (const ox of [-72, -36, 36, 72]) {
    ctx.fillStyle = 'rgba(182, 162, 114, 0.26)';
    ctx.fillRect(cx + ox - 11, cy - 122, 22, 244);
  }

  // Main rolled 22-yard cricket pitch
  const pitchW = 48;
  const pitchH = 268;
  const pitchGrad = ctx.createLinearGradient(cx - pitchW / 2, cy, cx + pitchW / 2, cy);
  pitchGrad.addColorStop(0, '#c6ae7e');
  pitchGrad.addColorStop(0.5, '#e8d6a8');
  pitchGrad.addColorStop(1, '#c1a976');
  ctx.fillStyle = pitchGrad;
  ctx.fillRect(cx - pitchW / 2, cy - pitchH / 2, pitchW, pitchH);

  // Natural bowler footmark scuff patches
  ctx.fillStyle = 'rgba(115, 86, 48, 0.18)';
  ctx.fillRect(cx - 13, cy - pitchH / 2 + 18, 26, 26);
  ctx.fillRect(cx - 13, cy + pitchH / 2 - 44, 26, 26);

  // Crisp crease markings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 3;
  for (const dir of [-1, 1]) {
    const endY = cy + dir * (pitchH / 2 - 22);
    const popY = endY - dir * 16;
    ctx.beginPath();
    ctx.moveTo(cx - 21, endY);
    ctx.lineTo(cx + 21, endY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 27, popY);
    ctx.lineTo(cx + 27, popY);
    ctx.stroke();
    for (const side of [-21, 21]) {
      ctx.beginPath();
      ctx.moveTo(cx + side, endY + dir * 12);
      ctx.lineTo(cx + side, popY);
      ctx.stroke();
    }
  }

  // Soft stadium shadow vignette
  const vig = ctx.createRadialGradient(cx, cy, size * 0.36, cx, cy, size * 0.51);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,10,7,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an illuminated LED perimeter sponsor board texture (flipped for inner cylinder UVs)
 */
export function createLedBoardTexture(match: CricketMatch): THREE.CanvasTexture {
  const homeTeam = TEAMS[match.homeTeam];
  const venue = VENUES[match.venueId];
  const w = 2048;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (match.tournament === 'india') {
    grad.addColorStop(0, '#FF9933');
    grad.addColorStop(0.35, '#0b1e5b');
    grad.addColorStop(0.7, '#138808');
    grad.addColorStop(1, '#FF9933');
  } else {
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.24, homeTeam.primary);
    grad.addColorStop(0.5, '#0b1120');
    grad.addColorStop(0.76, homeTeam.accent);
    grad.addColorStop(1, '#0f172a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(0,0,0,0.44)';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

  ctx.font = '800 22px Inter, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const tourLabel =
    match.tournament === 'wpl'
      ? 'TATA WPL 2027'
      : match.tournament === 'ipl'
      ? 'TATA IPL 2027'
      : 'TEAM INDIA HOME';
  const partnerLabel =
    match.ticketStatus === 'live'
      ? `${match.ticketPartnerName.toUpperCase()} OFFICIAL`
      : 'TIXORA · NOTIFY ME';
  const labels = [tourLabel, '·', 'TIXORA 3D STADIUM', '·', partnerLabel, '·', venue.city.toUpperCase(), '·'];
  const slotWidths = [380, 56, 460, 56, 510, 56, 470, 56];
  let cursor = 0;
  labels.forEach((txt, idx) => {
    const sw = slotWidths[idx];
    ctx.fillStyle = txt === '·' ? '#38bdf8' : '#ffffff';
    ctx.fillText(txt, cursor + sw / 2, h / 2 + 1);
    cursor += sw;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(-4, 1);
  tex.offset.set(1, 0);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic giant stadium LED video scoreboard texture for the active matchup
 */
export function createScoreboardTexture(match: CricketMatch): THREE.CanvasTexture {
  const home = TEAMS[match.homeTeam];
  const away = TEAMS[match.awayTeam];
  const venue = VENUES[match.venueId];

  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Dark LED screen base
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#070b18');
  bg.addColorStop(0.5, '#0f172a');
  bg.addColorStop(1, '#090c18');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Accent team side glows
  const lGlow = ctx.createRadialGradient(180, 190, 20, 180, 190, 260);
  lGlow.addColorStop(0, `${home.primary}77`);
  lGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lGlow;
  ctx.fillRect(0, 0, w, h);

  const rGlow = ctx.createRadialGradient(w - 180, 190, 20, w - 180, 190, 260);
  rGlow.addColorStop(0, `${away.primary}77`);
  rGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle LED pixel matrix scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);

  // Top tournament bar
  ctx.fillStyle = '#38bdf8';
  ctx.font = '700 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  const topTitle =
    match.tournament === 'wpl'
      ? `TATA WPL 2027 · ${match.stageLabel.toUpperCase()}`
      : match.tournament === 'ipl'
      ? `TATA IPL 2027 · ${match.stageLabel.toUpperCase()}`
      : `TEAM INDIA · ${match.stageLabel.toUpperCase()}`;
  ctx.fillText(topTitle, w / 2, 58);

  // Main team matchup
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 84px Inter, sans-serif';
  ctx.fillText(match.homeLabel ?? home.shortName, w * 0.27, 208);
  ctx.fillText(match.awayLabel ?? away.shortName, w * 0.73, 208);

  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.font = '700 38px Inter, sans-serif';
  ctx.fillText('VS', w / 2, 198);

  // Bottom bar: date, venue, Tixora status
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText(`${match.displayDate}  ·  ${match.timeIST}  ·  ${venue.shortName}`, w / 2, 294);

  // Live / Notify badge
  ctx.fillStyle = match.ticketStatus === 'live' ? '#10b981' : '#f59e0b';
  ctx.font = '700 20px Inter, sans-serif';
  ctx.fillText(
    match.ticketStatus === 'live'
      ? '● TICKETS LIVE  ·  TIXORA 3D PREVIEW'
      : '● COMING SOON  ·  SET RELEASE ALERT',
    w / 2,
    342
  );

  // Crisp glowing screen frame
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Illuminated glass corporate hospitality box windows between tiers
 */
export function createHospitalityBoxTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f131c';
  ctx.fillRect(0, 0, w, h);

  for (let x = 0; x < w; x += 32) {
    const lit = (x / 32) % 3 !== 1;
    const g = ctx.createLinearGradient(x, 8, x, h - 8);
    if (lit) {
      g.addColorStop(0, 'rgba(255, 224, 168, 0.72)');
      g.addColorStop(0.5, 'rgba(255, 198, 128, 0.42)');
      g.addColorStop(1, 'rgba(30, 32, 42, 0.9)');
    } else {
      g.addColorStop(0, 'rgba(120, 160, 220, 0.25)');
      g.addColorStop(1, 'rgba(15, 20, 30, 0.95)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x + 3, 8, 26, h - 16);
    // Vertical mullion
    ctx.fillStyle = '#181c26';
    ctx.fillRect(x, 0, 3, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(8, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Architectural vertical-ribbed metallic stadium exterior facade texture
 */
export function createFacadeTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c09c7b');
  grad.addColorStop(0.45, '#765e4c');
  grad.addColorStop(1, '#231c18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Architectural vertical louvers / fins
  for (let x = 0; x < w; x += 8) {
    ctx.fillStyle = 'rgba(255, 232, 202, 0.16)';
    ctx.fillRect(x, 0, 2, h);
    ctx.fillStyle = 'rgba(8, 6, 5, 0.45)';
    ctx.fillRect(x + 4, 0, 4, h);
  }

  // Glowing concourse levels
  for (const y of [68, 138, 198]) {
    ctx.fillStyle = 'rgba(255, 212, 152, 0.34)';
    ctx.fillRect(0, y, w, 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(16, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Upgraded realistic stadium seat geometry with contoured backrest, cushion, armrests & pedestal
 */
export function createSeatGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  const addBox = (
    w: number,
    h: number,
    d: number,
    ox: number,
    oy: number,
    oz: number,
    tiltX = 0
  ) => {
    const geom = new THREE.BoxGeometry(w, h, d);
    if (tiltX !== 0) geom.rotateX(tiltX);
    geom.translate(ox, oy, oz);
    const nonIdx = geom.toNonIndexed();
    const pos = nonIdx.getAttribute('position');
    const norm = nonIdx.getAttribute('normal');
    const base = positions.length / 3;
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      indices.push(base + i);
    }
    geom.dispose();
    nonIdx.dispose();
  };

  // Cushion pan
  addBox(0.54, 0.13, 0.46, 0, 0.15, 0.04, 0.05);
  // Contoured backrest
  addBox(0.54, 0.48, 0.1, 0, 0.41, -0.18, -0.18);
  // Top headrest lip
  addBox(0.52, 0.08, 0.11, 0, 0.65, -0.22, -0.1);
  // Dual slim armrests
  addBox(0.06, 0.08, 0.36, -0.27, 0.32, 0.0, 0);
  addBox(0.06, 0.08, 0.36, 0.27, 0.32, 0.0, 0);
  // Metal floor pedestal
  addBox(0.28, 0.14, 0.22, 0, 0.06, -0.04, 0);

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  merged.setIndex(indices);
  return merged;
}

export function createGlowTexture(color = 'rgba(255, 244, 214, 1)'): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.24, 'rgba(255, 232, 195, 0.58)');
  grad.addColorStop(0.6, 'rgba(255, 200, 140, 0.14)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
