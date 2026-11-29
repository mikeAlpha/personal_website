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

const skyColor = 0xc5deeb;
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
renderer.toneMappingExposure = 0.94;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.05;
controls.minZoom = 0.5;
controls.maxZoom = 2.4;
controls.target.set(0, 0, 0);

// --- 2. WARM CALM SUNLIT LIGHTING ---
const sunLight = new THREE.DirectionalLight(0xffe2b0, 1.65);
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

const ambientLight = new THREE.AmbientLight(0xf2dec0, 0.55);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xd8dfd2, 0x59664c, 0.45);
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
    statSteeringHud.textContent = `${angleDeg > 0 ? '+' : ''}${angleDeg.toFixed(1)}Ã‚Â°`;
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
const slotBounds = { minX: 4.35, maxX: 2.05, minZ: 0.1, maxZ: -1.7 };
const slotCenterX = (slotBounds.minX + slotBounds.maxX) / 2;
const slotCenterZ = (slotBounds.minZ + slotBounds.maxZ) / 2;

const slotLineMat = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  emissive: 0x034e3b,
  emissiveIntensity: 0.35,
  roughness: 0.45
});
const slotLineWidth = 0.12;
const slotLineHeight = 0.1;
const slotLineY = 0.4;
const slotWidth = slotBounds.maxX - slotBounds.minX;
const slotDepth = slotBounds.maxZ - slotBounds.minZ;
const slotEdges = [
  { size: [slotWidth, slotLineHeight, slotLineWidth], position: [slotCenterX, slotLineY, slotBounds.minZ] },
  { size: [slotWidth, slotLineHeight, slotLineWidth], position: [slotCenterX, slotLineY, slotBounds.maxZ] },
  { size: [slotLineWidth, slotLineHeight, slotDepth], position: [slotBounds.minX, slotLineY, slotCenterZ] },
  { size: [slotLineWidth, slotLineHeight, slotDepth], position: [slotBounds.maxX, slotLineY, slotCenterZ] }
];

slotEdges.forEach(({ size, position }) => {
  const edge = new THREE.Mesh(new THREE.BoxGeometry(...size), slotLineMat);
  edge.position.set(...position);
  edge.castShadow = true;
  parkingSlotsGroup.add(edge);
});

const slotCornerGeometry = new THREE.SphereGeometry(0.14, 12, 8);
const slotCornerMaterial = new THREE.MeshStandardMaterial({
  color: 0xfacc15,
  emissive: 0x854d0e,
  emissiveIntensity: 0.3
});
[
  [slotBounds.minX, slotBounds.minZ],
  [slotBounds.maxX, slotBounds.minZ],
  [slotBounds.maxX, slotBounds.maxZ],
  [slotBounds.minX, slotBounds.maxZ]
].forEach(([x, z]) => {
  const corner = new THREE.Mesh(slotCornerGeometry, slotCornerMaterial);
  corner.position.set(x, 0.49, z);
  corner.castShadow = true;
  parkingSlotsGroup.add(corner);
});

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

// const p1 = createPineTree(0.9); p1.position.set(-3.2, 0.35, 1.8); island0.add(p1);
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
    icon: 'Ã°Å¸Å¡â€”',
    group: island0,
    name: 'Valeo ADAS Graphics World',
    domain: 'Automotive OpenGL ES / C++ / Embedded GPU',
    badge: 'Valeo ADAS',
    target: new THREE.Vector3(0, 0.8, 0),
    basePosY: 0,
    bobPhase: 0,
    description: 'Real-time 360Ã‚Â° elastic rubber-band proximity envelope around the vehicle that dynamically squishes when obstacles approach, combined with Ackermann steering trajectory arcs and parking slot demarcations under ASIL-B constraints.'
  },
  {
    index: 1,
    icon: 'Ã¢Å¡Â¡',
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
    icon: 'Ã°Å¸Å½Â®',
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
    icon: 'Ã¢Å¡â„¢Ã¯Â¸Â',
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


// --- 6. PROJECT CATALOG & LIGHTWEIGHT 3D MINI-SCENES ---
const thumbWidth = 480;
const thumbHeight = 264;
const thumbRenderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
thumbRenderer.setSize(thumbWidth, thumbHeight, false);
thumbRenderer.setPixelRatio(1);
thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
thumbRenderer.toneMappingExposure = 0.95;

const thumbCamera = new THREE.PerspectiveCamera(40, thumbWidth / thumbHeight, 0.1, 50);
thumbCamera.position.set(0, 2.2, 4.4);
thumbCamera.lookAt(0, 0.3, 0);

function createMiniScene(bgHex) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bgHex);
  const key = new THREE.DirectionalLight(0xffe6bc, 1.6);
  key.position.set(4, 6, 4);
  s.add(key);
  s.add(new THREE.HemisphereLight(0xd8dfd2, 0x55614a, 0.65));
  return s;
}

const thumbScenes = {};

// 1. ADAS: simple car + safety ring on road
(() => {
  const s = createMiniScene(0xcfd5ca);
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.12, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x4b555c, roughness: 0.9 })
  );
  road.position.y = -0.1;
  s.add(road);

  const pivot = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.42, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x3b607a, flatShading: true })
  );
  body.position.y = 0.28;
  pivot.add(body);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.32, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xbfd4e3, flatShading: true })
  );
  cabin.position.set(0, 0.62, -0.05);
  pivot.add(cabin);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.35, 0.045, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0x2f857a })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  pivot.add(ring);
  s.add(pivot);
  thumbScenes.adas = { scene: s, pivot };
})();

// 2. MMO / Game Dev: tiny low-poly cottage + pine + coin
(() => {
  const s = createMiniScene(0xd5d2c4);
  const pivot = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.35, 0.6, 7),
    new THREE.MeshStandardMaterial({ color: 0x6f9654, flatShading: true })
  );
  ground.position.y = -0.2;
  pivot.add(ground);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.72, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xe6e0d4, flatShading: true })
  );
  wall.position.set(-0.25, 0.45, 0);
  pivot.add(wall);
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 0.6, 4),
    new THREE.MeshStandardMaterial({ color: 0xb2563c, flatShading: true })
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.set(-0.25, 1.08, 0);
  pivot.add(roof);

  const pine = new THREE.Mesh(
    new THREE.ConeGeometry(0.45, 1.05, 5),
    new THREE.MeshStandardMaterial({ color: 0x3b633f, flatShading: true })
  );
  pine.position.set(0.85, 0.65, -0.2);
  pivot.add(pine);

  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.75, roughness: 0.25 })
  );
  coin.rotation.z = Math.PI / 2;
  coin.position.set(0.8, 0.95, 0.75);
  pivot.add(coin);

  s.add(pivot);
  thumbScenes.mmo = { scene: s, pivot };
})();

// 3. Shaders / WebGL: PBR sphere on pedestal
(() => {
  const s = createMiniScene(0xc8cecb);
  const pivot = new THREE.Group();
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 1.15, 0.28, 32),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.85 })
  );
  ped.position.y = -0.3;
  pivot.add(ped);
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0xaab5b2, metalness: 0.85, roughness: 0.28 })
  );
  sphere.position.y = 0.68;
  pivot.add(sphere);
  s.add(pivot);
  thumbScenes.shaders = { scene: s, pivot };
})();

// 4. Udemy / 3D Math: rotating torus knot + blocks
(() => {
  const s = createMiniScene(0xcfd4cc);
  const pivot = new THREE.Group();
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.62, 0.2, 64, 16),
    new THREE.MeshStandardMaterial({ color: 0x4b6e58, roughness: 0.4, metalness: 0.35, flatShading: true })
  );
  knot.position.y = 0.55;
  pivot.add(knot);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.8, 0.2, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xc2b9a7, flatShading: true })
  );
  base.position.y = -0.35;
  pivot.add(base);
  s.add(pivot);
  thumbScenes.udemy = { scene: s, pivot };
})();

// 5. Freelance AR/VR: low-poly hills + floating cube
(() => {
  const s = createMiniScene(0xd4d6c8);
  const pivot = new THREE.Group();
  const hill1 = new THREE.Mesh(
    new THREE.ConeGeometry(1.1, 1.4, 5),
    new THREE.MeshStandardMaterial({ color: 0x628554, flatShading: true })
  );
  hill1.position.set(-0.55, 0.25, -0.2);
  pivot.add(hill1);
  const hill2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 1.1, 5),
    new THREE.MeshStandardMaterial({ color: 0x486e4a, flatShading: true })
  );
  hill2.position.set(0.6, 0.1, 0.2);
  pivot.add(hill2);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.45, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x3b4d59, flatShading: true })
  );
  visor.position.set(0, 1.05, 0.4);
  pivot.add(visor);
  s.add(pivot);
  thumbScenes.freelance = { scene: s, pivot };
})();

// 6. Robert Bosch CV / Kinect: wireframe icosahedron
(() => {
  const s = createMiniScene(0x3a4649);
  const pivot = new THREE.Group();
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    new THREE.MeshStandardMaterial({ color: 0x8fb3a8, wireframe: true })
  );
  ico.position.y = 0.45;
  pivot.add(ico);
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({ color: 0xd99b4e, flatShading: true })
  );
  core.position.y = 0.45;
  pivot.add(core);
  s.add(pivot);
  thumbScenes.bosch = { scene: s, pivot };
})();

const projectsData = [
  {
    id: 'adas-visualization',
    thumbSceneType: 'adas',
    worldIndex: 0,
    demoType: 'island',
    category: 'automotive',
    title: 'Valeo — ADAS Visualization',
    subtitle: 'Automotive OpenGL ES · C++ · Embedded SoC',
    tags: ['Automotive', 'OpenGL ES', 'C++', 'ASIL-B'],
    thumbGif: '', // Set to e.g. './assets/gifs/valeo-adas.gif' to show a GIF thumbnail
    overview:
      'Real-time visualization system for autonomous and assisted driving at Valeo, featuring 360° elastic obstacle envelopes, dynamic Ackermann steering trajectories, and Around View Monitoring (AVM).',
    contribution:
      'Architected the embedded OpenGL ES rendering pipeline and zero-allocation vertex buffer updates to guarantee deterministic 60 FPS performance under ISO 26262 ASIL-B safety constraints.',
    metrics: [
      { num: '60 FPS', label: 'Embedded SoC' },
      { num: '< 16 ms', label: 'Frame Budget' },
      { num: 'ASIL-B', label: 'ISO 26262' }
    ],
    sections: [
      {
        title: '360° Elastic Rubber-Band Safety Envelope',
        description: 'Continuous proximity envelope wrapping around the vehicle perimeter that squishes inward with radial Gaussian falloff and color-shifts from Safe Cyan to Warning Amber and Critical Red.',
        tags: ['OpenGL ES', 'Elastic Splines', 'Superellipse Math'],
        videoUrl: ''
      },
      {
        title: 'Ackermann Steering Guidelines (Bicycle Model)',
        description: 'Real-time dual-tire trajectory prediction ribbon meshes driven by CAN bus steering angle sensor (SAS) data with distance notches.',
        tags: ['Bicycle Kinematics', 'Bézier Ribbons', 'CAN Bus'],
        videoUrl: ''
      },
      {
        title: 'Surround View (AVM) & Parking Slot Detection',
        description: 'Bird’s-eye Around View Monitoring using Inverse Perspective Mapping (IPM) to stitch 4 wide fisheye cameras onto a unified ground plane.',
        tags: ['IPM', 'Fisheye Unwarping', 'AVM'],
        videoUrl: ''
      }
    ]},
  {
    id: 'tawasol-mmo',
    thumbSceneType: 'mmo',
    demoType: 'video',
    category: 'engine',
    title: 'Tawasol Riyadh — The Lost House MMO',
    subtitle: 'Lead Software Engineer (Unity) · 03 2023 – Present · Riyadh',
    tags: ['Unity URP', 'MMO', 'Ray Marching', 'AWS'],
    showVideoButton: true,
    videoUrl: '',
    thumbGif: '', // Set to e.g. './assets/gifs/tawasol-mmo.gif' to show a GIF thumbnail
    overview:
      'Designed and led scalable Unity client architecture for a large-scale mobile MMO game, combining real-time WebSocket synchronization, custom editor tooling, AWS cloud integration, and mobile-optimized shaders.',
    contribution:
      'Led cross-functional frontend/backend architecture, built zero-GC procedural tilemap and map editor tools, implemented mobile cloud ray-marching shaders, and automated remote CI/CD builds.',
    metrics: [
      { num: '0 GC Alloc', label: 'UniTask Tilemap' },
      { num: 'MMO Scale', label: 'WebSocket Sync' },
      { num: 'AWS + CI/CD', label: 'Lambda & S3' }
    ],
    sections: [
      {
        title: 'Scalable MMO Architecture & WebSocket Live Event Sync',
        description: 'Implemented JSON-based frontend/backend contracts, WebSocket real-time event handling, and live event streaming to synchronize player movements during map zooming and panning.',
        tags: ['WebSockets', 'Live Event Streaming', 'JSON Architecture'],
        videoUrl: ''
      },
      {
        title: 'Custom Map Editor & Zero-GC Tilemap Building System',
        description: 'Created a Unity Editor Map Tool syncing map data with backend servers and a drag-and-drop Unity Tilemap building system using UniTask for zero GC allocations.',
        tags: ['Unity Editor Tool', 'UniTask', 'Tilemap Grid'],
        videoUrl: ''
      },
      {
        title: 'Mobile Cloud Ray Marching, Dissolve & Isometric 2D-in-3D',
        description: 'Implemented mobile-optimized volumetric cloud ray-marching shaders, dissolve effects, dynamic fog, and high-resolution isometric 2D building sprites sorted in 3D.',
        tags: ['Ray Marching', 'HLSL', 'Isometric 2D/3D'],
        videoUrl: ''
      },
      {
        title: 'CI/CD Custom Build Tool, AWS Lambda/S3 & Figma-to-Unity',
        description: 'Built automated remote CI/CD build tools, AWS Lambda translation functions, S3 Addressables/log storage, Excel-to-JSON converters, and Figma-to-Unity UI plugins.',
        tags: ['CI/CD', 'AWS Lambda & S3', 'Figma Plugin'],
        videoUrl: ''
      }
    ]},
  {
    id: 'bigthinx-webgl',
    thumbSceneType: 'shaders',
    demoType: 'video',
    category: 'shaders',
    title: 'Bigthinx — WebGL Try-On & Shaders',
    subtitle: 'Senior Developer / Tech Lead (C++ & C#) · 03 2021 – 03 2023 · Bengaluru',
    tags: ['WebGL', 'GLSL', 'OpenGL', 'GLTF/GLB'],
    thumbGif: '', // Set to e.g. './assets/gifs/bigthinx-tryon.gif' to show a GIF thumbnail
    overview:
      'Led development of WebGL virtual try-on applications and HDR virtual showrooms for enterprise clients including Target (US), Infosys, and Accenture.',
    contribution:
      'Architected modular garment handling, custom GLTF/GLB serializers, cloth simulation editors in OpenGL/WebGL, and point-cache shaders eliminating z-tearing on animated avatars.',
    metrics: [
      { num: 'Target US', label: 'Enterprise Client' },
      { num: '0 Tearing', label: 'Point-Cache Shader' },
      { num: 'GLTF/GLB', label: 'Custom Serializer' }
    ],
    sections: [
      {
        title: 'Target (US) WebGL Virtual Try-On & HDR Showrooms',
        description: 'Led WebGL virtual try-on apps and Virtual Showrooms using 2D sprite frames in HDR environments with modular garment handling for Target (US), Infosys, and Accenture.',
        tags: ['WebGL', 'HDR Environments', 'Target US'],
        videoUrl: ''
      },
      {
        title: 'Point-Cache Garment Shaders (Z-Tearing Elimination)',
        description: 'Authored custom shaders for point-cache animated garments to synchronize vertex positions with skeletal body movements and eliminate z-tearing artifacts.',
        tags: ['GLSL', 'Point Cache', 'Z-Fighting Fix'],
        videoUrl: ''
      },
      {
        title: 'OpenGL/WebGL Cloth Sim Editor & GLTF/GLB Serializer',
        description: 'Built custom GLB/GLTF serializers in Unity and an OpenGL/WebGL editor tool with real-time cloth simulation, paired with Flask AI sizing APIs and Firebase.',
        tags: ['Cloth Simulation', 'OpenGL/WebGL', 'Flask & Firebase'],
        videoUrl: ''
      }
    ]},
  {
    id: 'freelance-ar-vr',
    thumbSceneType: 'freelance',
    demoType: 'video',
    category: 'engine',
    title: 'Freelance — Multiplayer, VR & AR Apps',
    subtitle: 'Triumb Tech · Homeboxx AR · Paperboat · 10i · 2015 – 2019',
    tags: ['Multiplayer', 'VR (Oculus/Vive)', 'AR', 'PCG'],
    thumbGif: '', // Set to e.g. './assets/gifs/freelance-ar-vr.gif' to show a GIF thumbnail
    overview:
      'Delivered multiplayer shooter systems, VR builds for Oculus Go & HTC Vive, procedural AR interior design platforms, and interactive AR brand experiences.',
    contribution:
      'Built AI behavior trees, enemy wave spawners, directional audio, PCG tile backends, and real-time AR object editing across multiple client engagements.',
    metrics: [
      { num: '4+ Years', label: 'Client Delivery' },
      { num: 'VR & AR', label: 'Oculus / Vive / Mobile' },
      { num: 'PCG + AI', label: 'Shaders & Trees' }
    ],
    sections: [
      {
        title: 'Triumb Tech — TPS/FPS Multiplayer, VR & SplatMap Shaders',
        description: 'Third/First-person multiplayer shooter with AI behavior trees, wave spawning, Blend Tree animations, Aim Assist, PUBG-style directional audio, Oculus Go/HTC Vive VR builds, and SplatMap terrain shaders.',
        tags: ['FPS/TPS', 'Oculus Go / Vive', 'SplatMap Shaders'],
        videoUrl: ''
      },
      {
        title: 'Homeboxx AR — PCG Backend & Real-Time Furniture Editing',
        description: 'Procedural Content Generation (PCG) backend generating grid tiles/walls plus real-time AR placement and editing of virtual furniture.',
        tags: ['AR', 'PCG Algorithm', 'Real-Time Editing'],
        videoUrl: ''
      },
      {
        title: 'Paperboat & 10i — Wrapper AR, Storytelling & E-Commerce',
        description: 'AR wrapper scanner displaying animated 3D content, interactive children’s paint & storytelling app, and AR e-commerce shopping platform.',
        tags: ['AR Scanner', '3D Animation', 'E-Commerce AR'],
        videoUrl: ''
      }
    ]},
  {
    id: 'robert-bosch-cv',
    thumbSceneType: 'bosch',
    demoType: 'video',
    category: 'shaders',
    title: 'Robert Bosch — C++ AR & Kinect',
    subtitle: 'Intern & Engineer (C++) · 11 2014 – 06 2015 · Bengaluru',
    tags: ['C++', 'OpenCV', 'Xbox Kinect', 'AR'],
    thumbGif: '', // Set to e.g. './assets/gifs/bosch-kinect.gif' to show a GIF thumbnail
    overview:
      'Foundational C++ computer vision engineering at Robert Bosch, building marker-based Augmented Reality for real estate and a real-time Kinect virtual fitting room.',
    contribution:
      'Implemented OpenCV physical marker tracking for 3D apartment layouts and Xbox Kinect skeletal body tracking for real-time virtual garment overlay.',
    metrics: [
      { num: 'C++', label: 'Core Runtime' },
      { num: 'OpenCV', label: 'Marker AR' },
      { num: 'Kinect', label: 'Body Tracking' }
    ],
    sections: [
      {
        title: 'Marker-Based AR for Real Estate Sellers (OpenCV)',
        description: 'Scanned physical markers via OpenCV in C++ to project interactive 3D apartment layouts into real-world environments.',
        tags: ['OpenCV', 'C++', 'Marker Tracking'],
        showVideoButton: true,
        videoUrl: ''
      },
      {
        title: 'Xbox Kinect Real-Time Virtual Fitting Room',
        description: 'Tracked user body skeletons in real time with Xbox Kinect to overlay virtual garments accurately onto moving shoppers.',
        tags: ['Xbox Kinect', 'Skeleton Tracking', '3D Overlay'],
        showVideoButton: true,
        videoUrl: ''
      }
    ]}
];

const personalRepos = [
  {
    id: 'garment-bone-combiner',
    title: 'Garment Customiser',
    desc: 'Garment customiser using the bone-combiner technique.',
    repoUrl: 'https://github.com/mikeAlpha/GarmentCustomiserUnityByCombiningBones',
    videoUrl: ''
  },
  {
    id: 'cloud-ray-marching',
    title: 'Interactive Cloud Ray Marching',
    desc: 'Interactive cloud system for low-poly games.',
    repoUrl: 'https://github.com/mikeAlpha/Interactive-Cloud-System-for-low-poly-games',
    videoUrl: ''
  },
  {
    id: 'tilemap-builder',
    title: 'Procedural Map Builder',
    desc: 'Procedural map builder tool for 2D tilemaps using UniTask to reduce garbage collection.',
    repoUrl: 'https://github.com/mikeAlpha/MapBuilderForTilemap',
    videoUrl: ''
  },
  {
    id: 'fps-ik-controller',
    title: 'FPS Controller',
    desc: 'FPS controller built from scratch with an inventory system, weapon sway, recoil, and custom IK.',
    repoUrl: 'https://github.com/mikeAlpha/fps_controller',
    videoUrl: ''
  },
  {
    id: 'behaviour-tree',
    title: 'Custom Behaviour Tree',
    desc: 'Rule-based AI behaviour tree with a node editor.',
    repoUrl: 'https://github.com/mikeAlpha/BehaviourTree',
    videoUrl: ''
  },
  {
    id: 'a-star-pathfinding',
    title: 'A* Pathfinding',
    desc: 'A* pathfinding implementation for game AI.',
    repoUrl: 'https://github.com/mikeAlpha/AIML',
    videoUrl: ''
  },
  {
    id: 'game-server-rts',
    title: 'Game Server RTS',
    desc: 'Socket-based game server for real-time strategy game networking.',
    repoUrl: 'https://github.com/mikeAlpha/game_server_rts',
    videoUrl: ''
  },
  {
    id: 'farm-traffic',
    title: 'Farm Traffic',
    desc: 'Hyper-casual game inspired by Traffic Escape.',
    repoUrl: 'https://github.com/mikeAlpha/FarmTraffic',
    videoUrl: ''
  },
  {
    id: 'wildlife-management',
    title: 'Wildlife Management',
    desc: 'An ongoing wildlife management game project.',
    repoUrl: 'https://github.com/mikeAlpha/WildlifeManagement',
    videoUrl: ''
  },
  {
    id: 'chef-simulator',
    title: 'Chef Simulator',
    desc: 'A chef simulator game.',
    repoUrl: 'https://github.com/mikeAlpha/ChefSimulator',
    videoUrl: ''
  },
  {
    id: 'room-traversal',
    title: 'Room Traversal',
    desc: '2D game based on node and graph traversal using Unity and Node.js.',
    repoUrl: 'https://github.com/mikeAlpha/RoomTraversal',
    videoUrl: ''
  }
];

function renderPersonalGrid() {
  const grid = document.querySelector('#personal-projects-grid');
  if (!grid) return;

  grid.innerHTML = personalRepos.map((repo) => `
    <div class="personal-card" data-repo-id="${repo.id}">
      <button class="personal-project-preview" type="button" data-repo-id="${repo.id}" aria-label="Open ${repo.title} video preview">
        <span class="personal-project-play-icon" aria-hidden="true">&#9654;</span>
        <span>Open video preview</span>
      </button>
      <div class="personal-card-body">
        <h3>${repo.title}</h3>
        <p>${repo.desc}</p>
        <div class="personal-card-actions">
          <a href="${repo.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-secondary btn-sm">
            GitHub ↗
          </a>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.personal-project-preview').forEach((button) => {
    const repo = personalRepos.find((item) => item.id === button.dataset.repoId);
    if (!repo) return;
    button.addEventListener('click', () => {
      openVideoModal({ title: repo.title, subtitle: 'Personal Project', videoUrl: repo.videoUrl });
    });
  });
}


// --- 7. NAVIGATION & 5-STEP FLOW CONTROLLER ---
let currentView = 'home';
let activeFilter = 'all';
let activeProjectId = projectsData[0].id;
let currentWorldIndex = 0;

let targetLookAt = new THREE.Vector3(0, 0, 0);
let targetCamPos = overviewOffset.clone();
let isTransitioning = false;
let homeHoverX = 0;
let homeHoverY = 0;
const homeIslandIndex = 2; // Calm cottage & waterfall island (not ADAS)
const homeIslandTarget = worlds[homeIslandIndex].target;
const homeBaseCamPos = new THREE.Vector3(
  homeIslandTarget.x + overviewOffset.x * 0.56 - 2.6,
  homeIslandTarget.y + overviewOffset.y * 0.56,
  homeIslandTarget.z + overviewOffset.z * 0.56
);

const viewEls = {
  home: document.querySelector('#view-home'),
  projects: document.querySelector('#view-projects'),
  'project-detail': document.querySelector('#view-project-detail'),
  personal: document.querySelector('#view-personal'),
  about: document.querySelector('#view-about'),
  '3d-world': document.querySelector('#view-3d-world')
};

const siteHeader = document.querySelector('#site-header');
const telemetryPanel = document.querySelector('#telemetry-panel');
const worldPopupMenu = document.querySelector('#world-popup-menu');

function switchPage(viewName, options = {}) {
  currentView = viewName;

  // Show/hide views
  Object.entries(viewEls).forEach(([key, el]) => {
    if (!el) return;
    const isTarget = key === viewName;
    el.classList.toggle('hidden', !isTarget);
    el.classList.toggle('active', isTarget);
  });

  // Top nav visibility & active highlight
  if (siteHeader) {
    siteHeader.classList.toggle('hidden', viewName === '3d-world');
  }
  const navHighlight = viewName === 'project-detail' || viewName === '3d-world' ? 'projects' : viewName;
  document.querySelectorAll('.nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === navHighlight);
  });

  // Main 3D canvas visibility
  const showMainCanvas = viewName === 'home' || viewName === '3d-world';
  document.body.classList.toggle('canvas-hidden', !showMainCanvas);

  if (viewName === 'home') {
    isOverviewMode = true;
    targetFrustum = 18.0;
    targetLookAt.set(homeIslandTarget.x - 2.6, homeIslandTarget.y + 0.4, homeIslandTarget.z);
    targetCamPos.copy(homeBaseCamPos);
    isTransitioning = true;
    // Show only the calm cottage island on Homepage (not ADAS), no beacons, no orbit/zoom
    worlds.forEach((w, idx) => (w.group.visible = idx === homeIslandIndex));
    islandBeacons.forEach((b) => (b.group.visible = false));
    controls.enabled = false;
    controls.enableZoom = false;
    controls.enableRotate = false;
    controls.enablePan = false;
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (viewName === 'projects') {
    controls.enabled = false;
    renderProjectsGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === 'project-detail') {
    controls.enabled = false;
    if (options.projectId) activeProjectId = options.projectId;
    renderProjectDetail(activeProjectId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === 'personal') {
    controls.enabled = false;
    renderPersonalGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === 'about') {
    controls.enabled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === '3d-world') {
    // Keep the 3D island experience exclusively for ADAS (Island 0)
    worlds.forEach((w, idx) => (w.group.visible = idx === 0));
    islandBeacons.forEach((b) => (b.group.visible = false));
    controls.enabled = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.enablePan = true;
    diveIntoWorld(0);
  }
}

// --- 8. PROJECTS GRID & DETAIL RENDERING ---
function renderProjectThumbnail(p) {
  if (p.thumbGif) {
    return `<img src="${p.thumbGif}" alt="${p.title} preview" loading="lazy" />`;
  }
  return `<canvas class="thumb-3d-canvas" data-scene="${p.thumbSceneType || 'adas'}" width="${thumbWidth}" height="${thumbHeight}"></canvas>`;
}

function renderProjectsGrid() {
  const grid = document.querySelector('#projects-grid');
  if (!grid) return;

  const filtered =
    activeFilter === 'all'
      ? projectsData
      : projectsData.filter((p) => p.category === activeFilter);

  grid.innerHTML = filtered
    .map(
      (p) => `
      <article class="project-card" data-project-id="${p.id}" tabindex="0" role="button">
        <div class="project-thumb">${renderProjectThumbnail(p)}</div>
        <div class="project-card-body">
          <span class="project-card-meta">${p.subtitle}</span>
          <h3 class="project-card-title">${p.title}</h3>
          <div class="project-card-footer">
            <div class="tag-row">
              ${p.tags.slice(0, 3).map((t) => `<span class="tech-pill">${t}</span>`).join('')}
            </div>
            <span class="card-arrow" aria-hidden="true">&rarr;</span>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('.project-card').forEach((card) => {
    const openDetail = () => switchPage('project-detail', { projectId: card.dataset.projectId });
    card.addEventListener('click', openDetail);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail();
      }
    });
  });
}

function renderProjectDetail(projectId) {
  const container = document.querySelector('#project-detail-content');
  if (!container) return;
  const p = projectsData.find((item) => item.id === projectId) || projectsData[0];
  activeProjectId = p.id;

  container.innerHTML = `
    <div class="detail-header" style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <div>
        <h2 class="page-title">${p.title}</h2>
        <p class="detail-category">${p.subtitle}</p>
      </div>
      ${
        p.demoType === 'island'
          ? `<button id="btn-launch-project-demo-top" class="btn-primary">
              &#9654; Launch Demo
            </button>`
          : ''
      }
    </div>

    <div class="detail-hero-banner">${renderProjectThumbnail(p)}</div>

    <div class="detail-metrics">
      ${p.metrics
        .map(
          (m) => `
        <div class="metric-box">
          <strong>${m.num}</strong>
          <span>${m.label}</span>
        </div>`
        )
        .join('')}
    </div>

    <div class="detail-section">
      <h3>Overview</h3>
      <p>${p.overview}</p>
    </div>

    <div class="detail-section">
      <h3>My Contribution</h3>
      <p>${p.contribution}</p>
    </div>

    <div class="detail-section">
      <h3>Technical Modules</h3>
      <div class="project-sections-list">
        ${(p.sections || [])
          .map(
            (sec, sIdx) => `
          <div class="project-subcard">
            <div class="project-subcard-top">
              <h4>${sec.title}</h4>
              ${sec.showVideoButton ? `<button class="btn-watch-video" type="button" data-video-url="${sec.videoUrl}" data-video-title="${sec.title}" data-project-title="${p.title}">&#9654; Watch Video</button>` : ''}
            </div>
            <p>${sec.description}</p>
            <div class="tag-row">
              ${(sec.tags || []).map((t) => `<span class="tech-pill">${t}</span>`).join('')}
            </div>
          </div>`
          )
          .join('')}
      </div>
    </div>



    ${
      p.demoType === 'island'
        ? `<button id="btn-launch-project-demo" class="btn-primary btn-launch-demo">
            &#9654; Launch Demo
          </button>`
        : ''
    }
    ${
      p.showVideoButton
        ? `<button id="btn-watch-project-video" class="btn-primary btn-launch-demo">
            &#9654; Watch Video
          </button>`
        : ''
    }
  `;



  const launchBtn = document.querySelector('#btn-launch-project-demo');
  const launchTopBtn = document.querySelector('#btn-launch-project-demo-top');
  const projectVideoBtn = document.querySelector('#btn-watch-project-video');
  const launchAdas = () => switchPage('3d-world', { worldIndex: 0 });
  if (launchBtn) launchBtn.addEventListener('click', launchAdas);
  if (launchTopBtn) launchTopBtn.addEventListener('click', launchAdas);
  if (projectVideoBtn) {
    projectVideoBtn.addEventListener('click', () => {
      openVideoModal({ title: p.title, subtitle: p.subtitle, videoUrl: p.videoUrl });
    });
  }
  container.querySelectorAll('.btn-watch-video').forEach((button) => {
    button.addEventListener('click', () => {
      openVideoModal({
        title: button.dataset.videoTitle,
        subtitle: button.dataset.projectTitle,
        videoUrl: button.dataset.videoUrl
      });
    });
  });
}

// --- 9. 3D WORLD DEMO OVERLAY CONTROLLERS ---
function diveIntoWorld(index) {
  const newIndex = ((index % worlds.length) + worlds.length) % worlds.length;
  currentWorldIndex = newIndex;
  const activeWorld = worlds[newIndex];

  isOverviewMode = false;
  targetFrustum = worldFrustum;
  targetLookAt.copy(activeWorld.target);
  targetCamPos.copy(activeWorld.target).add(isoOffset);
  isTransitioning = true;

  if (telemetryPanel) {
    telemetryPanel.classList.toggle('hidden', newIndex !== 0);
  }

  document.querySelectorAll('.world-tab-btn').forEach((tab) => {
    tab.classList.toggle('active', parseInt(tab.dataset.index, 10) === newIndex);
  });

  islandBeacons.forEach((b, i) => (b.group.visible = i !== newIndex));
  renderWorldPopupMenu(activeWorld);
}

function renderWorldPopupMenu(world) {
  const numEl = document.querySelector('#world-number');
  const nameEl = document.querySelector('#world-name');
  const domEl = document.querySelector('#world-domain');
  const bodyEl = document.querySelector('#world-dynamic-content');
  if (!bodyEl) return;

  if (numEl) numEl.textContent = `WORLD ${world.index + 1} / 4`;
  if (nameEl) nameEl.textContent = world.name;
  if (domEl) domEl.textContent = world.domain;

  let html = `<p>${world.description}</p>`;

  if (world.index === 0) {
    const deg = Math.round(THREE.MathUtils.radToDeg(obstacleAngleRad)) % 360;
    html += `
      <div class="world-control-group">
        <label for="obstacle-orbit-slider">
          <span>Obstacle Angle</span>
          <span id="obstacle-orbit-val">${deg}&deg;</span>
        </label>
        <input type="range" id="obstacle-orbit-slider" min="0" max="360" value="${deg}" step="1" />
      </div>
      <div class="world-control-group">
        <label for="obstacle-dist-slider">
          <span>Proximity Penetration</span>
          <span id="obstacle-dist-val">Squished</span>
        </label>
        <input type="range" id="obstacle-dist-slider" min="12" max="38" value="${Math.round(obstacleDistance * 10)}" step="1" />
      </div>
      <div class="world-control-group">
        <label for="steering-slider">
          <span>Steering Angle (A / D)</span>
          <span id="steering-val">${currentSteeringAngle}&deg;</span>
        </label>
        <input type="range" id="steering-slider" min="-35" max="35" value="${currentSteeringAngle}" step="1" />
      </div>
    `;
  } else if (world.index === 1) {
    html += `
      <div class="world-control-group">
        <button id="btn-toggle-crystal-wire" class="btn-secondary btn-sm" style="width:100%;">
          ${crystalMat.wireframe ? 'Switch to Metallic PBR' : 'Switch to Wireframe Pass'}
        </button>
      </div>
    `;
  } else if (world.index === 2) {
    html += `
      <div class="world-control-group">
        <button id="btn-bounce-coin" class="btn-primary btn-sm" style="width:100%;">
          Bounce Coin (Physics Impulse)
        </button>
      </div>
    `;
  } else if (world.index === 3) {
    html += `
      <div class="world-control-group" style="display:flex;gap:8px;">
        <button id="btn-toggle-gizmo" class="btn-secondary btn-sm" style="flex:1;">Toggle Axes</button>
        <button id="btn-toggle-wire" class="btn-secondary btn-sm" style="flex:1;">Toggle Wireframe</button>
      </div>
    `;
  }

  bodyEl.innerHTML = html;
  if (worldPopupMenu) worldPopupMenu.classList.remove('hidden');

  if (world.index === 0) {
    const sSlider = document.querySelector('#steering-slider');
    const sVal = document.querySelector('#steering-val');
    if (sSlider) {
      sSlider.addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        if (sVal) sVal.textContent = `${v > 0 ? '+' : ''}${v}Â°`;
        updateSteeringGuidelines(v);
      });
    }
    const oSlider = document.querySelector('#obstacle-orbit-slider');
    const oVal = document.querySelector('#obstacle-orbit-val');
    if (oSlider) {
      oSlider.addEventListener('input', (e) => {
        isAutoPatrol = false;
        const deg = parseFloat(e.target.value);
        obstacleAngleRad = THREE.MathUtils.degToRad(deg);
        if (oVal) oVal.textContent = `${deg}Â°`;
        updateRubberBandSpline();
      });
    }
    const dSlider = document.querySelector('#obstacle-dist-slider');
    if (dSlider) {
      dSlider.addEventListener('input', (e) => {
        isAutoPatrol = false;
        obstacleDistance = parseFloat(e.target.value) / 10;
        updateRubberBandSpline();
      });
    }
  } else if (world.index === 1) {
    const btn = document.querySelector('#btn-toggle-crystal-wire');
    if (btn) {
      btn.addEventListener('click', () => {
        crystalMat.wireframe = !crystalMat.wireframe;
        btn.textContent = crystalMat.wireframe ? 'Switch to Metallic PBR' : 'Switch to Wireframe Pass';
      });
    }
  } else if (world.index === 2) {
    const btn = document.querySelector('#btn-bounce-coin');
    if (btn) btn.addEventListener('click', () => { coinBounceTime = 1.0; });
  } else if (world.index === 3) {
    const gBtn = document.querySelector('#btn-toggle-gizmo');
    const wBtn = document.querySelector('#btn-toggle-wire');
    if (gBtn) gBtn.addEventListener('click', () => { gizmoGroup.visible = !gizmoGroup.visible; });
    if (wBtn) wBtn.addEventListener('click', () => { wireMesh.material.wireframe = !wireMesh.material.wireframe; });
  }
}

// --- 11. GLOBAL EVENT BINDINGS ---
document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', () => switchPage(el.dataset.nav));
});

document.querySelectorAll('#project-filters .filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#project-filters .filter-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    activeFilter = pill.dataset.filter;
    renderProjectsGrid();
  });
});

const btnBackProjects = document.querySelector('#btn-back-to-projects');
if (btnBackProjects) btnBackProjects.addEventListener('click', () => switchPage('projects'));

const btnExit3d = document.querySelector('#btn-exit-3d');
if (btnExit3d) btnExit3d.addEventListener('click', () => switchPage('project-detail'));

const btnPopupClose = document.querySelector('#btn-popup-close');
if (btnPopupClose && worldPopupMenu) {
  btnPopupClose.addEventListener('click', () => worldPopupMenu.classList.add('hidden'));
}

// Video Modal
const videoModal = document.querySelector('#video-modal');
const videoTitleEl = document.querySelector('#video-modal-title');
const videoSubEl = document.querySelector('#video-modal-subtitle');
const videoWrapEl = document.querySelector('#video-player-wrap');

function openVideoModal(project) {
  if (!videoModal || !videoWrapEl) return;
  if (videoTitleEl) videoTitleEl.textContent = project.title;
  if (videoSubEl) videoSubEl.textContent = project.subtitle;

  if (project.videoUrl) {
    const isEmbed = project.videoUrl.includes('youtube.com') || project.videoUrl.includes('youtu.be') || project.videoUrl.includes('vimeo.com');
    videoWrapEl.innerHTML = isEmbed
      ? `<iframe src="${project.videoUrl}" allow="autoplay; fullscreen" allowfullscreen></iframe>`
      : `<video src="${project.videoUrl}" controls autoplay playsinline></video>`;
  } else {
    videoWrapEl.innerHTML = `
      <div class="video-placeholder">
        <div class="video-play-badge">&#9654;</div>
        <h4>${project.title} &mdash; Video Preview</h4>
        <p>No video preview is available yet.</p>
      </div>`;
  }

  videoModal.classList.remove('hidden');
}

function closeVideoModal() {
  if (!videoModal) return;
  videoModal.classList.add('hidden');
  if (videoWrapEl) videoWrapEl.innerHTML = '';
}

document.querySelector('#btn-close-video')?.addEventListener('click', closeVideoModal);
videoModal?.addEventListener('click', (e) => {
  if (e.target === videoModal) closeVideoModal();
});

// Resume Modal
const resumeModal = document.querySelector('#resume-modal');
const openResume = () => resumeModal?.classList.remove('hidden');
const closeResume = () => resumeModal?.classList.add('hidden');

document.querySelector('#btn-open-resume')?.addEventListener('click', openResume);
document.querySelector('#btn-about-resume')?.addEventListener('click', openResume);
document.querySelector('#btn-close-resume')?.addEventListener('click', closeResume);
document.querySelector('#btn-print-resume')?.addEventListener('click', () => window.print());
resumeModal?.addEventListener('click', (e) => {
  if (e.target === resumeModal) closeResume();
});

// Subtle camera hover parallax on Homepage
window.addEventListener('pointermove', (e) => {
  if (currentView !== 'home') return;
  homeHoverX = (e.clientX / window.innerWidth) * 2 - 1;
  homeHoverY = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

// Raycasting on main 3D canvas (3D World only)
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
  if (e.target !== canvas) return;
  if (currentView !== '3d-world') return;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(clickableIslands, false);
  if (intersects.length > 0) {
    const clickedIdx = intersects[0].object.userData.islandIndex;
    if (clickedIdx !== undefined) diveIntoWorld(clickedIdx);
  }
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (videoModal && !videoModal.classList.contains('hidden')) {
      closeVideoModal();
    } else if (resumeModal && !resumeModal.classList.contains('hidden')) {
      closeResume();
    } else if (currentView === '3d-world') {
      switchPage('project-detail');
    }
    return;
  }
  if (currentView === '3d-world' && currentWorldIndex === 0) {
    const sSlider = document.querySelector('#steering-slider');
    const sVal = document.querySelector('#steering-val');
    if (sSlider && ['ArrowLeft', 'KeyA'].includes(e.code)) {
      const v = Math.max(-35, parseFloat(sSlider.value) - 3);
      sSlider.value = v;
      if (sVal) sVal.textContent = `${v > 0 ? '+' : ''}${v}Â°`;
      updateSteeringGuidelines(v);
    } else if (sSlider && ['ArrowRight', 'KeyD'].includes(e.code)) {
      const v = Math.min(35, parseFloat(sSlider.value) + 3);
      sSlider.value = v;
      if (sVal) sVal.textContent = `${v > 0 ? '+' : ''}${v}Â°`;
      updateSteeringGuidelines(v);
    }
  }
});

// --- 12. RESIZE HANDLER ---
window.addEventListener('resize', () => {
  const a = window.innerWidth / window.innerHeight;
  camera.left = (-currentFrustum * a) / 2;
  camera.right = (currentFrustum * a) / 2;
  camera.top = currentFrustum / 2;
  camera.bottom = -currentFrustum / 2;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// --- 13. HIGH-PERFORMANCE ANIMATION LOOP ---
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

  // Render main 3D scene when visible (Home or 3D World)
  renderProjectThumbnails(time);

  if (currentView === 'home' || currentView === '3d-world') {
    if (Math.abs(currentFrustum - targetFrustum) > 0.05) {
      currentFrustum = THREE.MathUtils.lerp(currentFrustum, targetFrustum, delta * 4.0);
      const a = window.innerWidth / window.innerHeight;
      camera.left = (-currentFrustum * a) / 2;
      camera.right = (currentFrustum * a) / 2;
      camera.top = currentFrustum / 2;
      camera.bottom = -currentFrustum / 2;
      camera.updateProjectionMatrix();
    }

    if (isTransitioning) {
      camera.position.lerp(targetCamPos, delta * 3.8);
      controls.target.lerp(targetLookAt, delta * 3.8);
      if (camera.position.distanceTo(targetCamPos) < 0.05 && controls.target.distanceTo(targetLookAt) < 0.05) {
        isTransitioning = false;
      }
    } else if (currentView === 'home') {
      // Gentle hover-driven camera parallax (no zoom or orbit)
      const px = homeBaseCamPos.x + homeHoverX * 1.1;
      const py = homeBaseCamPos.y - homeHoverY * 0.65;
      const pz = homeBaseCamPos.z - homeHoverX * 0.85;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, px, delta * 2.8);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, py, delta * 2.8);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, pz, delta * 2.8);
      camera.lookAt(targetLookAt);
    }

    worlds.forEach((w) => {
      w.group.position.y = w.basePosY + Math.sin(time * 1.2 + w.bobPhase) * 0.12;
    });

    if (isOverviewMode) {
      islandBeacons.forEach((b, i) => {
        b.diamond.rotation.y += delta * 1.2;
        b.diamond.position.y = Math.sin(time * 2.0 + i) * 0.15;
        const s = 1.0 + Math.sin(time * 3.0 + i) * 0.12;
        b.ring.scale.set(s, s, s);
      });
    }

    cloudsGroup.children.forEach((c, idx) => {
      c.position.x += delta * (0.2 + idx * 0.05);
      if (c.position.x > 35) c.position.x = -35;
    });

    if (!isOverviewMode && currentWorldIndex === 0 && isAutoPatrol) {
      obstacleAngleRad += delta * 0.65;
      obstacleDistance = 1.6 + Math.sin(time * 1.4) * 0.45;
      const oSlider = document.querySelector('#obstacle-orbit-slider');
      const oVal = document.querySelector('#obstacle-orbit-val');
      const dSlider = document.querySelector('#obstacle-dist-slider');
      if (oSlider) {
        const deg = Math.round(THREE.MathUtils.radToDeg(obstacleAngleRad) % 360);
        oSlider.value = deg;
        if (oVal) oVal.textContent = `${deg}Â°`;
      }
      if (dSlider) dSlider.value = Math.round(obstacleDistance * 10);
      updateRubberBandSpline();
    }

    crystal.rotation.y += delta * 0.8;
    crystal.rotation.x = Math.sin(time * 1.5) * 0.2;

    if (coinBounceTime > 0) {
      coinBounceTime = Math.max(0, coinBounceTime - delta * 1.5);
      coinMesh.position.y = 1.4 + Math.sin(coinBounceTime * Math.PI) * 1.2;
    }
    coinMesh.rotation.y += delta * 1.5;

    wireMesh.rotation.x += delta * 0.5;
    wireMesh.rotation.y += delta * 0.7;

    if (currentView === '3d-world') {
      controls.update();
    }
    renderer.render(scene, camera);

    frameCount++;
    if (time - lastFpsTime >= 0.5) {
      if (fpsEl) fpsEl.textContent = `${Math.round(frameCount / (time - lastFpsTime))} FPS`;
      if (dcEl) dcEl.textContent = renderer.info.render.calls;
      if (triEl) triEl.textContent = renderer.info.render.triangles.toLocaleString();
      frameCount = 0;
      lastFpsTime = time;
    }
  }
}

// Render 3D project thumbnails when on Projects or Project Detail view
function renderProjectThumbnails(time) {
  if (currentView !== 'projects' && currentView !== 'project-detail') return;
  const canvases = document.querySelectorAll('.thumb-3d-canvas');
  canvases.forEach((c, idx) => {
    const entry = thumbScenes[c.dataset.scene];
    if (!entry) return;
    entry.pivot.rotation.y = time * 0.45 + idx * 0.7;
    thumbRenderer.render(entry.scene, thumbCamera);
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(thumbRenderer.domElement, 0, 0, c.width, c.height);
    }
  });
}

// Start on Homepage
switchPage('home');
animate();
