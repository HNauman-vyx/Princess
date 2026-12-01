import * as THREE from 'three';
import { PaletteMaterials } from './materials';
import {
  CircleCollider,
  getPathDistance,
  getRiverDistanceInfo,
  getTerrainHeight,
  JOURNEY_WAYPOINTS
} from './terrain';

export interface WorldAnimatedParts {
  ocean: THREE.Mesh;
  waterfallSheets: THREE.Mesh[];
  palmCrowns: THREE.Group[];
  lanternFlames: THREE.Mesh[];
  colliders: CircleCollider[];
}

export function buildIslandWorld(
  scene: THREE.Scene,
  materials: PaletteMaterials
): WorldAnimatedParts {
  const colliders: CircleCollider[] = [];
  const palmCrowns: THREE.Group[] = [];
  const lanternFlames: THREE.Mesh[] = [];
  const waterfallSheets: THREE.Mesh[] = [];

  // 1. Ocean & Shallow Lagoon
  const oceanGeo = new THREE.PlaneGeometry(320, 320, 36, 36);
  oceanGeo.rotateX(-Math.PI / 2);
  const ocean = new THREE.Mesh(oceanGeo, materials.ocean);
  ocean.position.y = 0.0;
  ocean.receiveShadow = true;
  scene.add(ocean);

  const seabed = new THREE.Mesh(
    new THREE.PlaneGeometry(320, 320),
    new THREE.MeshLambertMaterial({ color: 0x0a7e9e })
  );
  seabed.rotation.x = -Math.PI / 2;
  seabed.position.y = -1.6;
  scene.add(seabed);

  // 2. Sculpted Low-Poly Island Terrain Mesh with Vertex Colors
  const sizeX = 96;
  const sizeZ = 114;
  const segX = 88;
  const segZ = 104;
  const terrainGeo = new THREE.PlaneGeometry(sizeX, sizeZ, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);

  const cDeepSand = new THREE.Color(0xe6c78d);
  const cSand = new THREE.Color(0xf6e2b3);
  const cPath = new THREE.Color(0xf4e8cb);
  const cGrass = new THREE.Color(0x68cc4c);
  const cLush = new THREE.Color(0x49c452);
  const cStormGrass = new THREE.Color(0x5c9b6b);
  const cRockEdge = new THREE.Color(0x9a654a);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i) - 6; // Center terrain mesh around (0, -6)
    posAttr.setZ(i, z);

    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);

    const pathDist = getPathDistance(x, z);
    const river = getRiverDistanceInfo(x, z);
    const stormDist = Math.hypot(x - -14, z - 10);
    const gardenDist = Math.hypot(x - 2, z - -29);

    if (y < 0.15) {
      tmpColor.copy(cDeepSand);
    } else if (y < 0.88 || river.dist < river.width + 2.2) {
      tmpColor.copy(cSand);
    } else if (pathDist < 1.9 && y >= 0.65) {
      tmpColor.copy(cPath);
    } else {
      tmpColor.copy(cGrass);
      if (gardenDist < 14) {
        const gBlend = 1 - Math.min(1, gardenDist / 14);
        tmpColor.lerp(cLush, gBlend * 0.75);
      }
      if (stormDist < 10) {
        const sBlend = 1 - Math.min(1, stormDist / 10);
        tmpColor.lerp(cStormGrass, sBlend * 0.55);
      }
      if (y < 1.0 && pathDist > 3.5) {
        tmpColor.lerp(cRockEdge, 0.15);
      }
    }

    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Shallow turquoise foam rings in the central pond & river mouth
  const foamSpots: Array<[number, number, number]> = [
    [-4.5, -15, 3.6],
    [0, -49.2, 4.3],
    [22, 6, 4.0],
    [0, 39, 5.5]
  ];
  foamSpots.forEach(([fx, fz, fr]) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(fr * 0.85, fr, 24),
      materials.foam
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(fx, 0.04, fz);
    scene.add(ring);
  });

  // 3. Stepping Stones along the main Journey Route (visual breadcrumb)
  const stoneGeo = new THREE.CylinderGeometry(0.62, 0.7, 0.14, 7);
  for (let i = 0; i < JOURNEY_WAYPOINTS.length - 1; i++) {
    const [ax, az] = JOURNEY_WAYPOINTS[i];
    const [bx, bz] = JOURNEY_WAYPOINTS[i + 1];
    const dist = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(2, Math.floor(dist / 2.2));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const sx = ax + (bx - ax) * t + Math.sin(s * 2.1) * 0.18;
      const sz = az + (bz - az) * t + Math.cos(s * 1.7) * 0.18;
      // Skip placing stones directly over the river channel (bridge sits there)
      const river = getRiverDistanceInfo(sx, sz);
      if (river.dist < river.width + 0.8) continue;

      const sy = getTerrainHeight(sx, sz);
      if (sy < 0.2) continue;

      const stone = new THREE.Mesh(stoneGeo, materials.pathStone);
      stone.position.set(sx, sy + 0.03, sz);
      stone.rotation.y = (i + s) * 0.7;
      stone.scale.set(1, 1, 0.85 + ((s % 3) * 0.1));
      stone.receiveShadow = true;
      scene.add(stone);
    }
  }

  // 4. Chunky Terraced Terracotta Cliffs Framing the Island (Reference Style)
  function addRockCluster(
    x: number,
    z: number,
    baseRadius: number,
    height: number,
    withGrassCap = true,
    registerCollider = true
  ) {
    const group = new THREE.Group();
    const baseY = Math.max(-0.4, getTerrainHeight(x, z));

    const rockGeo = new THREE.DodecahedronGeometry(baseRadius, 0);
    const rock = new THREE.Mesh(rockGeo, materials.rock);
    rock.scale.set(1.15, height / baseRadius, 1.0);
    rock.position.y = height * 0.45;
    rock.rotation.y = (x + z) * 0.37;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);

    const sideRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(baseRadius * 0.7, 0),
      materials.rockDark
    );
    sideRock.position.set(baseRadius * 0.55, height * 0.28, baseRadius * 0.3);
    sideRock.scale.set(1, (height * 0.65) / (baseRadius * 0.7), 1);
    sideRock.castShadow = true;
    sideRock.receiveShadow = true;
    group.add(sideRock);

    if (withGrassCap) {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(baseRadius * 0.72, baseRadius * 0.88, 0.55, 7),
        materials.grass
      );
      cap.position.y = height * 0.92;
      cap.castShadow = true;
      cap.receiveShadow = true;
      group.add(cap);
    }

    group.position.set(x, baseY, z);
    scene.add(group);

    if (registerCollider) {
      colliders.push({ x, z, radius: baseRadius * 0.95 });
    }
  }

  // Dramatic terraced cliff backdrop behind the Waterfall Sanctuary (North)
  const northCliffs: Array<[number, number, number, number]> = [
    [-18, -53, 4.2, 10.5],
    [-11, -56, 4.8, 13.5],
    [-4, -58, 4.5, 15.0],
    [4, -58, 4.5, 15.0],
    [11, -56, 4.8, 13.0],
    [18, -53, 4.2, 10.0],
    [-23, -44, 3.8, 8.2],
    [23, -44, 3.8, 8.2],
    [-25, -32, 3.6, 7.0],
    [24, -30, 3.5, 6.8],
    [-25, -18, 3.5, 6.0],
    [24, -18, 3.5, 6.2],
    [-24, 2, 3.2, 5.2],
    [-22, 16, 3.0, 4.4],
    [22, 18, 2.8, 4.0]
  ];
  northCliffs.forEach(([x, z, r, h]) => addRockCluster(x, z, r, h, true, true));

  // 5. Grand Waterfall Sanctuary Temple (Behind Stop 6 at z = -53)
  const templeGroup = new THREE.Group();
  const templeBaseY = 2.2;
  templeGroup.position.set(0, templeBaseY, -53);

  // Main sandstone wings & central arch
  const wingGeo = new THREE.BoxGeometry(5.5, 6.4, 4.5);
  [-4.6, 4.6].forEach((wx) => {
    const wing = new THREE.Mesh(wingGeo, materials.sandstone);
    wing.position.set(wx, 3.2, 0);
    wing.castShadow = true;
    wing.receiveShadow = true;
    templeGroup.add(wing);

    const redBand = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.55, 4.7), materials.templeRed);
    redBand.position.set(wx, 5.8, 0);
    templeGroup.add(redBand);

    const blueAccent = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 4.65), materials.templeBlue);
    blueAccent.position.set(wx, 3.1, 0);
    templeGroup.add(blueAccent);

    const goldCornice = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.35, 4.9), materials.gold);
    goldCornice.position.set(wx, 6.4, 0);
    templeGroup.add(goldCornice);
  });

  // Upper Sanctuary bridge & golden dome rotunda
  const bridgeWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 3.6), materials.sandstone);
  bridgeWall.position.set(0, 5.4, -0.3);
  bridgeWall.castShadow = true;
  templeGroup.add(bridgeWall);

  const rotundaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.3, 1.8, 10),
    materials.sandstone
  );
  rotundaBase.position.set(0, 7.4, -0.2);
  rotundaBase.castShadow = true;
  templeGroup.add(rotundaBase);

  const rotundaDome = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2.35, 0.9, 10),
    materials.gold
  );
  rotundaDome.position.set(0, 8.65, -0.2);
  rotundaDome.castShadow = true;
  templeGroup.add(rotundaDome);

  // Front columns
  for (const cx of [-2.4, 2.4, -6.4, 6.4]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 8), materials.sandstoneTrim);
    col.position.set(cx, 2.3, 2.45);
    col.castShadow = true;
    templeGroup.add(col);
  }

  // Animated cascading waterfall sheets
  const fall1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 6.2, 0.65), materials.waterfall);
  fall1.position.set(0, 3.1, 0.8);
  templeGroup.add(fall1);
  waterfallSheets.push(fall1);

  const fall2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 0.8), materials.waterfall);
  fall2.position.set(0, 0.6, 2.2);
  fall2.rotation.x = -0.35;
  templeGroup.add(fall2);
  waterfallSheets.push(fall2);

  scene.add(templeGroup);
  colliders.push({ x: 0, z: -53, radius: 5.5 });
  colliders.push({ x: -5, z: -52.5, radius: 3.2 });
  colliders.push({ x: 5, z: -52.5, radius: 3.2 });

  // 6. Colorful Miniature Island Buildings (Sandstone Pavilions & Arches)
  function createSandstonePavilion(x: number, z: number, rotY: number) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 3.8), materials.sandstone);
    base.position.y = 1.4;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.45, 4.3), materials.sandstoneTrim);
    roof.position.y = 2.95;
    roof.castShadow = true;
    g.add(roof);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.3, 4.0), materials.gold);
    trim.position.y = 2.6;
    g.add(trim);

    const archDoor = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.25), materials.templeBlue);
    archDoor.position.set(0, 0.9, 1.9);
    g.add(archDoor);

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
    colliders.push({ x, z, radius: 2.7 });
  }

  createSandstonePavilion(-19.5, -16, 0.55);
  createSandstonePavilion(20.5, -7, -0.45);

  // Decorative Sandstone Archway along the path after the Starting Shore
  function createPathArch(x: number, z: number, rotY: number) {
    const g = new THREE.Group();
    const y = getTerrainHeight(x, z);
    [-1.8, 1.8].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.2, 0.55), materials.sandstone);
      pillar.position.set(px, 1.6, 0);
      pillar.castShadow = true;
      g.add(pillar);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.55, 0.75), materials.sandstoneTrim);
    lintel.position.set(0, 3.3, 0);
    lintel.castShadow = true;
    g.add(lintel);

    const crest = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.85), materials.gold);
    crest.position.set(0, 3.7, 0);
    g.add(crest);

    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
  }
  createPathArch(-3.5, 23, 0.55);

  // 7. Palm Trees & Lush Bushes
  function createPalmTree(x: number, z: number, scale = 1) {
    const group = new THREE.Group();
    const baseY = getTerrainHeight(x, z);
    if (baseY < 0.25) return;

    const tilt = ((x * 13 + z * 7) % 10) * 0.025;
    const trunkSegs = 4;
    let curY = 0;
    let curX = 0;

    for (let s = 0; s < trunkSegs; s++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22 - s * 0.025, 0.28 - s * 0.025, 1.05, 6),
        materials.palmTrunk
      );
      seg.position.set(curX, curY + 0.5, 0);
      seg.rotation.z = tilt * (s + 0.5);
      seg.castShadow = true;
      group.add(seg);
      curY += 0.95;
      curX -= Math.sin(tilt * (s + 0.5)) * 0.45;
    }

    const crown = new THREE.Group();
    crown.position.set(curX, curY, 0);
    const frondCount = 6;
    for (let f = 0; f < frondCount; f++) {
      const frondGroup = new THREE.Group();
      frondGroup.rotation.y = (f / frondCount) * Math.PI * 2;
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 2.4, 4),
        materials.palmLeaf
      );
      leaf.rotation.x = Math.PI * 0.36;
      leaf.position.set(0, 0.2, 1.1);
      leaf.scale.set(1.2, 1, 0.35);
      leaf.castShadow = true;
      frondGroup.add(leaf);
      crown.add(frondGroup);
    }
    group.add(crown);
    palmCrowns.push(crown);

    group.position.set(x, baseY, z);
    group.scale.setScalar(scale);
    scene.add(group);
    colliders.push({ x, z, radius: 0.55 * scale });
  }

  const palmLocations: Array<[number, number, number]> = [
    [-8, 28, 1.05],
    [8, 27, 1.1],
    [13, 21, 0.95],
    [-19, 20, 1.0],
    [-20, 4, 1.15],
    [15, 14, 1.0],
    [17, -1, 1.1],
    [19, -19, 1.05],
    [-13, -24, 1.15],
    [-15, -35, 1.0],
    [14, -34, 1.05],
    [-11, -45, 1.1],
    [11, -45, 1.1]
  ];
  palmLocations.forEach(([x, z, s]) => createPalmTree(x, z, s));

  // Tropical bushes & beach starfish
  const bushGeo = new THREE.DodecahedronGeometry(0.75, 0);
  const bushSpots: Array<[number, number]> = [
    [-5.5, 28],
    [6.2, 29],
    [-10, 22],
    [-17, 13],
    [9, -1],
    [16, -12],
    [8, -28],
    [-4, -31],
    [7, -41],
    [-7, -41]
  ];
  bushSpots.forEach(([bx, bz]) => {
    const by = getTerrainHeight(bx, bz);
    if (by < 0.3) return;
    const bush = new THREE.Mesh(bushGeo, materials.bush);
    bush.position.set(bx, by + 0.38, bz);
    bush.scale.set(1.2, 0.85, 1.1);
    bush.castShadow = true;
    bush.receiveShadow = true;
    scene.add(bush);
  });

  // Starfish on the Starting Shore
  const starMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
  const starGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.08, 5);
  [
    [3.8, 32.5],
    [-4.2, 31.8],
    [5.5, 29.2]
  ].forEach(([sx, sz]) => {
    const sy = getTerrainHeight(sx, sz);
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set(sx, sy + 0.04, sz);
    scene.add(star);
  });

  // Warm Path Lanterns guiding the way (helpful & magical)
  const lanternPostGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6);
  const lanternGlowGeo = new THREE.OctahedronGeometry(0.18, 0);
  const lanternFlameMat = new THREE.MeshBasicMaterial({ color: 0xffdf78 });
  const lanternSpots: Array<[number, number]> = [
    [-2.4, 25],
    [-10.5, 14.5],
    [-6.2, 1.5],
    [5.8, -5.2],
    [11.2, -12.5],
    [6.5, -24.5],
    [2.8, -33.5],
    [-2.8, -39.5],
    [2.8, -39.5]
  ];
  lanternSpots.forEach(([lx, lz]) => {
    const ly = getTerrainHeight(lx, lz);
    const post = new THREE.Mesh(lanternPostGeo, materials.wood);
    post.position.set(lx, ly + 0.67, lz);
    post.castShadow = true;
    scene.add(post);

    const flame = new THREE.Mesh(lanternGlowGeo, lanternFlameMat);
    flame.position.set(lx, ly + 1.48, lz);
    scene.add(flame);
    lanternFlames.push(flame);
  });

  // 8. Satellite Sandy Islets around the Island (just like the reference picture!)
  const islets: Array<[number, number, number]> = [
    [-38, 24, 6.2],
    [37, 25, 5.5],
    [-42, -16, 5.0],
    [40, -20, 5.8]
  ];
  islets.forEach(([ix, iz, ir]) => {
    const isletMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(ir * 0.78, ir, 1.35, 9),
      materials.sand
    );
    isletMesh.position.set(ix, 0.05, iz);
    isletMesh.receiveShadow = true;
    scene.add(isletMesh);

    const miniGrass = new THREE.Mesh(
      new THREE.CylinderGeometry(ir * 0.45, ir * 0.56, 0.45, 8),
      materials.grass
    );
    miniGrass.position.set(ix, 0.85, iz);
    scene.add(miniGrass);

    // One tiny palm on each islet
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 2.8, 6),
      materials.palmTrunk
    );
    trunk.position.set(ix, 2.2, iz);
    trunk.rotation.z = 0.12;
    scene.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(ix - 0.15, 3.6, iz);
    for (let f = 0; f < 5; f++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 4), materials.palmLeaf);
      const angle = (f / 5) * Math.PI * 2;
      leaf.position.set(Math.sin(angle) * 0.8, 0.1, Math.cos(angle) * 0.8);
      leaf.rotation.x = Math.PI * 0.36;
      leaf.rotation.y = angle;
      leaf.scale.set(1.1, 1, 0.35);
      crown.add(leaf);
    }
    scene.add(crown);
    palmCrowns.push(crown);
  });

  return {
    ocean,
    waterfallSheets,
    palmCrowns,
    lanternFlames,
    colliders
  };
}
