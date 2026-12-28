import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  STADIUM_METRICS,
  TEAMS,
  VENUES,
  type BlockConfig,
  type CricketMatch,
  type SeatData,
  type StandConfig,
} from '../data/tixoraData';
import {
  createCricketFieldTexture,
  createFacadeTexture,
  createGlowTexture,
  createHospitalityBoxTexture,
  createLedBoardTexture,
  createScoreboardTexture,
  createSeatGeometry,
} from '../three/textures';

export type BookingStage =
  | 'MATCH_SELECT'
  | 'STAND_SELECT'
  | 'BLOCK_SELECT'
  | 'SEAT_SELECT'
  | 'SEAT_VIEW'
  | 'TICKET_CONFIRM';

export interface ProjectedLabel {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

interface StadiumSceneProps {
  match: CricketMatch;
  stage: BookingStage;
  stands: StandConfig[];
  selectedStand: StandConfig | null;
  hoveredStandId: string | null;
  selectedBlock: BlockConfig | null;
  hoveredBlockId: string | null;
  seatsForBlock: SeatData[];
  selectedSeatIds: string[];
  hoveredSeatId: string | null;
  onHoverStand: (id: string | null) => void;
  onSelectStand: (stand: StandConfig) => void;
  onHoverBlock: (id: string | null) => void;
  onSelectBlock: (block: BlockConfig) => void;
  onHoverSeat: (id: string | null) => void;
  onToggleSeat: (seat: SeatData) => void;
  onProjectedLabels?: (labels: {
    stands: ProjectedLabel[];
    blocks: ProjectedLabel[];
  }) => void;
}

function createOvalSectorGeometry(
  startAngle: number,
  endAngle: number,
  rInX: number,
  rInZ: number,
  rOutX: number,
  rOutZ: number,
  baseY: number,
  topY: number,
  radialSegs = 12,
  steps = 8
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];

  for (let s = 0; s < steps; s++) {
    const t0 = s / steps;
    const t1 = (s + 1) / steps;
    const y0 = baseY + (topY - baseY) * t0;
    const y1 = baseY + (topY - baseY) * t1;
    const rx0 = rInX + (rOutX - rInX) * t0;
    const rz0 = rInZ + (rOutZ - rInZ) * t0;
    const rx1 = rInX + (rOutX - rInX) * t1;
    const rz1 = rInZ + (rOutZ - rInZ) * t1;

    if (s > 0) {
      const yPrev = baseY + (topY - baseY) * ((s - 1) / steps);
      for (let i = 0; i < radialSegs; i++) {
        const a0 = startAngle + ((endAngle - startAngle) * i) / radialSegs;
        const a1 = startAngle + ((endAngle - startAngle) * (i + 1)) / radialSegs;
        const idx = positions.length / 3;
        positions.push(
          Math.cos(a0) * rx0, yPrev, Math.sin(a0) * rz0,
          Math.cos(a1) * rx0, yPrev, Math.sin(a1) * rz0,
          Math.cos(a1) * rx0, y0, Math.sin(a1) * rz0,
          Math.cos(a0) * rx0, y0, Math.sin(a0) * rz0
        );
        indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
      }
    }

    for (let i = 0; i < radialSegs; i++) {
      const a0 = startAngle + ((endAngle - startAngle) * i) / radialSegs;
      const a1 = startAngle + ((endAngle - startAngle) * (i + 1)) / radialSegs;
      const idx = positions.length / 3;
      positions.push(
        Math.cos(a0) * rx0, y0, Math.sin(a0) * rz0,
        Math.cos(a0) * rx1, y0, Math.sin(a0) * rz1,
        Math.cos(a1) * rx1, y0, Math.sin(a1) * rz1,
        Math.cos(a1) * rx0, y0, Math.sin(a1) * rz0
      );
      indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
    }

    if (s === steps - 1) {
      for (let i = 0; i < radialSegs; i++) {
        const a0 = startAngle + ((endAngle - startAngle) * i) / radialSegs;
        const a1 = startAngle + ((endAngle - startAngle) * (i + 1)) / radialSegs;
        const idx = positions.length / 3;
        positions.push(
          Math.cos(a0) * rx1, y1, Math.sin(a0) * rz1,
          Math.cos(a1) * rx1, y1, Math.sin(a1) * rz1,
          Math.cos(a1) * rx1, baseY, Math.sin(a1) * rz1,
          Math.cos(a0) * rx1, baseY, Math.sin(a0) * rz1
        );
        indices.push(idx, idx + 1, idx + 2, idx, idx + 2, idx + 3);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function createOverlaySheetGeometry(
  startAngle: number,
  endAngle: number,
  rInX: number,
  rInZ: number,
  rOutX: number,
  rOutZ: number,
  baseY: number,
  topY: number,
  radialSegs = 12
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  const lift = 0.56;
  for (let i = 0; i <= radialSegs; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / radialSegs;
    positions.push(
      Math.cos(a) * rInX, baseY + lift, Math.sin(a) * rInZ,
      Math.cos(a) * rOutX, topY + lift, Math.sin(a) * rOutZ
    );
  }
  for (let i = 0; i < radialSegs; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export const StadiumScene: React.FC<StadiumSceneProps> = ({
  match,
  stage,
  stands,
  selectedStand,
  hoveredStandId,
  selectedBlock,
  hoveredBlockId,
  seatsForBlock,
  selectedSeatIds,
  hoveredSeatId,
  onHoverStand,
  onSelectStand,
  onHoverBlock,
  onSelectBlock,
  onHoverSeat,
  onToggleSeat,
  onProjectedLabels,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    match,
    stage,
    stands,
    selectedStand,
    hoveredStandId,
    selectedBlock,
    hoveredBlockId,
    seatsForBlock,
    selectedSeatIds,
    hoveredSeatId,
    onHoverStand,
    onSelectStand,
    onHoverBlock,
    onSelectBlock,
    onHoverSeat,
    onToggleSeat,
    onProjectedLabels,
  });

  useEffect(() => {
    stateRef.current = {
      match,
      stage,
      stands,
      selectedStand,
      hoveredStandId,
      selectedBlock,
      hoveredBlockId,
      seatsForBlock,
      selectedSeatIds,
      hoveredSeatId,
      onHoverStand,
      onSelectStand,
      onHoverBlock,
      onSelectBlock,
      onHoverSeat,
      onToggleSeat,
      onProjectedLabels,
    };
  });

  const dynamicRefs = useRef<{
    scene?: THREE.Scene;
    stadiumGroup?: THREE.Group;
    standOverlays: Map<string, THREE.Mesh[]>;
    standHitMeshes: THREE.Mesh[];
    blockOverlays: Map<string, THREE.Mesh>;
    blockHitMeshes: THREE.Mesh[];
    seatMesh?: THREE.InstancedMesh;
    seatHaloGroup?: THREE.Group;
    bgSeatsMesh?: THREE.InstancedMesh;
    ribbonMat?: THREE.MeshStandardMaterial;
    ledBoardMesh?: THREE.Mesh;
    scoreboardMat?: THREE.MeshBasicMaterial;
    facadeMat?: THREE.MeshStandardMaterial;
    roofRingMat?: THREE.MeshStandardMaterial;
    roofGroup?: THREE.Group;
    standLabelAnchors: { id: string; pos: THREE.Vector3 }[];
    blockLabelAnchors: { id: string; standId: string; pos: THREE.Vector3 }[];
    currentVenueId?: string;
    currentBlockKey?: string;
    currentOrbitYaw: number;
    currentOrbitPitch: number;
    seatLookYaw: number;
    seatLookPitch: number;
    camPos: THREE.Vector3;
    camTarget: THREE.Vector3;
    targetCamPos: THREE.Vector3;
    targetCamLook: THREE.Vector3;
    lastStage: BookingStage;
  }>({
    standOverlays: new Map(),
    standHitMeshes: [],
    blockOverlays: new Map(),
    blockHitMeshes: [],
    standLabelAnchors: [],
    blockLabelAnchors: [],
    currentOrbitYaw: 0,
    currentOrbitPitch: 0,
    seatLookYaw: 0,
    seatLookPitch: 0,
    camPos: new THREE.Vector3(0, 62, 114),
    camTarget: new THREE.Vector3(0, -3, 0),
    targetCamPos: new THREE.Vector3(0, 62, 114),
    targetCamLook: new THREE.Vector3(0, -3, 0),
    lastStage: 'MATCH_SELECT',
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070911');
    scene.fog = new THREE.FogExp2('#111320', 0.0038);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.3, 620);
    camera.position.set(0, 62, 114);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const refs = dynamicRefs.current;
    refs.scene = scene;

    // 1. Rich Dusk Horizon Sky Dome + Twinkling Upper Twilight Stars
    const skyGeo = new THREE.SphereGeometry(290, 32, 22);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#040712') },
        midColor: { value: new THREE.Color('#141a30') },
        horizonColor: { value: new THREE.Color('#472f26') },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(horizonColor, midColor, smoothstep(-0.08, 0.24, h));
          col = mix(col, topColor, smoothstep(0.18, 0.72, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Faint night sky stars above horizon
    const starPositions: number[] = [];
    for (let i = 0; i < 420; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 240;
      starPositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi) + 18,
        r * Math.sin(phi) * Math.sin(theta)
      );
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.9, transparent: true, opacity: 0.55 })
      )
    );

    // 2. Cinematic Dusk & Stadium Floodlight Rig
    scene.add(new THREE.HemisphereLight(0xbcd3ff, 0x2e2119, 0.85));

    const duskKey = new THREE.DirectionalLight(0xffd0a1, 1.48);
    duskKey.position.set(82, 68, 56);
    duskKey.castShadow = true;
    duskKey.shadow.mapSize.set(2048, 2048);
    duskKey.shadow.camera.near = 15;
    duskKey.shadow.camera.far = 240;
    const sc = 76;
    duskKey.shadow.camera.left = -sc;
    duskKey.shadow.camera.right = sc;
    duskKey.shadow.camera.top = sc;
    duskKey.shadow.camera.bottom = -sc;
    duskKey.shadow.bias = -0.0004;
    scene.add(duskKey);

    const coolRim = new THREE.DirectionalLight(0x88b4ff, 0.72);
    coolRim.position.set(-86, 52, -62);
    scene.add(coolRim);

    const pitchFlood = new THREE.PointLight(0xfff6e5, 4.8, 175, 0.52);
    pitchFlood.position.set(0, 34, 0);
    scene.add(pitchFlood);

    // 3. Exterior Plaza, Approach Ramps & Stylized Illuminated Park Trees
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(240, 64),
      new THREE.MeshStandardMaterial({ color: 0x131317, roughness: 0.94, metalness: 0.08 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.25;
    ground.receiveShadow = true;
    scene.add(ground);

    // Stepped concrete exterior concourse apron
    const plinthOuter = new THREE.Mesh(
      new THREE.RingGeometry(49.5, 62, 72),
      new THREE.MeshStandardMaterial({ color: 0x262321, roughness: 0.84, metalness: 0.14 })
    );
    plinthOuter.rotation.x = -Math.PI / 2;
    plinthOuter.scale.set(1, 0.91, 1);
    plinthOuter.position.y = -0.12;
    plinthOuter.receiveShadow = true;
    scene.add(plinthOuter);

    const plinthEdge = new THREE.Mesh(
      new THREE.RingGeometry(62, 79, 72),
      new THREE.MeshStandardMaterial({ color: 0x1c1b1d, roughness: 0.9, metalness: 0.08 })
    );
    plinthEdge.rotation.x = -Math.PI / 2;
    plinthEdge.scale.set(1, 0.91, 1);
    plinthEdge.position.y = -0.17;
    plinthEdge.receiveShadow = true;
    scene.add(plinthEdge);

    // Park trees
    const trunkGeo = new THREE.CylinderGeometry(0.32, 0.5, 3.3, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95 });
    const canopyGeo = new THREE.DodecahedronGeometry(2.7, 1);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x263226, roughness: 0.88, metalness: 0.04 });
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 + (i % 3) * 0.06;
      const dist = 66 + (i % 4) * 8.2;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.6;
      trunk.castShadow = true;
      const canopy = new THREE.Mesh(canopyGeo, canopyMat);
      canopy.position.y = 4.3;
      canopy.scale.set(1, 0.88, 1);
      canopy.castShadow = true;
      tree.add(trunk, canopy);
      tree.position.set(Math.cos(a) * dist * 1.07, 0, Math.sin(a) * dist * 0.95);
      tree.scale.setScalar(0.8 + ((i * 17) % 10) * 0.055);
      scene.add(tree);
    }

    // Exterior warm streetlamp bollards
    const bollardGeo = new THREE.SphereGeometry(0.36, 8, 8);
    const bollardMat = new THREE.MeshBasicMaterial({ color: 0xffd296 });
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const b = new THREE.Mesh(bollardGeo, bollardMat);
      b.position.set(Math.cos(a) * 58.2, 0.9, Math.sin(a) * 53.0);
      scene.add(b);
    }

    // Main Stadium Group
    const stadiumGroup = new THREE.Group();
    scene.add(stadiumGroup);
    refs.stadiumGroup = stadiumGroup;

    // 4. Photorealistic Cricket Outfield & Pitch
    const fieldMesh = new THREE.Mesh(
      new THREE.CircleGeometry(STADIUM_METRICS.fieldRadiusX + 2.2, 72),
      new THREE.MeshStandardMaterial({
        map: createCricketFieldTexture(),
        roughness: 0.78,
        metalness: 0.06,
      })
    );
    fieldMesh.rotation.x = -Math.PI / 2;
    fieldMesh.scale.set(1, (STADIUM_METRICS.fieldRadiusZ + 2.2) / (STADIUM_METRICS.fieldRadiusX + 2.2), 1);
    fieldMesh.receiveShadow = true;
    stadiumGroup.add(fieldMesh);

    // 3D Wooden Stumps & Bails at both ends
    const stumpGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.84, 8);
    const stumpMat = new THREE.MeshStandardMaterial({ color: 0xf4e3b8, roughness: 0.45 });
    const bailGeo = new THREE.BoxGeometry(0.45, 0.055, 0.055);
    for (const endZ of [-3.5, 3.5]) {
      for (const sx of [-0.18, 0, 0.18]) {
        const stump = new THREE.Mesh(stumpGeo, stumpMat);
        stump.position.set(sx, 0.42, endZ);
        stadiumGroup.add(stump);
      }
      const bail = new THREE.Mesh(bailGeo, stumpMat);
      bail.position.set(0, 0.86, endZ);
      stadiumGroup.add(bail);
    }

    // Sightscreens
    const sightGeo = new THREE.BoxGeometry(7.2, 3.4, 0.35);
    const sightMat = new THREE.MeshStandardMaterial({
      color: 0xeef2f7,
      roughness: 0.65,
      emissive: 0x1e293b,
      emissiveIntensity: 0.16,
    });
    for (const sz of [-STADIUM_METRICS.boundaryRz - 2.6, STADIUM_METRICS.boundaryRz + 2.6]) {
      const sight = new THREE.Mesh(sightGeo, sightMat);
      sight.position.set(0, 1.7, sz);
      stadiumGroup.add(sight);
    }

    // Team Dugouts with tinted glass canopies
    const dugoutMat = new THREE.MeshStandardMaterial({ color: 0x151923, roughness: 0.45, metalness: 0.45 });
    const dugoutGlassMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.36,
      roughness: 0.12,
      metalness: 0.78,
    });
    for (const dz of [-7.5, 7.5]) {
      const dugout = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.52, 5.4), dugoutMat);
      base.position.y = 0.26;
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 5.6), dugoutMat);
      canopy.position.y = 1.64;
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 5.2), dugoutGlassMat);
      glass.position.y = 0.96;
      dugout.add(base, canopy, glass);
      dugout.position.set(-STADIUM_METRICS.boundaryRx - 1.7, 0, dz);
      stadiumGroup.add(dugout);
    }

    // Glowing LED Perimeter Sponsor Board Ring
    const ledGeo = new THREE.CylinderGeometry(
      STADIUM_METRICS.lowerInnerRx - 0.5,
      STADIUM_METRICS.lowerInnerRx - 0.5,
      1.35,
      72,
      1,
      true
    );
    const ledMesh = new THREE.Mesh(
      ledGeo,
      new THREE.MeshBasicMaterial({ map: createLedBoardTexture(match), side: THREE.DoubleSide })
    );
    ledMesh.scale.set(1, 1, STADIUM_METRICS.lowerInnerRz / STADIUM_METRICS.lowerInnerRx);
    ledMesh.position.y = 0.68;
    stadiumGroup.add(ledMesh);
    refs.ledBoardMesh = ledMesh;

    // 5. Realistic Ribbed Exterior Shell + 24 Structural Vertical Buttress Columns
    const facadeMat = new THREE.MeshStandardMaterial({
      map: createFacadeTexture(),
      color: 0x9e7d62,
      roughness: 0.44,
      metalness: 0.62,
      side: THREE.DoubleSide,
    });
    const facadeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(52.4, 50.8, 22.0, 72, 1, true),
      facadeMat
    );
    facadeMesh.scale.set(1, 1, 47.4 / 52.4);
    facadeMesh.position.y = 10.6;
    facadeMesh.castShadow = true;
    facadeMesh.receiveShadow = true;
    stadiumGroup.add(facadeMesh);
    refs.facadeMat = facadeMat;

    // Exterior vertical buttress columns
    const colGeo = new THREE.BoxGeometry(0.95, 22.6, 1.85);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x262934, roughness: 0.45, metalness: 0.72 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(Math.cos(a) * 52.2, 10.8, Math.sin(a) * 47.2);
      col.lookAt(0, 10.8, 0);
      stadiumGroup.add(col);
    }

    // 6. Illuminated Glass Corporate Hospitality Box Ring (between lower & upper tiers)
    const boxTex = createHospitalityBoxTexture();
    const boxRing = new THREE.Mesh(
      new THREE.CylinderGeometry(41.9, 41.9, 1.75, 72, 1, true),
      new THREE.MeshBasicMaterial({ map: boxTex, side: THREE.DoubleSide })
    );
    boxRing.scale.set(1, 1, 37.5 / 41.9);
    boxRing.position.y = 9.05;
    stadiumGroup.add(boxRing);

    // Dynamic Team Color LED Fascia Ribbon right beneath hospitality boxes
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0xe11d48,
      emissiveIntensity: 1.55,
      roughness: 0.2,
      side: THREE.DoubleSide,
    });
    const ribbonMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(41.2, 41.2, 0.65, 72, 1, true),
      ribbonMat
    );
    ribbonMesh.scale.set(1, 1, 36.8 / 41.2);
    ribbonMesh.position.y = 8.4;
    stadiumGroup.add(ribbonMesh);
    refs.ribbonMat = ribbonMat;

    // 7. Cantilevered Stadium Roof Canopy + 32 Radial Structural Steel Trusses + Floodlights + Beams
    const roofGroup = new THREE.Group();
    const roofRingMat = new THREE.MeshStandardMaterial({
      color: 0x222633,
      roughness: 0.4,
      metalness: 0.68,
      side: THREE.DoubleSide,
    });
    const roofRing = new THREE.Mesh(new THREE.RingGeometry(36.0, 53.8, 72, 2), roofRingMat);
    roofRing.rotation.x = -Math.PI / 2;
    roofRing.scale.set(1, 48.2 / 53.8, 1);
    roofRing.position.y = 21.5;
    roofRing.castShadow = true;
    roofGroup.add(roofRing);
    refs.roofRingMat = roofRingMat;

    // 32 Radial cantilevered steel truss ribs beneath roof edge
    const trussGeo = new THREE.BoxGeometry(0.45, 0.65, 16.5);
    const trussMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.85 });
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const midRx = 45.2;
      const midRz = 40.6;
      const rib = new THREE.Mesh(trussGeo, trussMat);
      rib.position.set(Math.cos(a) * midRx, 21.08, Math.sin(a) * midRz);
      rib.lookAt(0, 21.08, 0);
      roofGroup.add(rib);
    }

    // Metallic brushed outer halo rim
    const roofRim = new THREE.Mesh(
      new THREE.TorusGeometry(53.6, 0.72, 10, 80),
      new THREE.MeshStandardMaterial({ color: 0xdcc0a2, roughness: 0.28, metalness: 0.88 })
    );
    roofRim.rotation.x = Math.PI / 2;
    roofRim.scale.set(1, 48.1 / 53.6, 1);
    roofRim.position.y = 21.55;
    roofGroup.add(roofRim);

    // Giant 3D Stadium LED Video Scoreboard mounted opposite the North Pavilion
    const scoreboardMat = new THREE.MeshBasicMaterial({ map: createScoreboardTexture(match) });
    const sbFrame = new THREE.Mesh(
      new THREE.BoxGeometry(18.6, 7.2, 0.9),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.8 })
    );
    sbFrame.position.set(0, 17.6, -42.5);
    roofGroup.add(sbFrame);
    const sbScreen = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 6.5), scoreboardMat);
    sbScreen.position.set(0, 17.6, -41.98);
    roofGroup.add(sbScreen);
    refs.scoreboardMat = scoreboardMat;

    // Under-roof LED ring light panels + warm halos
    const glowTex = createGlowTexture();
    const lightFixtureGeo = new THREE.BoxGeometry(3.0, 0.4, 0.95);
    const lightFixtureMat = new THREE.MeshBasicMaterial({ color: 0xfff8e7 });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const fx = Math.cos(a) * 37.6;
      const fz = Math.sin(a) * 33.8;
      const fixture = new THREE.Mesh(lightFixtureGeo, lightFixtureMat);
      fixture.position.set(fx, 20.95, fz);
      fixture.lookAt(0, 2, 0);
      roofGroup.add(fixture);

      if (i % 2 === 0) {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xfff0d4,
            transparent: true,
            opacity: 0.56,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        sprite.position.set(fx, 20.8, fz);
        sprite.scale.set(10, 10, 1);
        roofGroup.add(sprite);
      }
    }

    // 4 Tall Iconic Floodlight Towers + Soft Atmospheric Volumetric Beams
    const pylonGeo = new THREE.CylinderGeometry(0.45, 0.95, 15.0, 8);
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x1e222e, metalness: 0.72, roughness: 0.38 });
    const headGeo = new THREE.BoxGeometry(6.0, 2.5, 0.85);
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff4dd,
      transparent: true,
      opacity: 0.048,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    for (const a of [0.7, Math.PI - 0.7, Math.PI + 0.7, Math.PI * 2 - 0.7]) {
      const px = Math.cos(a) * 51.8;
      const pz = Math.sin(a) * 46.8;
      const pylon = new THREE.Mesh(pylonGeo, pylonMat);
      pylon.position.set(px, 28.4, pz);
      roofGroup.add(pylon);

      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(px * 0.97, 35.6, pz * 0.97);
      head.lookAt(0, 0, 0);
      roofGroup.add(head);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xfff4dd,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.position.copy(head.position);
      halo.scale.set(17.5, 17.5, 1);
      roofGroup.add(halo);

      // Soft volumetric light cone aiming down onto the pitch
      const start = head.position.clone();
      const target = new THREE.Vector3(0, 0, 0);
      const len = start.distanceTo(target);
      const beam = new THREE.Mesh(new THREE.ConeGeometry(16, len, 18, 1, true), beamMat);
      beam.position.copy(start.clone().lerp(target, 0.5));
      beam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, -1, 0),
        target.clone().sub(start).normalize()
      );
      roofGroup.add(beam);
    }

    stadiumGroup.add(roofGroup);
    refs.roofGroup = roofGroup;

    // 8. Background Instanced 3D Seats across the entire bowl (with subtle warm aisle gap lights!)
    const seatGeoSingle = createSeatGeometry();
    const bgSeatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, metalness: 0.16 });
    const dummy = new THREE.Object3D();
    const totalBgSeats = 2600;
    const bgSeatsMesh = new THREE.InstancedMesh(seatGeoSingle, bgSeatMat, totalBgSeats);
    const tmpColor = new THREE.Color();
    let bi = 0;
    for (let ring = 0; ring < 2; ring++) {
      const isLower = ring === 0;
      const rows = 5;
      const perRow = Math.floor(totalBgSeats / (2 * rows));
      const rInX = isLower ? STADIUM_METRICS.lowerInnerRx : STADIUM_METRICS.upperInnerRx;
      const rInZ = isLower ? STADIUM_METRICS.lowerInnerRz : STADIUM_METRICS.upperInnerRz;
      const rOutX = isLower ? STADIUM_METRICS.lowerOuterRx : STADIUM_METRICS.upperOuterRx;
      const rOutZ = isLower ? STADIUM_METRICS.lowerOuterRz : STADIUM_METRICS.upperOuterRz;
      const baseY = isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY;
      const topY = isLower ? STADIUM_METRICS.lowerTopY : STADIUM_METRICS.upperTopY;

      for (let r = 0; r < rows; r++) {
        const t = (r + 0.5) / rows;
        const rx = rInX + (rOutX - rInX) * t;
        const rz = rInZ + (rOutZ - rInZ) * t;
        const y = baseY + (topY - baseY) * t + 0.25;
        for (let s = 0; s < perRow && bi < totalBgSeats; s++) {
          const a = (s / perRow) * Math.PI * 2;
          const x = Math.cos(a) * rx;
          const z = Math.sin(a) * rz;
          dummy.position.set(x, y, z);
          dummy.rotation.set(0, Math.atan2(-x, -z), 0);
          dummy.scale.set(1.22, 1.0, 1.12);
          dummy.updateMatrix();
          bgSeatsMesh.setMatrixAt(bi, dummy.matrix);
          const shade = (s * 17 + r * 31) % 7 === 0 ? 0x242934 : (r + s) % 3 === 0 ? 0x3b63a3 : 0x294473;
          tmpColor.setHex(shade);
          bgSeatsMesh.setColorAt(bi, tmpColor);
          bi++;
        }
      }
    }
    bgSeatsMesh.instanceMatrix.needsUpdate = true;
    if (bgSeatsMesh.instanceColor) bgSeatsMesh.instanceColor.needsUpdate = true;
    stadiumGroup.add(bgSeatsMesh);
    refs.bgSeatsMesh = bgSeatsMesh;

    // Warm aisle stairway strip lights running radially up between the 8 stands
    const aisleLightGeo = new THREE.BoxGeometry(0.18, 0.14, 0.35);
    const aisleLightMat = new THREE.MeshBasicMaterial({ color: 0xffd699 });
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 - Math.PI / 8 + (i * Math.PI * 2) / 8;
      for (const tier of [0, 1]) {
        const isLower = tier === 0;
        for (let k = 0; k < 5; k++) {
          const t = (k + 0.5) / 5;
          const rx =
            (isLower ? STADIUM_METRICS.lowerInnerRx : STADIUM_METRICS.upperInnerRx) +
            ((isLower ? STADIUM_METRICS.lowerOuterRx : STADIUM_METRICS.upperOuterRx) -
              (isLower ? STADIUM_METRICS.lowerInnerRx : STADIUM_METRICS.upperInnerRx)) *
              t;
          const rz =
            (isLower ? STADIUM_METRICS.lowerInnerRz : STADIUM_METRICS.upperInnerRz) +
            ((isLower ? STADIUM_METRICS.lowerOuterRz : STADIUM_METRICS.upperOuterRz) -
              (isLower ? STADIUM_METRICS.lowerInnerRz : STADIUM_METRICS.upperInnerRz)) *
              t;
          const y =
            (isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY) +
            ((isLower ? STADIUM_METRICS.lowerTopY : STADIUM_METRICS.upperTopY) -
              (isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY)) *
              t +
            0.3;
          const step = new THREE.Mesh(aisleLightGeo, aisleLightMat);
          step.position.set(Math.cos(a) * rx, y, Math.sin(a) * rz);
          step.lookAt(0, y, 0);
          stadiumGroup.add(step);
        }
      }
    }

    const seatHaloGroup = new THREE.Group();
    stadiumGroup.add(seatHaloGroup);
    refs.seatHaloGroup = seatHaloGroup;

    // Raycasting & Pointer Interactions
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let isDragging = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let pointerMoved = 0;

    const updatePointerNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handleRaycastHover = (clientX: number, clientY: number) => {
      const st = stateRef.current;
      updatePointerNDC(clientX, clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      if (st.stage === 'STAND_SELECT') {
        const hits = raycaster.intersectObjects(refs.standHitMeshes, false);
        if (hits.length > 0) {
          const standId = hits[0].object.userData.standId as string;
          if (standId !== st.hoveredStandId) st.onHoverStand(standId);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          if (st.hoveredStandId !== null) st.onHoverStand(null);
          renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
        }
      } else if (st.stage === 'BLOCK_SELECT' && st.selectedStand) {
        const activeHits = refs.blockHitMeshes.filter((m) => m.userData.standId === st.selectedStand!.id);
        const hits = raycaster.intersectObjects(activeHits, false);
        if (hits.length > 0) {
          const blockId = hits[0].object.userData.blockId as string;
          if (blockId !== st.hoveredBlockId) st.onHoverBlock(blockId);
          renderer.domElement.style.cursor = 'pointer';
        } else {
          if (st.hoveredBlockId !== null) st.onHoverBlock(null);
          renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
        }
      } else if (st.stage === 'SEAT_SELECT' && refs.seatMesh) {
        const hits = raycaster.intersectObject(refs.seatMesh, false);
        if (hits.length > 0 && hits[0].instanceId !== undefined) {
          const seat = st.seatsForBlock[hits[0].instanceId];
          if (seat && seat.status === 'available') {
            if (seat.id !== st.hoveredSeatId) st.onHoverSeat(seat.id);
            renderer.domElement.style.cursor = 'pointer';
          } else {
            if (st.hoveredSeatId !== null) st.onHoverSeat(null);
            renderer.domElement.style.cursor = 'not-allowed';
          }
        } else {
          if (st.hoveredSeatId !== null) st.onHoverSeat(null);
          renderer.domElement.style.cursor = isDragging ? 'grabbing' : 'grab';
        }
      } else {
        renderer.domElement.style.cursor = st.stage === 'SEAT_VIEW' ? (isDragging ? 'grabbing' : 'grab') : 'default';
      }
    };

    const handleClickTap = (clientX: number, clientY: number) => {
      const st = stateRef.current;
      updatePointerNDC(clientX, clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      if (st.stage === 'STAND_SELECT') {
        const hits = raycaster.intersectObjects(refs.standHitMeshes, false);
        if (hits.length > 0) {
          const standId = hits[0].object.userData.standId as string;
          const stand = st.stands.find((s) => s.id === standId);
          if (stand) st.onSelectStand(stand);
        }
      } else if (st.stage === 'BLOCK_SELECT' && st.selectedStand) {
        const activeHits = refs.blockHitMeshes.filter((m) => m.userData.standId === st.selectedStand!.id);
        const hits = raycaster.intersectObjects(activeHits, false);
        if (hits.length > 0) {
          const blockId = hits[0].object.userData.blockId as string;
          const block = st.selectedStand.blocks.find((b) => b.id === blockId);
          if (block) st.onSelectBlock(block);
        }
      } else if (st.stage === 'SEAT_SELECT' && refs.seatMesh) {
        const hits = raycaster.intersectObject(refs.seatMesh, false);
        if (hits.length > 0 && hits[0].instanceId !== undefined) {
          const seat = st.seatsForBlock[hits[0].instanceId];
          if (seat && seat.status === 'available') st.onToggleSeat(seat);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      pointerMoved = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastPtrX;
        const dy = e.clientY - lastPtrY;
        lastPtrX = e.clientX;
        lastPtrY = e.clientY;
        pointerMoved += Math.abs(dx) + Math.abs(dy);

        const st = stateRef.current;
        if (st.stage === 'STAND_SELECT' || st.stage === 'MATCH_SELECT') {
          refs.currentOrbitYaw -= dx * 0.0045;
          refs.currentOrbitPitch = Math.max(-0.22, Math.min(0.28, refs.currentOrbitPitch + dy * 0.003));
        } else if (st.stage === 'SEAT_VIEW') {
          refs.seatLookYaw = Math.max(-0.95, Math.min(0.95, refs.seatLookYaw - dx * 0.0042));
          refs.seatLookPitch = Math.max(-0.24, Math.min(0.32, refs.seatLookPitch - dy * 0.003));
        }
      }
      if (!isDragging || pointerMoved < 8) handleRaycastHover(e.clientX, e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && pointerMoved < 10) handleClickTap(e.clientX, e.clientY);
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      stateRef.current.onHoverStand(null);
      stateRef.current.onHoverBlock(null);
      stateRef.current.onHoverSeat(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const resize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = w < h ? 52 : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let rafId = 0;
    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    let labelFrameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;

      const isPortrait = camera.aspect < 0.85;
      const distScale = isPortrait ? 1.32 : 1.0;

      if (refs.lastStage !== st.stage) {
        if (st.stage === 'SEAT_VIEW') {
          refs.seatLookYaw = 0;
          refs.seatLookPitch = 0;
        }
        if (st.stage === 'STAND_SELECT') {
          refs.currentOrbitPitch = 0;
        }
        refs.lastStage = st.stage;
      }

      if (st.stage === 'MATCH_SELECT') {
        const autoYaw = elapsed * 0.085 + refs.currentOrbitYaw;
        const radius = (isPortrait ? 136 : 114) * distScale * (isPortrait ? 0.92 : 1.0);
        const heightY = isPortrait ? 78 : 62 + refs.currentOrbitPitch * 28;
        refs.targetCamPos.set(Math.sin(autoYaw) * radius, heightY, Math.cos(autoYaw) * radius);
        refs.targetCamLook.set(0, isPortrait ? -6 : -3, 0);
      } else if (st.stage === 'STAND_SELECT') {
        const yaw = refs.currentOrbitYaw;
        const r = 14 + Math.max(0, refs.currentOrbitPitch * 40);
        refs.targetCamPos.set(
          Math.sin(yaw) * r,
          (isPortrait ? 218 : 136) - refs.currentOrbitPitch * 28,
          Math.cos(yaw) * r
        );
        refs.targetCamLook.set(0, isPortrait ? -2 : 0, 0);
      } else if (st.stage === 'BLOCK_SELECT' && st.selectedStand) {
        const midAngle = (st.selectedStand.startAngle + st.selectedStand.endAngle) / 2;
        const oppR = isPortrait ? 32 : 12;
        refs.targetCamPos.set(-Math.cos(midAngle) * oppR, isPortrait ? 30 : 22, -Math.sin(midAngle) * oppR);
        refs.targetCamLook.set(Math.cos(midAngle) * 41, isPortrait ? 8.2 : 9.4, Math.sin(midAngle) * 37);
      } else if (st.stage === 'SEAT_SELECT' && st.selectedStand && st.selectedBlock) {
        const stand = st.selectedStand;
        const block = st.selectedBlock;
        const isLower = block.tier === 'Lower';
        const span = stand.endAngle - stand.startAngle;
        const bm = 0.025;
        const blockSpan = (span - bm * 4) / 3;
        const bAngle = stand.startAngle + bm + (block.angleIndex + 0.5) * (blockSpan + bm);

        const lookRX = isLower ? 36.8 : 46.2;
        const lookRZ = isLower ? 32.5 : 41.6;
        const lookY = isLower ? 4.8 : 13.6;

        const pullBack = isPortrait ? 22 : 17.5;
        refs.targetCamPos.set(
          Math.cos(bAngle) * (lookRX - pullBack),
          lookY + (isPortrait ? 11.5 : 8.5),
          Math.sin(bAngle) * (lookRZ - pullBack * 0.9)
        );
        refs.targetCamLook.set(Math.cos(bAngle) * lookRX, lookY - 0.6, Math.sin(bAngle) * lookRZ);
      } else if (
        (st.stage === 'SEAT_VIEW' || st.stage === 'TICKET_CONFIRM') &&
        st.selectedStand &&
        st.selectedBlock
      ) {
        const chosen = st.seatsForBlock.filter((s) => st.selectedSeatIds.includes(s.id));
        let sx = 0, sy = 10, sz = 0;
        if (chosen.length > 0) {
          chosen.forEach((s) => { sx += s.worldX; sy += s.worldY; sz += s.worldZ; });
          sx /= chosen.length;
          sy = sy / chosen.length + 1.4;
          sz /= chosen.length;
        } else {
          const mid = st.seatsForBlock[Math.floor(st.seatsForBlock.length / 2)];
          if (mid) { sx = mid.worldX; sy = mid.worldY + 1.4; sz = mid.worldZ; }
        }
        const inward = new THREE.Vector3(-sx, 0, -sz).normalize();
        const eyeX = sx + inward.x * 1.15;
        const eyeZ = sz + inward.z * 1.15;
        refs.targetCamPos.set(eyeX, sy, eyeZ);

        const swayYaw = st.stage === 'TICKET_CONFIRM' ? Math.sin(elapsed * 0.35) * 0.08 : refs.seatLookYaw;
        const swayPitch = st.stage === 'TICKET_CONFIRM' ? 0.02 : refs.seatLookPitch;
        const finalYaw = Math.atan2(-inward.x, -inward.z) + Math.PI + swayYaw;
        refs.targetCamLook.set(
          eyeX + Math.sin(finalYaw) * 36,
          Math.max(-2, 1.8 + swayPitch * 22),
          eyeZ + Math.cos(finalYaw) * 36
        );
      }

      const lerpAlpha = st.stage === 'SEAT_VIEW' ? 1 - Math.exp(-4.2 * dt) : 1 - Math.exp(-3.4 * dt);
      refs.camPos.lerp(refs.targetCamPos, lerpAlpha);
      refs.camTarget.lerp(refs.targetCamLook, lerpAlpha);
      camera.position.copy(refs.camPos);
      camera.lookAt(refs.camTarget);

      if (refs.roofGroup) {
        refs.roofGroup.visible =
          st.stage === 'MATCH_SELECT' || st.stage === 'SEAT_VIEW' || st.stage === 'TICKET_CONFIRM';
      }
      if (refs.bgSeatsMesh) {
        refs.bgSeatsMesh.visible = st.stage !== 'SEAT_SELECT';
      }
      if (refs.seatHaloGroup) {
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.14;
        refs.seatHaloGroup.children.forEach((child) => child.scale.set(pulse, 1, pulse));
      }
      if (refs.ledBoardMesh) {
        const mat = refs.ledBoardMesh.material as THREE.MeshBasicMaterial;
        if (mat.map) mat.map.offset.x = 1 - ((elapsed * 0.025) % 1);
      }

      renderer.render(scene, camera);

      labelFrameCounter++;
      if (st.onProjectedLabels && labelFrameCounter % 2 === 0) {
        const w = renderer.domElement.clientWidth;
        const h = renderer.domElement.clientHeight;
        const projStands: ProjectedLabel[] =
          st.stage === 'STAND_SELECT'
            ? refs.standLabelAnchors.map((a) => {
                tmpVec.copy(a.pos).project(camera);
                return {
                  id: a.id,
                  x: (tmpVec.x * 0.5 + 0.5) * w,
                  y: (-tmpVec.y * 0.5 + 0.5) * h,
                  visible: tmpVec.z < 1 && tmpVec.x > -1.06 && tmpVec.x < 1.06 && tmpVec.y > -1.06 && tmpVec.y < 1.06,
                };
              })
            : [];
        const projBlocks: ProjectedLabel[] =
          st.stage === 'BLOCK_SELECT' && st.selectedStand
            ? refs.blockLabelAnchors
                .filter((a) => a.standId === st.selectedStand!.id)
                .map((a) => {
                  tmpVec.copy(a.pos).project(camera);
                  return {
                    id: a.id,
                    x: (tmpVec.x * 0.5 + 0.5) * w,
                    y: (-tmpVec.y * 0.5 + 0.5) * h,
                    visible: tmpVec.z < 1 && tmpVec.x > -1.06 && tmpVec.x < 1.06 && tmpVec.y > -1.06 && tmpVec.y < 1.06,
                  };
                })
            : [];
        st.onProjectedLabels({ stands: projStands, blocks: projBlocks });
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  // Dynamically update stadium facade, scoreboard, LED boards, team ribbon & stands per match
  useEffect(() => {
    const refs = dynamicRefs.current;
    const stadiumGroup = refs.stadiumGroup;
    if (!stadiumGroup) return;

    const venue = VENUES[match.venueId];
    const homeTeam = TEAMS[match.homeTeam];

    if (refs.ribbonMat) {
      refs.ribbonMat.color.setHex(homeTeam.ribbonHex);
      refs.ribbonMat.emissive.setHex(homeTeam.ribbonHex);
    }
    if (refs.facadeMat) refs.facadeMat.color.setHex(venue.exteriorGlow);
    if (refs.roofRingMat) refs.roofRingMat.color.setHex(venue.roofTint);
    if (refs.ledBoardMesh) {
      const oldMat = refs.ledBoardMesh.material as THREE.MeshBasicMaterial;
      oldMat.map?.dispose();
      oldMat.map = createLedBoardTexture(match);
      oldMat.needsUpdate = true;
    }
    if (refs.scoreboardMat) {
      refs.scoreboardMat.map?.dispose();
      refs.scoreboardMat.map = createScoreboardTexture(match);
      refs.scoreboardMat.needsUpdate = true;
    }

    const oldBowl = stadiumGroup.getObjectByName('stands-bowl-group');
    if (oldBowl) {
      oldBowl.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => mm.dispose());
      });
      stadiumGroup.remove(oldBowl);
    }

    const bowlGroup = new THREE.Group();
    bowlGroup.name = 'stands-bowl-group';
    refs.standOverlays.clear();
    refs.standHitMeshes = [];
    refs.blockOverlays.clear();
    refs.blockHitMeshes = [];
    refs.standLabelAnchors = [];
    refs.blockLabelAnchors = [];

    const concreteLowerMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.85, metalness: 0.12 });
    const concreteUpperMat = new THREE.MeshStandardMaterial({ color: 0x2f3440, roughness: 0.88, metalness: 0.1 });

    stands.forEach((stand) => {
      const lowerMesh = new THREE.Mesh(
        createOvalSectorGeometry(
          stand.startAngle, stand.endAngle,
          STADIUM_METRICS.lowerInnerRx, STADIUM_METRICS.lowerInnerRz,
          STADIUM_METRICS.lowerOuterRx, STADIUM_METRICS.lowerOuterRz,
          STADIUM_METRICS.lowerBaseY, STADIUM_METRICS.lowerTopY,
          12, 7
        ),
        concreteLowerMat.clone()
      );
      lowerMesh.receiveShadow = true;
      lowerMesh.userData.standId = stand.id;
      bowlGroup.add(lowerMesh);

      const upperMesh = new THREE.Mesh(
        createOvalSectorGeometry(
          stand.startAngle, stand.endAngle,
          STADIUM_METRICS.upperInnerRx, STADIUM_METRICS.upperInnerRz,
          STADIUM_METRICS.upperOuterRx, STADIUM_METRICS.upperOuterRz,
          STADIUM_METRICS.upperBaseY, STADIUM_METRICS.upperTopY,
          12, 7
        ),
        concreteUpperMat.clone()
      );
      upperMesh.receiveShadow = true;
      upperMesh.userData.standId = stand.id;
      bowlGroup.add(upperMesh);

      const makeOverlayMat = () =>
        new THREE.MeshBasicMaterial({
          color: 0x3b82f6, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
        });
      const loMesh = new THREE.Mesh(
        createOverlaySheetGeometry(
          stand.startAngle, stand.endAngle,
          STADIUM_METRICS.lowerInnerRx, STADIUM_METRICS.lowerInnerRz,
          STADIUM_METRICS.lowerOuterRx, STADIUM_METRICS.lowerOuterRz,
          STADIUM_METRICS.lowerBaseY, STADIUM_METRICS.lowerTopY
        ),
        makeOverlayMat()
      );
      const uoMesh = new THREE.Mesh(
        createOverlaySheetGeometry(
          stand.startAngle, stand.endAngle,
          STADIUM_METRICS.upperInnerRx, STADIUM_METRICS.upperInnerRz,
          STADIUM_METRICS.upperOuterRx, STADIUM_METRICS.upperOuterRz,
          STADIUM_METRICS.upperBaseY, STADIUM_METRICS.upperTopY
        ),
        makeOverlayMat()
      );
      loMesh.userData.standId = stand.id;
      uoMesh.userData.standId = stand.id;
      bowlGroup.add(loMesh, uoMesh);
      refs.standOverlays.set(stand.id, [loMesh, uoMesh]);
      refs.standHitMeshes.push(loMesh, uoMesh);

      const midA = (stand.startAngle + stand.endAngle) / 2;
      refs.standLabelAnchors.push({
        id: stand.id,
        pos: new THREE.Vector3(Math.cos(midA) * 41, 16, Math.sin(midA) * 37),
      });

      const span = stand.endAngle - stand.startAngle;
      const bm = 0.025;
      const bSpan = (span - bm * 4) / 3;
      stand.blocks.forEach((block) => {
        const isLower = block.tier === 'Lower';
        const bStart = stand.startAngle + bm + block.angleIndex * (bSpan + bm);
        const bEnd = bStart + bSpan;
        const bMid = (bStart + bEnd) / 2;
        const bMesh = new THREE.Mesh(
          createOverlaySheetGeometry(
            bStart, bEnd,
            isLower ? STADIUM_METRICS.lowerInnerRx : STADIUM_METRICS.upperInnerRx,
            isLower ? STADIUM_METRICS.lowerInnerRz : STADIUM_METRICS.upperInnerRz,
            isLower ? STADIUM_METRICS.lowerOuterRx : STADIUM_METRICS.upperOuterRx,
            isLower ? STADIUM_METRICS.lowerOuterRz : STADIUM_METRICS.upperOuterRz,
            isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY,
            isLower ? STADIUM_METRICS.lowerTopY : STADIUM_METRICS.upperTopY,
            6
          ),
          makeOverlayMat()
        );
        bMesh.userData.standId = stand.id;
        bMesh.userData.blockId = block.id;
        bowlGroup.add(bMesh);
        refs.blockOverlays.set(block.id, bMesh);
        refs.blockHitMeshes.push(bMesh);

        refs.blockLabelAnchors.push({
          id: block.id,
          standId: stand.id,
          pos: new THREE.Vector3(
            Math.cos(bMid) * (isLower ? 36.8 : 46.2),
            ((isLower ? STADIUM_METRICS.lowerBaseY : STADIUM_METRICS.upperBaseY) +
              (isLower ? STADIUM_METRICS.lowerTopY : STADIUM_METRICS.upperTopY)) / 2 + 2.1,
            Math.sin(bMid) * (isLower ? 32.6 : 41.8)
          ),
        });
      });
    });

    stadiumGroup.add(bowlGroup);
    refs.currentVenueId = match.venueId;
  }, [match, stands]);

  useEffect(() => {
    const refs = dynamicRefs.current;
    refs.standOverlays.forEach((meshes, standId) => {
      const targetOpacity =
        stage === 'STAND_SELECT' ? (hoveredStandId === standId ? 0.56 : selectedStand?.id === standId ? 0.25 : 0) : 0;
      meshes.forEach((m) => {
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.opacity = targetOpacity;
        mat.color.setHex(hoveredStandId === standId ? 0x3b82f6 : 0x60a5fa);
      });
    });
    refs.blockOverlays.forEach((mesh, blockId) => {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (stage === 'BLOCK_SELECT' && mesh.userData.standId === selectedStand?.id) {
        mat.opacity = hoveredBlockId === blockId ? 0.62 : 0.14;
        mat.color.setHex(hoveredBlockId === blockId ? 0x3b82f6 : 0x1e40af);
      } else {
        mat.opacity = 0;
      }
    });
  }, [stage, hoveredStandId, selectedStand, hoveredBlockId]);

  useEffect(() => {
    const refs = dynamicRefs.current;
    const stadiumGroup = refs.stadiumGroup;
    if (!stadiumGroup || !refs.seatHaloGroup) return;

    const showBlockSeats = stage === 'SEAT_SELECT' || stage === 'SEAT_VIEW' || stage === 'TICKET_CONFIRM';
    if (!showBlockSeats || seatsForBlock.length === 0) {
      if (refs.seatMesh) refs.seatMesh.visible = false;
      refs.seatHaloGroup.clear();
      return;
    }

    const blockKey = `${match.id}-${selectedBlock?.id ?? ''}`;
    if (!refs.seatMesh || refs.currentBlockKey !== blockKey) {
      if (refs.seatMesh) {
        stadiumGroup.remove(refs.seatMesh);
        refs.seatMesh.geometry.dispose();
        (refs.seatMesh.material as THREE.Material).dispose();
      }
      const seatGeo = createSeatGeometry();
      const seatMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.22 });
      const instanced = new THREE.InstancedMesh(seatGeo, seatMat, seatsForBlock.length);
      instanced.receiveShadow = true;
      const dummy = new THREE.Object3D();
      seatsForBlock.forEach((seat, idx) => {
        dummy.position.set(seat.worldX, seat.worldY, seat.worldZ);
        dummy.rotation.set(0, seat.facingYaw, 0);
        dummy.scale.set(1.06, 1.08, 1.06);
        dummy.updateMatrix();
        instanced.setMatrixAt(idx, dummy.matrix);
      });
      instanced.instanceMatrix.needsUpdate = true;
      stadiumGroup.add(instanced);
      refs.seatMesh = instanced;
      refs.currentBlockKey = blockKey;
    }

    refs.seatMesh.visible = true;
    const color = new THREE.Color();
    refs.seatHaloGroup.clear();
    const haloGeo = new THREE.RingGeometry(0.32, 0.56, 20);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false,
    });

    seatsForBlock.forEach((seat, idx) => {
      const isSelected = selectedSeatIds.includes(seat.id);
      const isHovered = hoveredSeatId === seat.id;
      if (isSelected) {
        color.setHex(0x3b82f6);
        const ring = new THREE.Mesh(haloGeo, haloMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(seat.worldX, seat.worldY + 0.16, seat.worldZ);
        refs.seatHaloGroup!.add(ring);

        const glowPoint = new THREE.Mesh(
          new THREE.BoxGeometry(0.58, 0.62, 0.52),
          new THREE.MeshBasicMaterial({
            color: 0x60a5fa, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false,
          })
        );
        glowPoint.position.set(seat.worldX, seat.worldY + 0.36, seat.worldZ);
        glowPoint.rotation.y = seat.facingYaw;
        refs.seatHaloGroup!.add(glowPoint);
      } else if (seat.status === 'taken') {
        color.setHex(0x232732);
      } else if (isHovered) {
        color.setHex(0x93c5fd);
      } else {
        color.setHex(0x526b96);
      }
      refs.seatMesh!.setColorAt(idx, color);
    });
    if (refs.seatMesh.instanceColor) refs.seatMesh.instanceColor.needsUpdate = true;
  }, [match.id, stage, selectedBlock, seatsForBlock, selectedSeatIds, hoveredSeatId]);

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 w-full h-full touch-none select-none transition-[filter] duration-700 ${
        stage === 'TICKET_CONFIRM' ? 'blur-[10px] brightness-[0.72] scale-[1.03]' : ''
      }`}
    />
  );
};
