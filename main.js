import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * ====================================================================
 * WARM ISOMETRIC FLOATING ISLANDS PORTFOLIO (HIGH PERFORMANCE OPTIMIZED)
 * Dedicated to Graphics Engineering: ADAS OpenGL, Unreal, Unity & Math.
 * - 0 GC Allocation in Render Loop (Pre-allocated buffers & vectors)
 * - Shared Materials & Geometries across all Islands & Props
 * - Throttled Raycasting on Pointer Move
 * - Overview-First Model: Menus & Telemetry hidden until activated
 * ====================================================================
 */

// --- 1. RENDERER & SCENE SETUP ---
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

const skyColor = 0x88c4c0;
scene.background = new THREE.Color(skyColor);
scene.fog = new THREE.FogExp2(skyColor, 0.012);

// Dynamic Frustum for Orthographic Camera
const overviewFrustum = 32.0;
const worldFrustum = 17.0;
let currentFrustum = overviewFrustum;
let targetFrustum = overviewFrustum;
let isOverviewMode = true;

const aspect = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(
  -currentFrustum * aspect / 2,
   currentFrustum * aspect / 2,
   currentFrustum / 2,
  -currentFrustum / 2,
  -200,
   500
);

const isoOffset = new THREE.Vector3(26, 30, 26);
const overviewOffset = new THREE.Vector3(32, 38, 32);

camera.position.set(overviewOffset.x, overviewOffset.y, overviewOffset.z);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
  stencil: false,
  depth: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minZoom = 0.5;
controls.maxZoom = 2.4;
controls.target.set(0, 0, 0);

// --- 2. WARM SUNLIT LIGHTING ---
const sunLight = new THREE.DirectionalLight(0xfff3d1, 2.4);
sunLight.position.set(32, 48, 24);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 120;
sunLight.shadow.camera.left = -28;
sunLight.shadow.camera.right = 28;
sunLight.shadow.camera.top = 28;
sunLight.shadow.camera.bottom = -28;
sunLight.shadow.bias = -0.0004;
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0xffeed6, 0.8);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xd4f0f0, 0x6e885d, 0.65);
scene.add(hemiLight);

// --- 3. OPTIMIZED SHARED MATERIALS & GEOMETRIES (BATCH REUSE) ---
const sharedMaterials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x6da34d, flatShading: true, roughness: 0.8 }),
  soil: new THREE.MeshStandardMaterial({ color: 0x785338, flatShading: true, roughness: 0.95 }),
  rock: new THREE.MeshStandardMaterial({ color: 0x384252, flatShading: true, roughness: 0.9 }),
  water: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.85 }),
  foam: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  pineTrunk: new THREE.MeshStandardMaterial({ color: 0x5a3e28, flatShading: true }),
  pineLeaves: new THREE.MeshStandardMaterial({ color: 0x315c38, flatShading: true, roughness: 0.8 }),
  cottageWall: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, flatShading: true }),
  cottageRoof: new THREE.MeshStandardMaterial({ color: 0xba5338, flatShading: true }),
  cottageChimney: new THREE.MeshStandardMaterial({ color: 0x64748b, flatShading: true }),
  cottageDoor: new THREE.MeshStandardMaterial({ color: 0x7c4e2d }),
  cloud: new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.9, transparent: true, opacity: 0.9 })
};

const sharedGeometries = {
  pineTrunk: new THREE.CylinderGeometry(0.1, 0.15, 0.7, 5),
  pineTier1: new THREE.ConeGeometry(0.8, 1.0, 5),
  pineTier2: new THREE.ConeGeometry(0.6, 0.8, 5),
  cottageBody: new THREE.BoxGeometry(1.6, 1.0, 1.2),
  cottageRoof: (() => {
    const g = new THREE.ConeGeometry(1.3, 0.8, 4);
    g.rotateY(Math.PI / 4);
    return g;
  })(),
  cottageChimney: new THREE.BoxGeometry(0.25, 0.6, 0.25),
  cottageDoor: new THREE.BoxGeometry(0.3, 0.5, 0.05),
  cloudPuff1: new THREE.DodecahedronGeometry(1.0, 0),
  cloudPuff2: new THREE.DodecahedronGeometry(0.75, 0),
  cloudPuff3: new THREE.DodecahedronGeometry(0.7, 0)
};

const clickableIslands = [];
const islandBeacons = [];
const waterfalls = [];

function createFloatingIslandBase(radius = 5.2, depth = 4.2, hasWaterfall = true) {
  const group = new THREE.Group();

  // 1. Lush Green Grass Top Surface
  const grassGeo = new THREE.CylinderGeometry(radius, radius * 0.96, 0.7, 16);
  const pos = grassGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.2) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const bump = Math.sin(x * 0.8) * Math.cos(z * 0.8) * 0.22;
      pos.setY(i, y + bump);
    }
  }
  grassGeo.computeVertexNormals();

  const grassMesh = new THREE.Mesh(grassGeo, sharedMaterials.grass);
  grassMesh.position.y = 0;
  grassMesh.receiveShadow = true;
  group.add(grassMesh);

  // 2. Earthy Soil Rim
  const soilGeo = new THREE.CylinderGeometry(radius * 0.97, radius * 0.9, 0.45, 14);
  const soilMesh = new THREE.Mesh(soilGeo, sharedMaterials.soil);
  soilMesh.position.y = -0.45;
  soilMesh.receiveShadow = true;
  group.add(soilMesh);

  // 3. Faceted Dark Granite/Rock Underside
  const rockGeo = new THREE.CylinderGeometry(radius * 0.9, 0.35, depth, 12, 4);
  const rockPos = rockGeo.attributes.position;
  for (let i = 0; i < rockPos.count; i++) {
    const y = rockPos.getY(i);
    const x = rockPos.getX(i);
    const z = rockPos.getZ(i);
    const jitter = (Math.sin(x * 3.0 + y * 2.0) + Math.cos(z * 3.0)) * 0.25;
    rockPos.setX(i, x + jitter);
    rockPos.setZ(i, z + jitter);
  }
  rockGeo.computeVertexNormals();

  const rockMesh = new THREE.Mesh(rockGeo, sharedMaterials.rock);
  rockMesh.position.y = -0.7 - depth / 2;
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;
  group.add(rockMesh);

  // 4. Cascading Waterfall
  if (hasWaterfall) {
    const wfGeo = new THREE.PlaneGeometry(1.2, depth + 1.2, 4, 8);
    const wfMesh = new THREE.Mesh(wfGeo, sharedMaterials.water);
    wfMesh.position.set(radius * 0.88, -(depth / 2) - 0.2, 0);
    wfMesh.rotation.y = Math.PI / 2;
    group.add(wfMesh);
    waterfalls.push(wfMesh);

    const foamGeo = new THREE.RingGeometry(0.3, 1.0, 8);
    foamGeo.rotateX(-Math.PI / 2);
    const foam = new THREE.Mesh(foamGeo, sharedMaterials.foam);
    foam.position.set(radius * 0.88, -depth - 0.6, 0);
    group.add(foam);
  }

  return group;
}

// Low-poly Pine Tree (Zero allocation: Reuses shared geometries & materials)
function createPineTree(scale = 1.0) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(sharedGeometries.pineTrunk, sharedMaterials.pineTrunk);
  trunk.position.y = 0.35;
  trunk.castShadow = true;
  tree.add(trunk);

  const t1 = new THREE.Mesh(sharedGeometries.pineTier1, sharedMaterials.pineLeaves);
  t1.position.y = 1.0;
  t1.castShadow = true;
  tree.add(t1);

  const t2 = new THREE.Mesh(sharedGeometries.pineTier2, sharedMaterials.pineLeaves);
  t2.position.y = 1.5;
  t2.castShadow = true;
  tree.add(t2);

  tree.scale.set(scale, scale, scale);
  return tree;
}

// Low-poly Cottage (Zero allocation: Reuses shared geometries & materials)
function createCottage() {
  const cottage = new THREE.Group();

  const body = new THREE.Mesh(sharedGeometries.cottageBody, sharedMaterials.cottageWall);
  body.position.y = 0.5;
  body.castShadow = true;
  cottage.add(body);

  const roof = new THREE.Mesh(sharedGeometries.cottageRoof, sharedMaterials.cottageRoof);
  roof.position.y = 1.35;
  roof.scale.set(1.1, 1.0, 0.85);
  roof.castShadow = true;
  cottage.add(roof);

  const chimney = new THREE.Mesh(sharedGeometries.cottageChimney, sharedMaterials.cottageChimney);
  chimney.position.set(0.4, 1.45, 0.2);
  cottage.add(chimney);

  const door = new THREE.Mesh(sharedGeometries.cottageDoor, sharedMaterials.cottageDoor);
  door.position.set(0, 0.35, 0.61);
  cottage.add(door);

  return cottage;
}

// Floating Interactive World Beacon
function createWorldBeacon(islandIndex) {
  const beaconGroup = new THREE.Group();

  const diamondGeo = new THREE.OctahedronGeometry(0.45, 0);
  const diamondMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.6,
    metalness: 0.8,
    roughness: 0.2
  });
  const diamond = new THREE.Mesh(diamondGeo, diamondMat);
  beaconGroup.add(diamond);

  const ringGeo = new THREE.RingGeometry(0.65, 0.85, 16);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.7
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.y = -0.4;
  beaconGroup.add(ring);

  beaconGroup.position.set(0, 4.2, 0);
  beaconGroup.userData.islandIndex = islandIndex;

  return { group: beaconGroup, diamond, ring };
}

// --- 4. BUILD THE 4 WORLDS ---

// ====================================================================
// WORLD 0: ADAS & OPENGL SIMULATION (ZERO GC BUFFER UPDATES)
// ====================================================================
const island0 = new THREE.Group();
island0.position.set(0, 0, 0);
const base0 = createFloatingIslandBase(5.6, 4.4, true);
island0.add(base0);

const roadGeo = new THREE.PlaneGeometry(3.8, 7.8);
roadGeo.rotateX(-Math.PI / 2);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
const road = new THREE.Mesh(roadGeo, roadMat);
road.position.set(0, 0.36, 0);
road.receiveShadow = true;
island0.add(road);

// Vehicle
const vehicleGroup = new THREE.Group();
const carCenterPos = new THREE.Vector3(0, 0.35, 0.8);

const carBody = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 0.42, 3.2),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, flatShading: true, metalness: 0.6, roughness: 0.3 })
);
carBody.position.y = 0.45;
carBody.castShadow = true;
vehicleGroup.add(carBody);

const carCabin = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 0.42, 1.7),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, flatShading: true, roughness: 0.2 })
);
carCabin.position.set(0, 0.8, -0.2);
carCabin.castShadow = true;
vehicleGroup.add(carCabin);

const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, flatShading: true });
const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8);
wheelGeo.rotateZ(Math.PI / 2);

[[-0.78, 0.3, 0.9], [0.78, 0.3, 0.9], [-0.78, 0.3, -0.9], [0.78, 0.3, -0.9]].forEach(([x, y, z]) => {
  const w = new THREE.Mesh(wheelGeo, wheelMat);
  w.position.set(x, y, z);
  vehicleGroup.add(w);
});
vehicleGroup.position.copy(carCenterPos);
island0.add(vehicleGroup);

// --- ZERO-GC STEERING GUIDELINES (Pre-allocated static buffers) ---
const guidelinesGroup = new THREE.Group();
guidelinesGroup.position.set(0, 0.38, 0);
island0.add(guidelinesGroup);

const steeringSegments = 24;
const leftLinePos = new Float32Array((steeringSegments + 1) * 3);
const rightLinePos = new Float32Array((steeringSegments + 1) * 3);

const leftLineGeo = new THREE.BufferGeometry();
leftLineGeo.setAttribute('position', new THREE.BufferAttribute(leftLinePos, 3));
const rightLineGeo = new THREE.BufferGeometry();
rightLineGeo.setAttribute('position', new THREE.BufferAttribute(rightLinePos, 3));

const lineBasicMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 2 });
const leftLineMesh = new THREE.Line(leftLineGeo, lineBasicMat);
const rightLineMesh = new THREE.Line(rightLineGeo, lineBasicMat);
guidelinesGroup.add(leftLineMesh, rightLineMesh);

// Pre-allocate 3 distance notches with fixed 6-element buffers (Zero garbage collection)
const notchConfigs = [
  { f: 0.25, color: 0xf43f5e }, // 1.2m Red
  { f: 0.55, color: 0xf59e0b }, // 2.6m Amber
  { f: 0.85, color: 0x10b981 }  // 4.0m Green
];

const distanceNotchLines = notchConfigs.map(cfg => {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  const mesh = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: cfg.color, linewidth: 3 }));
  guidelinesGroup.add(mesh);
  return { mesh, cfg };
});

let currentSteeringAngle = 0;

function updateSteeringGuidelines(angleDeg) {
  currentSteeringAngle = angleDeg;
  const rad = THREE.MathUtils.degToRad(angleDeg);
  const rearZ = carCenterPos.z - 0.9;
  const halfW = 0.75;
  const arcDist = 4.8;

  const statSteeringHud = document.querySelector('#stat-steering-hud');
  if (statSteeringHud) {
    statSteeringHud.textContent = `${angleDeg > 0 ? '+' : ''}${angleDeg.toFixed(1)}°`;
  }

  const isStraight = Math.abs(angleDeg) < 0.5;
  const R = isStraight ? 0 : 2.0 / Math.tan(rad);
  const invR = isStraight ? 0 : 1 / Math.abs(R);
  const signR = R > 0 ? -1 : 1;

  for (let i = 0; i <= steeringSegments; i++) {
    const fraction = i / steeringSegments;
    let lx, lz, rx, rz;

    if (isStraight) {
      const z = rearZ - fraction * arcDist;
      lx = -halfW;
      rx = halfW;
      lz = rz = z;
    } else {
      const a = signR * (fraction * arcDist * invR);
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const cx = R - R * cosA;
      const cz = rearZ - R * sinA;

      lx = cx - halfW * cosA;
      lz = cz - halfW * sinA;
      rx = cx + halfW * cosA;
      rz = cz + halfW * sinA;
    }

    const idx = i * 3;
    leftLinePos[idx] = lx;
    leftLinePos[idx + 1] = 0.02;
    leftLinePos[idx + 2] = lz;

    rightLinePos[idx] = rx;
    rightLinePos[idx + 1] = 0.02;
    rightLinePos[idx + 2] = rz;
  }

  leftLineGeo.attributes.position.needsUpdate = true;
  rightLineGeo.attributes.position.needsUpdate = true;

  // Update distance notch positions in-place
  distanceNotchLines.forEach(({ mesh, cfg }) => {
    const segIdx = Math.floor(cfg.f * steeringSegments);
    const i3 = segIdx * 3;
    const posArr = mesh.geometry.attributes.position.array;

    posArr[0] = leftLinePos[i3];
    posArr[1] = 0.02;
    posArr[2] = leftLinePos[i3 + 2];

    posArr[3] = rightLinePos[i3];
    posArr[4] = 0.02;
    posArr[5] = rightLinePos[i3 + 2];

    mesh.geometry.attributes.position.needsUpdate = true;
  });
}
updateSteeringGuidelines(0);

// Parking Slot
const parkingSlotsGroup = new THREE.Group();
const slotLineMat = new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 });
const slotPts = [
  new THREE.Vector3(-1.2, 0.38, -1.0), new THREE.Vector3(1.2, 0.38, -1.0),
  new THREE.Vector3(1.2, 0.38, -3.4), new THREE.Vector3(-1.2, 0.38, -3.4),
  new THREE.Vector3(-1.2, 0.38, -1.0)
];
parkingSlotsGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(slotPts), slotLineMat));
island0.add(parkingSlotsGroup);

// --- OPTIMIZED RUBBER-BAND ELASTIC PROXIMITY SPLINE ---
const rubberBandGroup = new THREE.Group();
island0.add(rubberBandGroup);

const bandSampleCount = 96;
const rubberBandPositions = new Float32Array((bandSampleCount + 1) * 3);
const rubberBandColors = new Float32Array((bandSampleCount + 1) * 3);

const rubberBandGeometry = new THREE.BufferGeometry();
rubberBandGeometry.setAttribute('position', new THREE.BufferAttribute(rubberBandPositions, 3));
rubberBandGeometry.setAttribute('color', new THREE.BufferAttribute(rubberBandColors, 3));

const rubberBandMaterial = new THREE.LineBasicMaterial({
  vertexColors: true,
  linewidth: 3,
  transparent: true,
  opacity: 0.95
});
const rubberBandLine = new THREE.Line(rubberBandGeometry, rubberBandMaterial);
rubberBandGroup.add(rubberBandLine);

// Obstacle
const obstacleGroup = new THREE.Group();
const cone = new THREE.Mesh(
  new THREE.ConeGeometry(0.35, 0.85, 6),
  new THREE.MeshStandardMaterial({ color: 0xf97316, flatShading: true, roughness: 0.4 })
);
cone.position.y = 0.42;
cone.castShadow = true;
obstacleGroup.add(cone);

const coneBox = new THREE.BoxHelper(cone, 0xf59e0b);
coneBox.material.transparent = true;
coneBox.material.opacity = 0.85;
obstacleGroup.add(coneBox);

const obsRing = new THREE.Mesh(
  new THREE.RingGeometry(0.35, 0.45, 16),
  new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
);
obsRing.rotation.x = -Math.PI / 2;
obsRing.position.y = 0.02;
obstacleGroup.add(obsRing);

island0.add(obstacleGroup);

let obstacleAngleRad = THREE.MathUtils.degToRad(45);
let obstacleDistance = 1.8;
let isAutoPatrol = true;

const baseEnvelopeHalfWidth = 1.85;
const baseEnvelopeHalfLength = 2.65;
const superellipseExponent = 2.6;
const invExp = 2 / superellipseExponent;
const PI2 = Math.PI * 2;
const invBandCount = 1 / bandSampleCount;

function updateRubberBandSpline() {
  const obsX = carCenterPos.x + Math.sin(obstacleAngleRad) * (obstacleDistance * 1.05);
  const obsZ = carCenterPos.z + Math.cos(obstacleAngleRad) * (obstacleDistance * 1.35);
  obstacleGroup.position.set(obsX, 0.38, obsZ);

  let maxSquishDepth = 0;
  const positions = rubberBandPositions;
  const colors = rubberBandColors;

  for (let i = 0; i <= bandSampleCount; i++) {
    const idx = i % bandSampleCount;
    const theta = idx * invBandCount * PI2;

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    const signCos = cosT >= 0 ? 1 : -1;
    const signSin = sinT >= 0 ? 1 : -1;

    const baseX = carCenterPos.x + signCos * Math.pow(Math.abs(cosT), invExp) * baseEnvelopeHalfWidth;
    const baseZ = carCenterPos.z + signSin * Math.pow(Math.abs(sinT), invExp) * baseEnvelopeHalfLength;

    const toBaseX = baseX - carCenterPos.x;
    const toBaseZ = baseZ - carCenterPos.z;
    const lenBase = Math.hypot(toBaseX, toBaseZ);
    const dirX = toBaseX / lenBase;
    const dirZ = toBaseZ / lenBase;

    const distToObs = Math.hypot(baseX - obsX, baseZ - obsZ);
    const influenceRadius = 1.65;
    let squish = 0;

    if (distToObs < influenceRadius) {
      const normalizedDist = distToObs / influenceRadius;
      const falloff = Math.exp(-Math.pow(normalizedDist * 2.2, 2));
      const penetration = Math.max(0, influenceRadius - distToObs);
      squish = Math.min(penetration * 1.15 * falloff, lenBase - 0.95);

      if (squish > maxSquishDepth) {
        maxSquishDepth = squish;
      }
    }

    const defX = baseX - dirX * squish;
    const defZ = baseZ - dirZ * squish;
    const i3 = i * 3;

    positions[i3] = defX;
    positions[i3 + 1] = 0.385;
    positions[i3 + 2] = defZ;

    const squishRatio = Math.min(1.0, squish / 0.85);
    if (squishRatio < 0.08) {
      colors[i3] = 0.22;
      colors[i3 + 1] = 0.74;
      colors[i3 + 2] = 0.97;
    } else if (squishRatio < 0.5) {
      const t = (squishRatio - 0.08) / 0.42;
      colors[i3] = 0.22 + 0.74 * t;
      colors[i3 + 1] = 0.74 - 0.12 * t;
      colors[i3 + 2] = 0.97 - 0.93 * t;
    } else {
      const t = Math.min(1.0, (squishRatio - 0.5) / 0.5);
      colors[i3] = 0.96;
      colors[i3 + 1] = 0.62 - 0.37 * t;
      colors[i3 + 2] = 0.04 + 0.19 * t;
    }
  }

  rubberBandGeometry.attributes.position.needsUpdate = true;
  rubberBandGeometry.attributes.color.needsUpdate = true;

  const bubbleStatusEl = document.querySelector('#stat-bubble-status');
  if (bubbleStatusEl) {
    if (maxSquishDepth > 0.45) {
      bubbleStatusEl.textContent = 'CRITICAL SQUISH';
      bubbleStatusEl.className = 'status-critical';
    } else if (maxSquishDepth > 0.1) {
      bubbleStatusEl.textContent = 'DEFLECTED';
      bubbleStatusEl.className = 'status-warn';
    } else {
      bubbleStatusEl.textContent = 'CLEAR';
      bubbleStatusEl.className = 'status-safe';
    }
  }

  const distValEl = document.querySelector('#obstacle-dist-val');
  if (distValEl) {
    distValEl.textContent = maxSquishDepth > 0.1 ? `-${maxSquishDepth.toFixed(2)}m (Squished)` : 'Normal (Safe)';
  }
}
updateRubberBandSpline();

const p1 = createPineTree(0.9); p1.position.set(-3.2, 0.35, 1.8); island0.add(p1);
const p2 = createPineTree(1.1); p2.position.set(-3.4, 0.35, -1.6); island0.add(p2);
const p3 = createPineTree(0.8); p3.position.set(3.2, 0.35, 2.0); island0.add(p3);

const beacon0 = createWorldBeacon(0);
island0.add(beacon0.group);
islandBeacons.push(beacon0);

// ====================================================================
// WORLD 1: UNREAL ENGINE & SHADERS
// ====================================================================
const island1 = new THREE.Group();
island1.position.set(22, 1.2, -8);
const base1 = createFloatingIslandBase(5.2, 4.0, true);
island1.add(base1);

const mountainGroup = new THREE.Group();
const mtnMat = new THREE.MeshStandardMaterial({ color: 0x475569, flatShading: true, roughness: 0.9 });
const mtnGeo = new THREE.ConeGeometry(2.4, 3.8, 6);
const mtn1 = new THREE.Mesh(mtnGeo, mtnMat);
mtn1.position.set(-1.8, 1.9, -1.6);
mtn1.castShadow = true;
mountainGroup.add(mtn1);

const mtn2 = new THREE.Mesh(mtnGeo, mtnMat);
mtn2.position.set(-0.2, 2.3, -2.4);
mtn2.scale.set(1.2, 1.2, 1.2);
mtn2.castShadow = true;
mountainGroup.add(mtn2);

const arch = new THREE.Mesh(
  new THREE.CylinderGeometry(0.8, 0.8, 1.2, 6, 1, false, 0, Math.PI),
  new THREE.MeshStandardMaterial({ color: 0x1e293b, flatShading: true })
);
arch.position.set(-1.0, 0.6, -1.2);
arch.rotation.z = Math.PI / 2;
mountainGroup.add(arch);
island1.add(mountainGroup);

const crystalGeo = new THREE.OctahedronGeometry(0.9, 0);
const crystalMat = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  metalness: 0.85,
  roughness: 0.15,
  emissive: 0x78350f,
  emissiveIntensity: 0.3
});
const crystal = new THREE.Mesh(crystalGeo, crystalMat);
crystal.position.set(1.2, 1.8, 0.8);
crystal.castShadow = true;
island1.add(crystal);

const pedestal = new THREE.Mesh(
  new THREE.CylinderGeometry(0.5, 0.7, 0.9, 6),
  new THREE.MeshStandardMaterial({ color: 0x334155, flatShading: true })
);
pedestal.position.set(1.2, 0.8, 0.8);
pedestal.castShadow = true;
island1.add(pedestal);

const uP1 = createPineTree(1.2); uP1.position.set(2.8, 0.35, -2.0); island1.add(uP1);
const uP2 = createPineTree(0.9); uP2.position.set(3.4, 0.35, 0.4); island1.add(uP2);

const beacon1 = createWorldBeacon(1);
island1.add(beacon1.group);
islandBeacons.push(beacon1);

// ====================================================================
// WORLD 2: UNITY SYSTEMS & GAMEPLAY
// ====================================================================
const island2 = new THREE.Group();
island2.position.set(12, -0.8, 22);
const base2 = createFloatingIslandBase(5.4, 4.2, true);
island2.add(base2);

const cottage = createCottage();
cottage.position.set(-1.6, 0.35, -1.4);
island2.add(cottage);

const pathGeo = new THREE.PlaneGeometry(1.2, 4.2, 4, 8);
pathGeo.rotateX(-Math.PI / 2);
const pathMat = new THREE.MeshStandardMaterial({ color: 0x926c48, roughness: 0.95 });
const path = new THREE.Mesh(pathGeo, pathMat);
path.position.set(0.2, 0.36, 0.5);
path.rotation.y = 0.3;
path.receiveShadow = true;
island2.add(path);

const coinGroup = new THREE.Group();
const coinGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.08, 12);
coinGeo.rotateZ(Math.PI / 2);
const coinMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  metalness: 0.8,
  roughness: 0.2,
  emissive: 0xd97706,
  emissiveIntensity: 0.2
});
const coinMesh = new THREE.Mesh(coinGeo, coinMat);
coinMesh.position.set(1.4, 1.4, 1.2);
coinMesh.castShadow = true;
coinGroup.add(coinMesh);
island2.add(coinGroup);

const fenceMat = new THREE.MeshStandardMaterial({ color: 0x785338, flatShading: true });
const fencePostGeo = new THREE.BoxGeometry(0.08, 0.5, 0.08);

[-0.8, -0.2, 0.4, 1.0].forEach((z) => {
  const post = new THREE.Mesh(fencePostGeo, fenceMat);
  post.position.set(-2.8, 0.55, z);
  post.castShadow = true;
  island2.add(post);
});
const fenceRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 2.0), fenceMat);
fenceRail.position.set(-2.8, 0.65, 0.1);
island2.add(fenceRail);

const uP3 = createPineTree(1.0); uP3.position.set(2.4, 0.35, -2.4); island2.add(uP3);
const uP4 = createPineTree(0.7); uP4.position.set(3.0, 0.35, -1.2); island2.add(uP4);

const beacon2 = createWorldBeacon(2);
island2.add(beacon2.group);
islandBeacons.push(beacon2);

// ====================================================================
// WORLD 3: CORE GRAPHICS & MATHEMATICS
// ====================================================================
const island3 = new THREE.Group();
island3.position.set(-18, 0.5, 14);
const base3 = createFloatingIslandBase(5.0, 4.0, true);
island3.add(base3);

const pillarMat = new THREE.MeshStandardMaterial({ color: 0x475569, flatShading: true });
const pillarPositions = [[-1.4, -1.2], [-0.5, -1.6], [0.5, -1.6], [1.4, -1.2]];
pillarPositions.forEach(([x, z], i) => {
  const h = 1.2 + i * 0.35;
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.4, h, 0.4), pillarMat);
  pillar.position.set(x, 0.35 + h / 2, z);
  pillar.castShadow = true;
  island3.add(pillar);
});

const wireGeo = new THREE.IcosahedronGeometry(0.85, 1);
const wireMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  wireframe: true,
  emissive: 0x0284c7,
  emissiveIntensity: 0.4
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
wireMesh.position.set(0, 1.8, 0.8);
island3.add(wireMesh);

const gizmoGroup = new THREE.Group();
const axisLength = 1.0;
const xArr = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), axisLength, 0xef4444, 0.2, 0.1);
const yArr = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), axisLength, 0x10b981, 0.2, 0.1);
const zArr = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 0), axisLength, 0x3b82f6, 0.2, 0.1);
gizmoGroup.add(xArr, yArr, zArr);
gizmoGroup.position.set(0, 0.8, 0.8);
island3.add(gizmoGroup);

const beacon3 = createWorldBeacon(3);
island3.add(beacon3.group);
islandBeacons.push(beacon3);

// Master World Data
const worlds = [
  {
    index: 0,
    icon: '🚗',
    group: island0,
    name: 'Valeo ADAS Graphics World',
    domain: 'Automotive OpenGL ES / C++ / Embedded GPU',
    badge: 'Valeo ADAS',
    target: new THREE.Vector3(0, 0.8, 0),
    basePosY: 0,
    bobPhase: 0,
    description: 'Real-time 360° elastic rubber-band proximity envelope around the vehicle that dynamically squishes when obstacles approach, combined with Ackermann steering trajectory arcs and parking slot demarcations under ASIL-B constraints.'
  },
  {
    index: 1,
    icon: '⚡',
    group: island1,
    name: 'Shaders & WebGL Systems World',
    domain: 'GLSL / WebGL / C++ OpenGL / Cloth Sim',
    badge: 'Target US & Shaders',
    target: new THREE.Vector3(22, 1.8, -8),
    basePosY: 1.2,
    bobPhase: 1.8,
    description: 'High-fidelity WebGL virtual try-on engine for Target (US), custom C++ OpenGL rendering engine, cloth simulation, and point-cache shaders that eliminate z-tearing on moving avatar bodies.'
  },
  {
    index: 2,
    icon: '🎮',
    group: island2,
    name: 'Engine Architecture & Volumetrics World',
    domain: 'Unity URP / Ray Marching / Memory Systems',
    badge: 'The Lost House MMO',
    target: new THREE.Vector3(12, 0.2, 22),
    basePosY: -0.8,
    bobPhase: 3.5,
    description: 'Architecture for large-scale MMO "The Lost House", mobile-optimized cloud ray-marching shaders, dynamic volumetric fog, and 0-GC procedural tilemap map builder using UniTask.'
  },
  {
    index: 3,
    icon: '⚙️',
    group: island3,
    name: '3D Math, IK & Systems World',
    domain: 'Linear Algebra / Inverse Kinematics / AI Trees',
    badge: 'Udemy 1000+ Students',
    target: new THREE.Vector3(-18, 1.2, 14),
    basePosY: 0.5,
    bobPhase: 5.2,
    description: 'Deep 3D mathematics, custom Inverse Kinematics (IK) FPS controller from scratch, visual behavior tree node editor, and foundational C++ computer vision at Robert Bosch.'
  }
];

worlds.forEach((w) => {
  scene.add(w.group);
  w.group.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.islandIndex = w.index;
      clickableIslands.push(obj);
    }
  });
});

// --- 5. FLOATING AIR CLOUDS (Zero-Allocation Batching) ---
const cloudsGroup = new THREE.Group();
scene.add(cloudsGroup);

function createCloud(x, y, z, scale = 1.0) {
  const cloud = new THREE.Group();

  const puff1 = new THREE.Mesh(sharedGeometries.cloudPuff1, sharedMaterials.cloud);
  cloud.add(puff1);

  const puff2 = new THREE.Mesh(sharedGeometries.cloudPuff2, sharedMaterials.cloud);
  puff2.position.set(0.9, -0.1, 0.1);
  cloud.add(puff2);

  const puff3 = new THREE.Mesh(sharedGeometries.cloudPuff3, sharedMaterials.cloud);
  puff3.position.set(-0.8, -0.15, 0);
  cloud.add(puff3);

  cloud.position.set(x, y, z);
  cloud.scale.set(scale, scale, scale);
  cloudsGroup.add(cloud);
}

createCloud(-8, 3.5, -14, 1.4);
createCloud(14, 4.0, 6, 1.8);
createCloud(-22, 2.8, -6, 1.2);
createCloud(28, 5.0, -18, 1.6);
createCloud(2, -2.5, 26, 1.5);

// --- 6. OVERVIEW & DIVE-INTO-WORLD CONTROLLERS ---
let currentWorldIndex = 0;
let targetLookAt = new THREE.Vector3(0, 0, 0);
let targetCamPos = overviewOffset.clone();
let isTransitioning = false;
let lastScrollTime = 0;

// Grab persistent UI references (these always exist in DOM)
const worldPopupMenu = document.querySelector('#world-popup-menu');
const overviewPrompt = document.querySelector('#overview-prompt');
const telemetryPanel = document.querySelector('#telemetry-panel');

let currentPage = 'home';

// ── PAGE SWITCHER ──────────────────────────────────────────
function switchPage(pageName, diveIndex = null) {
  currentPage = pageName;

  const pageHome    = document.querySelector('#page-home');
  const pageBlog    = document.querySelector('#page-blog');
  const pagePortfolio = document.querySelector('#page-portfolio');
  const footerNav   = document.querySelector('#portfolio-footer');

  // Update all nav buttons across both home-nav and ph-page-nav
  document.querySelectorAll('[data-page]').forEach((el) => {
    if (el.tagName === 'BUTTON') {
      el.classList.toggle('active', el.dataset.page === pageName);
    }
  });

  if (pageName === 'home') {
    pageHome?.classList.remove('page-hidden');
    pageBlog?.classList.add('page-hidden');
    pagePortfolio?.classList.add('page-hidden');
    // Hide all portfolio UI
    if (worldPopupMenu) { worldPopupMenu.classList.remove('open'); worldPopupMenu.classList.add('hidden'); }
    if (telemetryPanel) { telemetryPanel.classList.remove('open'); telemetryPanel.classList.add('hidden'); }
    if (overviewPrompt) overviewPrompt.classList.add('hidden');
    if (footerNav) footerNav.classList.add('hidden');
    // Reset camera to distant overview
    _returnToOverview(34.0);

  } else if (pageName === 'portfolio') {
    pageHome?.classList.add('page-hidden');
    pageBlog?.classList.add('page-hidden');
    pagePortfolio?.classList.remove('page-hidden');
    if (footerNav) footerNav.classList.remove('hidden');

    if (diveIndex !== null) {
      diveIntoWorld(diveIndex);
    } else {
      returnToOverview(); // shows overview-prompt + resets camera
    }

  } else if (pageName === 'blog') {
    pageHome?.classList.add('page-hidden');
    pageBlog?.classList.remove('page-hidden');
    pagePortfolio?.classList.add('page-hidden');
    if (worldPopupMenu) { worldPopupMenu.classList.remove('open'); worldPopupMenu.classList.add('hidden'); }
    if (telemetryPanel) { telemetryPanel.classList.remove('open'); telemetryPanel.classList.add('hidden'); }
    if (overviewPrompt) overviewPrompt.classList.add('hidden');
    if (footerNav) footerNav.classList.add('hidden');
    _returnToOverview(34.0);
  }
}

// Internal camera reset — does NOT touch page visibility
function _returnToOverview(customFrustum = overviewFrustum) {
  isOverviewMode = true;
  targetFrustum = customFrustum;
  targetLookAt.set(0, 0, 0);
  targetCamPos.copy(overviewOffset);
  isTransitioning = true;
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.island-pill').forEach(p => p.classList.remove('active'));
  islandBeacons.forEach(b => b.group.visible = true);
}

// Public "back to overview" (stays in portfolio, hides popup)
function returnToOverview() {
  if (worldPopupMenu) { worldPopupMenu.classList.remove('open'); worldPopupMenu.classList.add('hidden'); }
  if (telemetryPanel) { telemetryPanel.classList.remove('open'); telemetryPanel.classList.add('hidden'); }
  if (overviewPrompt) overviewPrompt.classList.remove('hidden');
  _returnToOverview();
}

function diveIntoWorld(index) {
  const newIndex = ((index % worlds.length) + worlds.length) % worlds.length;
  currentWorldIndex = newIndex;
  const activeWorld = worlds[newIndex];

  isOverviewMode = false;
  targetFrustum = worldFrustum;
  targetLookAt.copy(activeWorld.target);
  targetCamPos.copy(activeWorld.target).add(isoOffset);
  isTransitioning = true;

  if (overviewPrompt) overviewPrompt.classList.add('hidden');

  // TELEMETRY PANEL IS ONLY SHOWN WHEN ADAS IS ENABLED (WORLD 0)
  if (telemetryPanel) {
    if (newIndex === 0) {
      telemetryPanel.classList.remove('hidden');
      telemetryPanel.classList.add('open');
    } else {
      telemetryPanel.classList.remove('open');
      telemetryPanel.classList.add('hidden');
    }
  }

  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', parseInt(tab.dataset.index) === newIndex);
  });
  document.querySelectorAll('.island-pill').forEach((pill) => {
    pill.classList.toggle('active', parseInt(pill.dataset.index) === newIndex);
  });

  islandBeacons.forEach((b, i) => b.group.visible = i !== newIndex);

  renderWorldPopupMenu(activeWorld);
}

function renderWorldPopupMenu(world) {
  document.querySelector('#world-icon').textContent = world.icon;
  document.querySelector('#world-number').textContent = `WORLD ${world.index + 1} / 4`;
  document.querySelector('#world-tech-badge').textContent = world.badge;
  document.querySelector('#world-name').textContent = world.name;
  document.querySelector('#world-domain').textContent = world.domain;

  const contentContainer = document.querySelector('#world-dynamic-content');
  if (!contentContainer) return;

  let html = `<div class="world-desc-card">${world.description}</div>`;

  if (world.index === 0) {
    html += `
      <span class="section-label">🫧 Rubber-Band Proximity Controls</span>
      
      <div class="control-group">
        <label for="obstacle-orbit-slider">
          <span>Obstacle Angle around Car:</span>
          <span id="obstacle-orbit-val" class="highlight">${Math.round(THREE.MathUtils.radToDeg(obstacleAngleRad)) % 360}°</span>
        </label>
        <div class="slider-wrapper">
          <input type="range" id="obstacle-orbit-slider" min="0" max="360" value="${Math.round(THREE.MathUtils.radToDeg(obstacleAngleRad)) % 360}" step="1" />
        </div>
        <small class="hint">Slide to push the rubber band inward at any angle</small>
      </div>

      <div class="control-group">
        <label for="obstacle-dist-slider">
          <span>Proximity Penetration:</span>
          <span id="obstacle-dist-val" class="highlight">Squished</span>
        </label>
        <div class="slider-wrapper">
          <input type="range" id="obstacle-dist-slider" min="12" max="38" value="${Math.round(obstacleDistance * 10)}" step="1" />
        </div>
      </div>

      <span class="section-label" style="margin-top: 10px;">📐 Dynamic Steering Guidelines</span>
      <div class="control-group">
        <label for="steering-slider">
          <span>Ackermann Steering Angle:</span>
          <span id="steering-val" class="highlight">${currentSteeringAngle}°</span>
        </label>
        <div class="slider-wrapper">
          <input type="range" id="steering-slider" min="-35" max="35" value="${currentSteeringAngle}" step="1" />
          <button id="btn-recenter" class="icon-btn" title="Center Steering">⟲</button>
        </div>
        <small class="hint">Use A / D or arrow keys to steer</small>
      </div>

      <div class="toggles-row">
        <label class="toggle-label">
          <input type="checkbox" id="toggle-telemetry" checked />
          <span>Show Live Engine Telemetry Panel</span>
        </label>
        <label class="toggle-label">
          <input type="checkbox" id="toggle-autopatrol" ${isAutoPatrol ? 'checked' : ''} />
          <span>Auto-Patrol Obstacle (Live Continuous Squish)</span>
        </label>
        <label class="toggle-label">
          <input type="checkbox" id="toggle-rubberband" ${rubberBandGroup.visible ? 'checked' : ''} />
          <span>Rubber-Band Safety Envelope</span>
        </label>
        <label class="toggle-label">
          <input type="checkbox" id="toggle-slots" ${parkingSlotsGroup.visible ? 'checked' : ''} />
          <span>Parking Slot Demarcation</span>
        </label>
      </div>

      <div class="control-group" style="margin-top: 10px;">
        <label>Valeo ADAS Embedded Graphics:</label>
        <ul style="font-size: 0.78rem; color: #cbd5e1; padding-left: 18px; line-height: 1.6;">
          <li><b>Automotive SoC:</b> Real-time OpenGL ES pipelines running under ISO 26262 ASIL-B safety standards.</li>
          <li><b>Elastic Spline Squish:</b> 360° safety envelope with Gaussian radial indentation upon obstacle proximity.</li>
          <li><b>Ackermann Kinematics:</b> Dynamic Bézier ribbon trajectory projected from CAN bus steering angle (SAS).</li>
          <li><b>Surround View (AVM):</b> Inverse Perspective Mapping (IPM) unwarping 4 fisheye cameras with slot detection.</li>
        </ul>
      </div>
    `;
  } else if (world.index === 1) {
    html += `
      <span class="section-label">✨ PBR Shader Material Lab</span>
      <div class="control-group">
        <label>Crystal Material Mode:</label>
        <div class="btn-group">
          <button class="mode-btn ${!crystalMat.wireframe ? 'active' : ''}" id="btn-mat-pbr">Metallic PBR</button>
          <button class="mode-btn ${crystalMat.wireframe ? 'active' : ''}" id="btn-mat-crystal">Wireframe Pass</button>
        </div>
      </div>

      <div class="control-group" style="margin-top: 10px;">
        <label>Graphics Engineering Highlights:</label>
        <ul style="font-size: 0.78rem; color: #cbd5e1; padding-left: 18px; line-height: 1.6;">
          <li><b>Target (US) Virtual Try-On:</b> Tech lead for WebGL showrooms with 2D sprite frames in HDR environments.</li>
          <li><b>Point Cache Garment Shaders:</b> Authored custom shaders eliminating z-tearing on dynamic body avatars.</li>
          <li><b>Cloth Simulation & GLTF/GLB:</b> Built custom OpenGL/WebGL serializer and cloth editor.</li>
          <li><b>Custom C++ OpenGL Engine:</b> Hand-crafted engine with OBJ loader and mouse controls.</li>
        </ul>
      </div>

      <div class="project-links-row">
        <a href="https://github.com/mikeAlpha/CustomEngine-using-OpenGL" target="_blank" rel="noopener noreferrer" class="project-link-btn">
          🐙 C++ OpenGL Engine
        </a>
        <a href="https://github.com/mikeAlpha/GarmentCustomiserUnityByCombiningBones" target="_blank" rel="noopener noreferrer" class="project-link-btn secondary">
          🦴 Bone Combiner Garment
        </a>
      </div>
    `;
  } else if (world.index === 2) {
    html += `
      <span class="section-label">🎮 Interactive Gameplay Physics</span>
      <div class="control-group">
        <button id="btn-bounce-coin" class="action-btn">Bounce Coin 🟡 (Physics Impulse)</button>
        <small class="hint">Triggers an elastic physics impulse on the floating coin</small>
      </div>

      <div class="control-group" style="margin-top: 10px;">
        <label>MMO & Engine Architecture:</label>
        <ul style="font-size: 0.78rem; color: #cbd5e1; padding-left: 18px; line-height: 1.6;">
          <li><b>Cloud Ray Marching Shaders:</b> Mobile-optimized volumetric ray marching with Beer-Lambert absorption & dynamic fog.</li>
          <li><b>The Lost House MMO:</b> Designed scalable client architecture, live event streaming, and WebSocket sync.</li>
          <li><b>Isometric 2D in 3D:</b> Rendered high-fidelity 2D isometric building sprites inside a 3D Unity environment.</li>
          <li><b>UniTask Procedural Builder:</b> Zero-GC allocation tilemap building system on a grid.</li>
        </ul>
      </div>

      <div class="project-links-row">
        <a href="https://github.com/mikeAlpha/Interactive-Cloud-System-for-low-poly-games" target="_blank" rel="noopener noreferrer" class="project-link-btn">
          ☁️ Cloud Ray Marching
        </a>
        <a href="https://github.com/mikeAlpha/MapBuilderForTilemap" target="_blank" rel="noopener noreferrer" class="project-link-btn secondary">
          🗺️ UniTask Tilemap Builder
        </a>
      </div>
    `;
  } else if (world.index === 3) {
    html += `
      <span class="section-label">⚙️ Matrix & Math Visualizers</span>
      <div class="control-group">
        <div class="btn-group">
          <button class="mode-btn ${gizmoGroup.visible ? 'active' : ''}" id="btn-toggle-gizmo">Coordinate Frame</button>
          <button class="mode-btn ${wireMesh.material.wireframe ? 'active' : ''}" id="btn-toggle-wire">Wireframe Matrix</button>
        </div>
      </div>

      <div class="control-group" style="margin-top: 10px;">
        <label>3D Math, IK & Teaching:</label>
        <ul style="font-size: 0.78rem; color: #cbd5e1; padding-left: 18px; line-height: 1.6;">
          <li><b>Udemy Instructor (1000+ Students):</b> 4.82★ average rating teaching 3D vector math, state machines & pathfinding.</li>
          <li><b>Custom IK FPS Controller:</b> From scratch with procedural weapon sway, recoil impulse & inverse kinematics.</li>
          <li><b>Visual Node Behavior Tree:</b> Custom node editor for hierarchical rule-based AI.</li>
          <li><b>Robert Bosch Internship:</b> OpenCV marker-based AR tracking & Kinect 3D virtual fitting room.</li>
        </ul>
      </div>

      <div class="project-links-row">
        <a href="https://www.udemy.com/course/3d-platformer-game-using-unity" target="_blank" rel="noopener noreferrer" class="project-link-btn">
          🎓 Udemy 3D Course
        </a>
        <a href="https://github.com/mikeAlpha/fps_controller" target="_blank" rel="noopener noreferrer" class="project-link-btn secondary">
          🎯 Custom IK Controller
        </a>
        <a href="https://github.com/mikeAlpha/BehaviourTree" target="_blank" rel="noopener noreferrer" class="project-link-btn secondary">
          🌳 Node Behavior Tree
        </a>
      </div>
    `;
  }

  contentContainer.innerHTML = html;

  worldPopupMenu.classList.remove('hidden');
  worldPopupMenu.classList.add('open');

  bindWorldPopupEventListeners(world.index);
}

function bindWorldPopupEventListeners(worldIndex) {
  if (worldIndex === 0) {
    const tTele = document.querySelector('#toggle-telemetry');
    if (tTele && telemetryPanel) {
      tTele.addEventListener('change', (e) => {
        telemetryPanel.classList.toggle('hidden', !e.target.checked);
        telemetryPanel.classList.toggle('open', e.target.checked);
      });
    }

    const sSlider = document.querySelector('#steering-slider');
    const sVal = document.querySelector('#steering-val');
    if (sSlider) {
      sSlider.addEventListener('input', (e) => {
        const a = parseFloat(e.target.value);
        if (sVal) sVal.textContent = `${a > 0 ? '+' : ''}${a}°`;
        updateSteeringGuidelines(a);
      });
    }
    const bRecenter = document.querySelector('#btn-recenter');
    if (bRecenter) {
      bRecenter.addEventListener('click', () => {
        if (sSlider) {
          sSlider.value = 0;
          if (sVal) sVal.textContent = '0°';
          updateSteeringGuidelines(0);
        }
      });
    }

    const oSlider = document.querySelector('#obstacle-orbit-slider');
    const oVal = document.querySelector('#obstacle-orbit-val');
    const dSlider = document.querySelector('#obstacle-dist-slider');
    const tAuto = document.querySelector('#toggle-autopatrol');

    if (oSlider) {
      oSlider.addEventListener('input', (e) => {
        isAutoPatrol = false;
        if (tAuto) tAuto.checked = false;
        obstacleAngleRad = THREE.MathUtils.degToRad(parseFloat(e.target.value));
        if (oVal) oVal.textContent = `${e.target.value}°`;
        updateRubberBandSpline();
      });
    }
    if (dSlider) {
      dSlider.addEventListener('input', (e) => {
        isAutoPatrol = false;
        if (tAuto) tAuto.checked = false;
        obstacleDistance = parseFloat(e.target.value) / 10;
        updateRubberBandSpline();
      });
    }
    if (tAuto) {
      tAuto.addEventListener('change', (e) => isAutoPatrol = e.target.checked);
    }

    const tBand = document.querySelector('#toggle-rubberband');
    if (tBand) {
      tBand.addEventListener('change', (e) => {
        rubberBandGroup.visible = e.target.checked;
        obstacleGroup.visible = e.target.checked;
      });
    }

    const tSlots = document.querySelector('#toggle-slots');
    if (tSlots) {
      tSlots.addEventListener('change', (e) => parkingSlotsGroup.visible = e.target.checked);
    }
  } else if (worldIndex === 1) {
    const bPbr = document.querySelector('#btn-mat-pbr');
    const bCrystal = document.querySelector('#btn-mat-crystal');
    if (bPbr && bCrystal) {
      bPbr.addEventListener('click', () => {
        bPbr.classList.add('active');
        bCrystal.classList.remove('active');
        crystalMat.color.setHex(0xf59e0b);
        crystalMat.wireframe = false;
      });
      bCrystal.addEventListener('click', () => {
        bCrystal.classList.add('active');
        bPbr.classList.remove('active');
        crystalMat.color.setHex(0x38bdf8);
        crystalMat.wireframe = true;
      });
    }
  } else if (worldIndex === 2) {
    const bCoin = document.querySelector('#btn-bounce-coin');
    if (bCoin) {
      bCoin.addEventListener('click', () => {
        coinBounceTime = 1.0;
      });
    }
  } else if (worldIndex === 3) {
    const bGizmo = document.querySelector('#btn-toggle-gizmo');
    const bWire = document.querySelector('#btn-toggle-wire');
    if (bGizmo) {
      bGizmo.addEventListener('click', () => {
        gizmoGroup.visible = !gizmoGroup.visible;
        bGizmo.classList.toggle('active', gizmoGroup.visible);
      });
    }
    if (bWire) {
      bWire.addEventListener('click', () => {
        wireMesh.material.wireframe = !wireMesh.material.wireframe;
        bWire.classList.toggle('active', wireMesh.material.wireframe);
      });
    }
  }
}

// Global Keyboard Navigation (A / D for steering, Escape for back)
window.addEventListener('keydown', (e) => {
  // Escape: go back to overview if in a world, or home if in portfolio overview
  if (e.code === 'Escape') {
    if (currentPage === 'portfolio') {
      if (!isOverviewMode) {
        returnToOverview();
      } else {
        switchPage('home');
      }
    } else if (currentPage === 'blog') {
      switchPage('home');
    }
    return;
  }
  if (!isOverviewMode && currentWorldIndex === 0) {
    const sSlider = document.querySelector('#steering-slider');
    const sVal = document.querySelector('#steering-val');
    if (sSlider && ['ArrowLeft', 'KeyA'].includes(e.code)) {
      const v = Math.max(-35, parseFloat(sSlider.value) - 3);
      sSlider.value = v;
      if (sVal) sVal.textContent = `${v > 0 ? '+' : ''}${v}°`;
      updateSteeringGuidelines(v);
    } else if (sSlider && ['ArrowRight', 'KeyD'].includes(e.code)) {
      const v = Math.min(35, parseFloat(sSlider.value) + 3);
      sSlider.value = v;
      if (sVal) sVal.textContent = `${v > 0 ? '+' : ''}${v}°`;
      updateSteeringGuidelines(v);
    }
  }
});

// UI Event bindings
// ── All nav buttons with data-page (home-nav, ph-page-nav, blog pills)
document.querySelectorAll('[data-page]').forEach((el) => {
  if (el.tagName === 'BUTTON') {
    el.addEventListener('click', () => switchPage(el.dataset.page));
  }
});

// Enter portfolio circle button on home page
const btnEnterPortfolio = document.querySelector('#btn-enter-portfolio');
if (btnEnterPortfolio) btnEnterPortfolio.addEventListener('click', () => switchPage('portfolio'));

// Back to overview from popup
const btnBackOverview = document.querySelector('#btn-back-overview');
if (btnBackOverview) btnBackOverview.addEventListener('click', returnToOverview);

const btnPopupClose = document.querySelector('#btn-popup-close');
if (btnPopupClose) btnPopupClose.addEventListener('click', returnToOverview);

// World prev/next
const btnWorldPrev = document.querySelector('#btn-world-prev');
const btnWorldNext = document.querySelector('#btn-world-next');
if (btnWorldPrev) btnWorldPrev.addEventListener('click', () => diveIntoWorld(currentWorldIndex - 1));
if (btnWorldNext) btnWorldNext.addEventListener('click', () => diveIntoWorld(currentWorldIndex + 1));

// Island footer carousel
const btnPrevIsland = document.querySelector('#btn-prev-island');
const btnNextIsland = document.querySelector('#btn-next-island');
if (btnPrevIsland) btnPrevIsland.addEventListener('click', () => diveIntoWorld(currentWorldIndex - 1));
if (btnNextIsland) btnNextIsland.addEventListener('click', () => diveIntoWorld(currentWorldIndex + 1));

document.querySelectorAll('.nav-tab').forEach((tab) => {
  tab.addEventListener('click', () => diveIntoWorld(parseInt(tab.dataset.index)));
});

document.querySelectorAll('.island-pill').forEach((pill) => {
  pill.addEventListener('click', () => diveIntoWorld(parseInt(pill.dataset.index)));
});

// Wheel scroll — portfolio only
window.addEventListener('wheel', (e) => {
  if (currentPage !== 'portfolio') return;
  if (document.querySelector('#experience-drawer').classList.contains('open')) return;
  const now = performance.now();
  if (Math.abs(e.deltaY) > 25 && now - lastScrollTime > 650) {
    lastScrollTime = now;
    diveIntoWorld(e.deltaY > 0 ? currentWorldIndex + 1 : currentWorldIndex - 1);
  }
}, { passive: true });

// Raycasting — portfolio only
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
  if (currentPage !== 'portfolio') return;
  if (e.target.tagName !== 'CANVAS') return;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(clickableIslands, false);
  if (intersects.length > 0) {
    const clickedIdx = intersects[0].object.userData.islandIndex;
    if (clickedIdx !== undefined) diveIntoWorld(clickedIdx);
  }
});

// Throttled hover cursor
let lastPointerMoveTime = 0;
window.addEventListener('pointermove', (e) => {
  if (currentPage !== 'portfolio' || e.target.tagName !== 'CANVAS') {
    document.body.style.cursor = 'default';
    return;
  }
  const now = performance.now();
  if (now - lastPointerMoveTime < 32) return;
  lastPointerMoveTime = now;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(clickableIslands, false);
  document.body.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
}, { passive: true });

// --- 7. DETAILED CASE STUDY DRAWER ---
const caseStudyData = [
  {
    title: 'Valeo ADAS Obstacle Detection & Elastic Rubber-Band Splines',
    domain: 'Automotive OpenGL ES / C++ / Embedded GPU',
    metrics: [
      { num: '60 FPS', label: 'Embedded Automotive SoC' },
      { num: '< 16ms', label: 'Deterministic Latency' },
      { num: 'ASIL-B', label: 'ISO 26262 Safety Level' },
      { num: '360°', label: 'Proximity Safety Envelope' }
    ],
    links: [
      { icon: '💼', label: 'LinkedIn Profile', url: 'https://www.linkedin.com/in/arkadeb/' },
      { icon: '🐙', label: 'GitHub: mikeAlpha', url: 'https://github.com/mikeAlpha' }
    ],
    blocks: [
      {
        h: '🫧 Elastic Rubber-Band Obstacle Envelope',
        p: 'Architected an interactive 360° proximity safety envelope that wraps around the vehicle perimeter like an elastic membrane. As obstacles (pedestrians, barriers, vehicles) approach, the spline dynamically indents and squishes inward toward the chassis with radial Gaussian falloff, color-shifting from Safe Cyan to Hazard Crimson Red in real time.',
        tags: ['Elastic Splines', 'Proximity Deform', 'Superellipse Math', 'OpenGL ES', 'Vertex Shaders', 'ASIL-B']
      },
      {
        h: '📐 Dynamic Steering Guidelines (Bicycle Model)',
        p: 'Calculated real-time steering curvature arcs using the Kinematic Bicycle Model. Integrated steering wheel angle (SAS) from the CAN bus to render dynamic cubic Bézier ribbon meshes with distance markers (Green, Yellow, Red) under strict ISO 26262 ASIL-B compliance.',
        tags: ['OpenGL ES', 'Bicycle Kinematics', 'Bézier Splines', 'CAN Bus', 'GLSL']
      },
      {
        h: '🅿️ Parking Slot Detection & Surround View (AVM)',
        p: 'Generated bird’s-eye Around View Monitoring (AVM) using Inverse Perspective Mapping (IPM) to calibrate 4 wide fisheye cameras into a unified ground-plane texture with dynamic slot demarcations.',
        tags: ['Inverse Perspective Mapping', 'AVM', 'Fisheye Distortion Correction', 'Edge Detection']
      }
    ]
  },
  {
    title: 'Shaders, WebGL & Custom C++ Graphics Engine',
    domain: 'GLSL / WebGL / C++ OpenGL / Cloth Sim',
    metrics: [
      { num: 'Target US', label: 'Virtual Showroom Clients' },
      { num: 'Zero Tearing', label: 'Point Cache Garment Shaders' },
      { num: 'Custom Engine', label: 'C++ OpenGL from Scratch' },
      { num: 'Binary GLTF', label: 'High-Perf 3D Serializer' }
    ],
    links: [
      { icon: '🐙', label: 'GitHub: CustomEngine-using-OpenGL', url: 'https://github.com/mikeAlpha/CustomEngine-using-OpenGL' },
      { icon: '🦴', label: 'GitHub: Bone Combiner Garment Tool', url: 'https://github.com/mikeAlpha/GarmentCustomiserUnityByCombiningBones' }
    ],
    blocks: [
      {
        h: '✨ Point Cache Garment Shaders (Z-Tearing Elimination)',
        p: 'At Bigthinx, authored custom shaders for point-cache animated garments to properly synchronize vertex positions with human avatar skeletal motion, completely eliminating z-fighting and tearing artifacts during complex body movements in HDR WebGL environments.',
        tags: ['Point Cache Shaders', 'GLSL', 'Z-Fighting Prevention', 'WebGL', 'HDR Environments']
      },
      {
        h: '👗 Cloth Simulation & Custom OpenGL/WebGL Editor',
        p: 'Architected a custom editor tool leveraging OpenGL/WebGL for GLTF/GLB model serialization with real-time cloth simulation, enabling automated AI-driven garment sizing and shrinkage visualization for Target (US), Infosys, and Accenture.',
        tags: ['Cloth Simulation', 'GLTF/GLB Serialization', 'OpenGL/WebGL Tooling', 'Tech Lead']
      },
      {
        h: '⚡ Custom C++ OpenGL Rendering Engine from Scratch',
        p: 'Engineered a standalone 3D rendering engine in C++ and OpenGL featuring an OBJ mesh loader, smooth mouse orbit camera, shader compilation pipelines, and efficient Vertex Array Object (VAO/VBO) buffer management.',
        tags: ['C++ Modern Engine', 'OpenGL 3.3+', 'OBJ Loader Parser', 'GLSL Shader Pipeline']
      }
    ]
  },
  {
    title: 'MMO Engine Architecture & Volumetric Ray Marching',
    domain: 'Unity URP / Ray Marching / Memory Systems',
    metrics: [
      { num: '0 GC Alloc', label: 'Hot Update Loops' },
      { num: 'Mobile GPU', label: 'Optimized Cloud Ray Marching' },
      { num: 'UniTask', label: 'Async Procedural Generation' },
      { num: 'MMO Scale', label: 'Real-Time WebSocket Sync' }
    ],
    links: [
      { icon: '☁️', label: 'GitHub: Interactive Cloud Ray Marching', url: 'https://github.com/mikeAlpha/Interactive-Cloud-System-for-low-poly-games' },
      { icon: '🗺️', label: 'GitHub: UniTask MapBuilder', url: 'https://github.com/mikeAlpha/MapBuilderForTilemap' }
    ],
    blocks: [
      {
        h: '☁️ Mobile-Optimized Cloud Ray Marching & Volumetric Fog',
        p: 'Implemented custom volumetric ray-marching shaders optimized for mobile GPUs, featuring Beer-Lambert optical depth absorption, dynamic volumetric fog layers, and screen-space dissolve transitions.',
        tags: ['Ray Marching', 'Volumetric Clouds', 'Beer-Lambert Absorption', 'HLSL', 'Shader Graph']
      },
      {
        h: '🏰 Hybrid 2D Isometric Sprites in 3D Environments',
        p: 'Architected a rendering pipeline displaying high-resolution isometric 2D building sprites correctly sorted with depth buffers within a 3D Unity environment for "The Lost House" MMO.',
        tags: ['Isometric Sorting', 'Hybrid 2D/3D', 'Sprite Shaders', 'Unity URP']
      },
      {
        h: '🗺️ Zero-GC Procedural Tilemap Map Builder',
        p: 'Engineered a custom Unity Tilemap building system with drag-and-drop placement on a grid. Utilized UniTask and pre-allocated memory buffers to achieve 0 GC allocations during map streaming and live zooming.',
        tags: ['UniTask', 'Zero GC Allocation', 'Tilemap Systems', 'Memory Architecture', 'C#']
      }
    ]
  },
  {
    title: '3D Math, Inverse Kinematics & Graphics Systems',
    domain: 'Linear Algebra / Inverse Kinematics / AI Trees',
    metrics: [
      { num: '1000+ Students', label: 'Udemy Instructor (4.82★)' },
      { num: 'Analytical IK', label: 'Procedural Animation Solver' },
      { num: 'Robert Bosch', label: 'C++ Computer Vision Internship' },
      { num: 'Node Editor', label: 'Hierarchical Behavior Trees' }
    ],
    links: [
      { icon: '🎓', label: 'Udemy Course: 3D Platformer & Math', url: 'https://www.udemy.com/course/3d-platformer-game-using-unity' },
      { icon: '🎯', label: 'GitHub: Custom IK FPS Controller', url: 'https://github.com/mikeAlpha/fps_controller' },
      { icon: '🌳', label: 'GitHub: Visual Node Behavior Tree', url: 'https://github.com/mikeAlpha/BehaviourTree' }
    ],
    blocks: [
      {
        h: '🎓 Top-Rated Udemy Instructor (3D Game Math & Systems)',
        p: 'Created acclaimed game development courses on Udemy with 1000+ students and a 4.82★ rating, teaching 3D vector math, transformation matrices, state machines, A* pathfinding, and machine learning agents.',
        tags: ['Udemy Instructor', '3D Vector Math', 'State Machines', 'A* Pathfinding', 'Game Architecture']
      },
      {
        h: '🎯 Custom Inverse Kinematics (IK) FPS Controller',
        p: 'Engineered an FPS character controller from scratch in C# featuring custom two-bone and three-bone analytical IK solvers, procedural weapon sway, recoil impulses, and inventory management.',
        tags: ['Inverse Kinematics (IK)', 'Procedural Animation', 'Trigonometric Solvers', 'Weapon Sway']
      },
      {
        h: '🌳 Visual Node-Editor Behavior Tree',
        p: 'Built a standalone visual node editor and runtime execution tree for hierarchical, rule-based AI decision making with low evaluation overhead.',
        tags: ['Behavior Trees', 'Visual Node Editor', 'Rule-Based AI', 'Hierarchical State']
      },
      {
        h: '🔬 Robert Bosch Internship: AR & Kinect Fitting Room',
        p: 'During his foundational C++ internship at Robert Bosch, developed marker-based AR for real estate 3D visualization using OpenCV, and built a real-time virtual fitting room using Xbox Kinect for body skeleton tracking.',
        tags: ['Robert Bosch', 'OpenCV Marker Tracking', 'Xbox Kinect', 'Computer Vision', 'C++']
      }
    ]
  }
];

function openCaseStudy(index) {
  const d = caseStudyData[index] || caseStudyData[0];
  const drawerBody = document.querySelector('#drawer-body');
  if (!drawerBody) return;

  drawerBody.innerHTML = `
    <div class="case-study">
      <h2>${d.title}</h2>
      <span class="domain-tag">${d.domain}</span>
      <div class="metrics-box">
        ${d.metrics.map(m => `
          <div class="metric-card">
            <span class="num">${m.num}</span>
            <span class="label">${m.label}</span>
          </div>
        `).join('')}
      </div>
      ${d.links && d.links.length > 0 ? `
        <div class="project-links-row" style="margin-bottom: 22px;">
          ${d.links.map(l => `
            <a href="${l.url}" target="_blank" rel="noopener noreferrer" class="project-link-btn">
              ${l.icon || '🔗'} ${l.label}
            </a>
          `).join('')}
        </div>
      ` : ''}
      ${d.blocks.map(b => `
        <div class="feature-block">
          <h4>${b.h}</h4>
          <p>${b.p}</p>
          <div class="tech-tags">
            ${b.tags.map(t => `<span class="tech-tag">${t}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  document.querySelector('#experience-drawer').classList.add('open');
}

const btnWorldCaseStudy = document.querySelector('#btn-world-case-study');
if (btnWorldCaseStudy) btnWorldCaseStudy.addEventListener('click', () => openCaseStudy(currentWorldIndex));

const drawerClose = document.querySelector('#drawer-close');
const drawerBackdrop = document.querySelector('#drawer-backdrop');
if (drawerClose) drawerClose.addEventListener('click', () => document.querySelector('#experience-drawer').classList.remove('open'));
if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => document.querySelector('#experience-drawer').classList.remove('open'));

// --- 8. RESIZE HANDLER ---
window.addEventListener('resize', () => {
  const a = window.innerWidth / window.innerHeight;
  camera.left = -currentFrustum * a / 2;
  camera.right = currentFrustum * a / 2;
  camera.top = currentFrustum / 2;
  camera.bottom = -currentFrustum / 2;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// --- 9. HIGH-PERFORMANCE ANIMATION LOOP ---
const clock = new THREE.Clock();
let frameCount = 0;
let lastFpsTime = 0;
let coinBounceTime = 0;

const fpsEl = document.querySelector('#stat-fps');
const dcEl = document.querySelector('#stat-drawcalls');
const triEl = document.querySelector('#stat-triangles');

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const time = clock.getElapsedTime();

  // Smooth Frustum Zoom Lerp (Dynamic Zoom in / out)
  if (Math.abs(currentFrustum - targetFrustum) > 0.05) {
    currentFrustum = THREE.MathUtils.lerp(currentFrustum, targetFrustum, delta * 4.0);
    const a = window.innerWidth / window.innerHeight;
    camera.left = -currentFrustum * a / 2;
    camera.right = currentFrustum * a / 2;
    camera.top = currentFrustum / 2;
    camera.bottom = -currentFrustum / 2;
    camera.updateProjectionMatrix();
  }

  // Camera glide
  if (isTransitioning) {
    camera.position.lerp(targetCamPos, delta * 3.8);
    controls.target.lerp(targetLookAt, delta * 3.8);

    if (camera.position.distanceTo(targetCamPos) < 0.05 && controls.target.distanceTo(targetLookAt) < 0.05) {
      isTransitioning = false;
    }
  }

  // Idle floating island bobbing
  worlds.forEach((w) => {
    w.group.position.y = w.basePosY + Math.sin(time * 1.2 + w.bobPhase) * 0.12;
  });

  // Beacons animation (rotating diamonds and pulsating rings)
  if (isOverviewMode) {
    islandBeacons.forEach((b, i) => {
      b.diamond.rotation.y += delta * 1.2;
      b.diamond.position.y = Math.sin(time * 2.0 + i) * 0.15;
      const s = 1.0 + Math.sin(time * 3.0 + i) * 0.12;
      b.ring.scale.set(s, s, s);
    });
  }

  // Clouds drift
  cloudsGroup.children.forEach((c, idx) => {
    c.position.x += delta * (0.2 + idx * 0.05);
    if (c.position.x > 35) c.position.x = -35;
  });

  // World 0: Auto-Patrol Obstacle (Only updates calculations when needed)
  if (!isOverviewMode && currentWorldIndex === 0 && isAutoPatrol) {
    obstacleAngleRad += delta * 0.65;
    obstacleDistance = 1.6 + Math.sin(time * 1.4) * 0.45;

    const oSlider = document.querySelector('#obstacle-orbit-slider');
    const oVal = document.querySelector('#obstacle-orbit-val');
    const dSlider = document.querySelector('#obstacle-dist-slider');

    if (oSlider) {
      const deg = Math.round(THREE.MathUtils.radToDeg(obstacleAngleRad) % 360);
      oSlider.value = deg;
      if (oVal) oVal.textContent = `${deg}°`;
    }
    if (dSlider) {
      dSlider.value = Math.round(obstacleDistance * 10);
    }

    updateRubberBandSpline();
  }

  // World 1: Rotate crystal
  crystal.rotation.y += delta * 0.8;
  crystal.rotation.x = Math.sin(time * 1.5) * 0.2;

  // World 2: Unity coin bounce physics
  if (coinBounceTime > 0) {
    coinBounceTime = Math.max(0, coinBounceTime - delta * 1.5);
    coinMesh.position.y = 1.4 + Math.sin(coinBounceTime * Math.PI) * 1.2;
  }
  coinMesh.rotation.y += delta * 1.5;

  // World 3: Rotate wireframe
  wireMesh.rotation.x += delta * 0.5;
  wireMesh.rotation.y += delta * 0.7;

  controls.update();
  renderer.render(scene, camera);

  // Performance telemetry
  frameCount++;
  if (time - lastFpsTime >= 0.5) {
    if (fpsEl) fpsEl.textContent = `${Math.round(frameCount / (time - lastFpsTime))} FPS`;
    if (dcEl) dcEl.textContent = renderer.info.render.calls;
    if (triEl) triEl.textContent = renderer.info.render.triangles.toLocaleString();
    frameCount = 0;
    lastFpsTime = time;
  }
}

// Start on Home Page (Upper panel navigation, hero tag, CTA to 3D portfolio)
switchPage('home');
animate();
