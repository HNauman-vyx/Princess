import * as THREE from 'three';
import { getTerrainHeight } from './terrain';

interface Butterfly {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  baseY: number;
  radius: number;
  speed: number;
  phase: number;
}

export class AtmosphereManager {
  private readonly skySunny = new THREE.Color(0x6ad4f5);
  private readonly skyStorm = new THREE.Color(0x88a4be);
  private readonly skyGarden = new THREE.Color(0x7be2ff);
  private readonly skyFinale = new THREE.Color(0xffd7ba);

  private readonly sunSunny = new THREE.Color(0xfff4d8);
  private readonly sunStorm = new THREE.Color(0xd5e3f2);
  private readonly sunGarden = new THREE.Color(0xffe9b5);
  private readonly sunFinale = new THREE.Color(0xffd89b);

  private readonly tmpSky = new THREE.Color();
  private readonly tmpSun = new THREE.Color();

  private readonly butterflies: Butterfly[] = [];
  private readonly stormDrops: THREE.Points;
  private readonly gardenSparkles: THREE.Points;
  private finaleParticles: THREE.Points | null = null;
  private readonly scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // 1. Gentle November Storm mist/wind particles around (-14, 10)
    const dropCount = 90;
    const dropPositions = new Float32Array(dropCount * 3);
    for (let i = 0; i < dropCount; i++) {
      dropPositions[i * 3] = -14 + (Math.random() - 0.5) * 14;
      dropPositions[i * 3 + 1] = 1.5 + Math.random() * 5.5;
      dropPositions[i * 3 + 2] = 10 + (Math.random() - 0.5) * 14;
    }
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
    const dropMat = new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 0.14,
      transparent: true,
      opacity: 0.55
    });
    this.stormDrops = new THREE.Points(dropGeo, dropMat);
    scene.add(this.stormDrops);

    // 2. Garden of Better Days rising golden sparkles around (2, -29)
    const sparkleCount = 90;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    for (let i = 0; i < sparkleCount; i++) {
      sparklePositions[i * 3] = 2 + (Math.random() - 0.5) * 16;
      sparklePositions[i * 3 + 1] = 1.5 + Math.random() * 5.0;
      sparklePositions[i * 3 + 2] = -29 + (Math.random() - 0.5) * 16;
    }
    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3));
    const sparkleMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.2,
      transparent: true,
      opacity: 0.78
    });
    this.gardenSparkles = new THREE.Points(sparkleGeo, sparkleMat);
    scene.add(this.gardenSparkles);

    // 3. Fluttering Low-Poly Butterflies in the Garden of Better Days
    const wingGeo = new THREE.PlaneGeometry(0.24, 0.18);
    const butterflyColors = [0xf472b6, 0xfacc15, 0x38bdf8, 0xfb7185, 0xc084fc];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: butterflyColors[i % butterflyColors.length],
        side: THREE.DoubleSide
      });
      const bGroup = new THREE.Group();
      const leftWing = new THREE.Mesh(wingGeo, mat);
      leftWing.position.x = -0.12;
      const rightWing = new THREE.Mesh(wingGeo, mat);
      rightWing.position.x = 0.12;
      bGroup.add(leftWing);
      bGroup.add(rightWing);

      const cx = 2 + Math.cos(i * 1.1) * 4.2;
      const cz = -29 + Math.sin(i * 1.3) * 4.2;
      const by = getTerrainHeight(cx, cz) + 1.4 + (i % 3) * 0.45;
      bGroup.position.set(cx, by, cz);
      scene.add(bGroup);

      this.butterflies.push({
        group: bGroup,
        leftWing,
        rightWing,
        centerX: cx,
        centerZ: cz,
        baseY: by,
        radius: 1.4 + (i % 3) * 0.5,
        speed: 1.1 + (i % 4) * 0.25,
        phase: i * 1.4
      });
    }
  }

  public update(
    delta: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    scene: THREE.Scene,
    sunLight: THREE.DirectionalLight,
    ambientLight: THREE.AmbientLight,
    isEndingCelebration: boolean
  ): void {
    // Compute smooth zone weights
    const stormDist = Math.hypot(playerPos.x - -14, playerPos.z - 10);
    const stormWeight = THREE.MathUtils.clamp(1 - (stormDist - 4) / 11, 0, 1);

    const gardenDist = Math.hypot(playerPos.x - 2, playerPos.z - -29);
    const gardenWeight = THREE.MathUtils.clamp(1 - (gardenDist - 5) / 13, 0, 1);

    const finaleDist = Math.hypot(playerPos.x - 0, playerPos.z - -44);
    const finaleWeight = isEndingCelebration
      ? 1
      : THREE.MathUtils.clamp(1 - (finaleDist - 5) / 10, 0, 0.75);

    this.tmpSky.copy(this.skySunny);
    this.tmpSky.lerp(this.skyStorm, stormWeight * 0.75);
    this.tmpSky.lerp(this.skyGarden, gardenWeight * 0.65);
    this.tmpSky.lerp(this.skyFinale, finaleWeight * 0.45);

    this.tmpSun.copy(this.sunSunny);
    this.tmpSun.lerp(this.sunStorm, stormWeight * 0.75);
    this.tmpSun.lerp(this.sunGarden, gardenWeight * 0.65);
    this.tmpSun.lerp(this.sunFinale, finaleWeight * 0.55);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(this.tmpSky, Math.min(1, delta * 3));
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(this.tmpSky, Math.min(1, delta * 3));
      const targetDensity = 0.0085 + stormWeight * 0.006 - gardenWeight * 0.0015;
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, targetDensity, delta * 3);
    }

    sunLight.color.lerp(this.tmpSun, Math.min(1, delta * 3));
    const targetSunInt = 1.45 - stormWeight * 0.45 + gardenWeight * 0.25 + finaleWeight * 0.2;
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, targetSunInt, delta * 3);
    const targetAmbInt = 0.72 - stormWeight * 0.14 + gardenWeight * 0.12;
    ambientLight.intensity = THREE.MathUtils.lerp(ambientLight.intensity, targetAmbInt, delta * 3);

    // Animate November Storm mist/wind drops
    const dropPos = this.stormDrops.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < dropPos.count; i++) {
      let y = dropPos.getY(i) - delta * 2.8;
      let x = dropPos.getX(i) + delta * 0.5;
      if (y < 1.0) y = 6.5;
      if (x > -7) x = -21;
      dropPos.setY(i, y);
      dropPos.setX(i, x);
    }
    dropPos.needsUpdate = true;

    // Animate Garden sparkles
    const spPos = this.gardenSparkles.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < spPos.count; i++) {
      let y = spPos.getY(i) + delta * 0.7;
      if (y > 6.8) y = 1.5;
      spPos.setY(i, y);
    }
    spPos.needsUpdate = true;

    // Animate butterflies
    for (const b of this.butterflies) {
      const a = elapsed * b.speed + b.phase;
      b.group.position.x = b.centerX + Math.cos(a) * b.radius;
      b.group.position.z = b.centerZ + Math.sin(a * 1.2) * b.radius;
      b.group.position.y = b.baseY + Math.sin(a * 2.4) * 0.35;
      b.group.rotation.y = -a;
      const flap = Math.sin(elapsed * 14 + b.phase) * 0.85;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // Animate finale particles if spawned
    if (this.finaleParticles) {
      this.finaleParticles.rotation.y += delta * 0.35;
      const fPos = this.finaleParticles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fPos.count; i++) {
        let fy = fPos.getY(i) + delta * 0.9;
        if (fy > 7.5) fy = 0.5;
        fPos.setY(i, fy);
      }
      fPos.needsUpdate = true;
    }
  }

  public spawnFinaleCelebration(monumentPos: THREE.Vector3, allCollected: boolean): void {
    this.clearFinaleCelebration();

    const count = allCollected ? 220 : 120;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 1.5 + Math.random() * (allCollected ? 6.5 : 4.5);
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = 0.5 + Math.random() * 6.5;
      positions[i * 3 + 2] = Math.sin(angle) * r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: allCollected ? 0xfde047 : 0xf9a8d4,
      size: allCollected ? 0.28 : 0.22,
      transparent: true,
      opacity: 0.9
    });
    this.finaleParticles = new THREE.Points(geo, mat);
    this.finaleParticles.position.copy(monumentPos);
    this.scene.add(this.finaleParticles);
  }

  public clearFinaleCelebration(): void {
    if (this.finaleParticles) {
      this.scene.remove(this.finaleParticles);
      this.finaleParticles.geometry.dispose();
      (this.finaleParticles.material as THREE.Material).dispose();
      this.finaleParticles = null;
    }
  }
}
