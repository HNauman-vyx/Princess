import * as THREE from 'three';

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
}

export const WATER_LEVEL = 0.0;

/**
 * Main forward-facing route waypoints from Starting Shore (South)
 * to the Waterfall Sanctuary Anniversary Monument (North).
 */
export const JOURNEY_WAYPOINTS: Array<[number, number]> = [
  [0, 34],
  [0, 29], // Stop 1: Starting Shore
  [-3.5, 23],
  [-9, 17],
  [-14, 10], // Stop 2: November Storm
  [-10, 3],
  [-5, -1.5],
  [0, -2], // Stop 3: Little Bridge
  [6, -4.5],
  [11, -9.5],
  [13, -15], // Stop 4: Our Little Memories
  [10, -22],
  [5, -26.5],
  [2, -29], // Stop 5: Garden of Better Days
  [1, -36],
  [0, -44] // Stop 6: Anniversary Destination
];

/**
 * Centerline of the turquoise river/lagoon flowing from the north waterfall
 * basin, past the garden, into the central pond, under Stop 3 bridge, and out
 * to the eastern cove.
 */
const RIVER_POINTS: Array<[number, number, number]> = [
  // [x, z, halfWidth]
  [0, -49.5, 4.2],
  [-6.5, -45, 2.6],
  [-8.0, -36, 2.5],
  [-7.5, -26, 2.6],
  [-4.5, -15, 3.8],
  [-1.0, -6.5, 2.8],
  [0.0, -2.0, 2.7], // Flows directly under The Little Bridge
  [5.0, 2.0, 3.0],
  [14.0, 4.5, 3.8],
  [25.0, 6.5, 5.2],
  [38.0, 9.0, 7.0]
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function distToSegmentWithWidth(
  px: number,
  pz: number,
  ax: number,
  az: number,
  aw: number,
  bx: number,
  bz: number,
  bw: number
): { dist: number; width: number } {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  let t = 0;
  if (lenSq > 0.0001) {
    t = Math.max(0, Math.min(1, ((px - ax) * abx + (pz - az) * abz) / lenSq));
  }
  const cx = ax + abx * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return {
    dist: Math.sqrt(dx * dx + dz * dz),
    width: aw + (bw - aw) * t
  };
}

export function getRiverDistanceInfo(x: number, z: number): { dist: number; width: number } {
  let bestDist = Infinity;
  let bestWidth = 2.5;
  for (let i = 0; i < RIVER_POINTS.length - 1; i++) {
    const a = RIVER_POINTS[i];
    const b = RIVER_POINTS[i + 1];
    const res = distToSegmentWithWidth(x, z, a[0], a[1], a[2], b[0], b[1], b[2]);
    if (res.dist < bestDist) {
      bestDist = res.dist;
      bestWidth = res.width;
    }
  }
  return { dist: bestDist, width: bestWidth };
}

export function getPathDistance(x: number, z: number): number {
  let bestDist = Infinity;
  for (let i = 0; i < JOURNEY_WAYPOINTS.length - 1; i++) {
    const [ax, az] = JOURNEY_WAYPOINTS[i];
    const [bx, bz] = JOURNEY_WAYPOINTS[i + 1];
    const res = distToSegmentWithWidth(x, z, ax, az, 1, bx, bz, 1);
    if (res.dist < bestDist) bestDist = res.dist;
  }
  return bestDist;
}

/**
 * Bridge deck region centered at (0, -2) spanning X in [-4.5, 4.5], Z in [-3.5, -0.5]
 */
export function isOnBridge(x: number, z: number): boolean {
  return x >= -4.5 && x <= 4.5 && z >= -3.5 && z <= -0.5;
}

export function getBridgeSurfaceHeight(x: number): number {
  // Smooth arch peaking at x = 0
  const t = Math.max(-1, Math.min(1, x / 4.5));
  const arch = Math.cos(t * Math.PI * 0.5) * 1.15;
  return 1.25 + arch;
}

/**
 * Base ground height of the island (excluding the bridge deck).
 * Negative values are underwater seabed.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Elliptical organic island mask centered around (0, -6)
  const cx = x / 34;
  const cz = (z + 6) / 46;
  const radial = Math.sqrt(cx * cx + cz * cz);
  const angle = Math.atan2(cz, cx);
  const coastNoise =
    0.07 * Math.sin(angle * 3 + 0.4) +
    0.05 * Math.cos(angle * 5 - 0.8) +
    0.03 * Math.sin(angle * 7 + 1.2);

  const islandMask = 1 - smoothstep(0.74 + coastNoise, 1.04 + coastNoise, radial);

  if (islandMask <= 0.001) {
    return -1.4;
  }

  // Gentle terraced elevation from Southern Beach (y ~ 0.6) to North Sanctuary (y ~ 2.4)
  const northSlope = smoothstep(32, -46, z) * 1.55;
  const rollingHills =
    Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.28 +
    Math.sin((x + z) * 0.06) * 0.18;

  let height = -1.2 + islandMask * (1.85 + northSlope + rollingHills);

  // Flatten slightly along the main journey path so walking feels crisp and cozy
  const pathDist = getPathDistance(x, z);
  const pathFlatten = 1 - smoothstep(1.8, 4.5, pathDist);
  const targetPathHeight = 0.68 + smoothstep(32, -46, z) * 1.55;
  height = THREE.MathUtils.lerp(height, targetPathHeight, pathFlatten * 0.65);

  // Monument Sanctuary Dais plateau around (0, -44)
  const monumentDist = Math.hypot(x - 0, z - -44);
  if (monumentDist < 8.5) {
    const daisMix = 1 - smoothstep(5.5, 8.5, monumentDist);
    height = THREE.MathUtils.lerp(height, 2.35, daisMix);
  }

  // Starting Shore flat sandy beach around (0, 30)
  const shoreDist = Math.hypot(x - 0, z - 30);
  if (shoreDist < 9.0) {
    const shoreMix = 1 - smoothstep(4.5, 9.0, shoreDist);
    height = THREE.MathUtils.lerp(height, 0.72, shoreMix);
  }

  // Carve the turquoise river & central pond
  const river = getRiverDistanceInfo(x, z);
  if (river.dist < river.width + 1.8) {
    const carve = 1 - smoothstep(river.width * 0.45, river.width + 1.8, river.dist);
    height = THREE.MathUtils.lerp(height, -0.95, carve);
  }

  return height;
}

/**
 * Walkable height for the player & NPCs (includes the Little Bridge deck).
 */
export function getWalkableHeight(x: number, z: number): number {
  const ground = getTerrainHeight(x, z);
  if (isOnBridge(x, z)) {
    return Math.max(ground, getBridgeSurfaceHeight(x));
  }
  return ground;
}

/**
 * Resolves horizontal collisions against water boundaries, bridge rails,
 * and registered rock/building/tree circle colliders.
 */
export function resolveWorldMovement(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  colliders: CircleCollider[],
  playerRadius = 0.45
): { x: number; z: number } {
  let x = nextX;
  let z = nextZ;

  // Keep bridge side rails solid when on bridge
  const wasOnBridge = isOnBridge(prevX, prevZ);
  if (wasOnBridge && !isOnBridge(x, z)) {
    // Allow exiting bridge cleanly at the West/East ends (x < -4.4 or x > 4.4),
    // but block walking sideways off the bridge into the river!
    if (x > -4.35 && x < 4.35) {
      z = THREE.MathUtils.clamp(z, -3.45, -0.55);
    }
  }

  // Push back out of circle colliders (trees, rocks, buildings)
  for (let i = 0; i < colliders.length; i++) {
    const col = colliders[i];
    const dx = x - col.x;
    const dz = z - col.z;
    const minDist = col.radius + playerRadius;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDist * minDist && distSq > 0.00001) {
      const dist = Math.sqrt(distSq);
      const push = (minDist - dist) / dist;
      x += dx * push;
      z += dz * push;
    }
  }

  // Prevent wading into deep ocean or deep river channel unless on the bridge
  const walkableY = getWalkableHeight(x, z);
  if (walkableY < 0.08 && !isOnBridge(x, z)) {
    // Try sliding along X or Z independently so movement feels smooth along shores
    const slideX = getWalkableHeight(x, prevZ);
    const slideZ = getWalkableHeight(prevX, z);
    if (slideX >= 0.08 || isOnBridge(x, prevZ)) {
      z = prevZ;
    } else if (slideZ >= 0.08 || isOnBridge(prevX, z)) {
      x = prevX;
    } else {
      x = prevX;
      z = prevZ;
    }
  }

  return { x, z };
}
