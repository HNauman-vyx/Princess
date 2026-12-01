import * as THREE from 'three';
import { ANNIVERSARY_DATA } from '../data/anniversary';
import { CheckpointData } from '../types/game';
import { PaletteMaterials } from './materials';
import { getBridgeSurfaceHeight, getTerrainHeight } from './terrain';

export interface LandmarkInstance {
  data: CheckpointData;
  position: THREE.Vector3;
  group: THREE.Group;
  ring: THREE.Mesh;
  animatedParts: THREE.Object3D[];
}

function createHeartGeometry(scale = 1, depth = 0.4): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.35 * scale);
  shape.bezierCurveTo(0.05 * scale, 0.85 * scale, 0.9 * scale, 0.9 * scale, 0.9 * scale, 0.25 * scale);
  shape.bezierCurveTo(0.9 * scale, -0.25 * scale, 0.35 * scale, -0.6 * scale, 0, -0.95 * scale);
  shape.bezierCurveTo(-0.35 * scale, -0.6 * scale, -0.9 * scale, -0.25 * scale, -0.9 * scale, 0.25 * scale);
  shape.bezierCurveTo(-0.9 * scale, 0.9 * scale, -0.05 * scale, 0.85 * scale, 0, 0.35 * scale);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.08 * scale,
    bevelThickness: 0.08 * scale
  });
  geo.center();
  return geo;
}

function createSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fdf3dc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#d4a359';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

    ctx.fillStyle = '#4a2e1b';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, canvas.width / 2, 110);

    ctx.fillStyle = '#9a5d2e';
    ctx.font = '600 24px sans-serif';
    ctx.fillText(subtitle, canvas.width / 2, 165);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMemoryCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#fbcfe8');
    grad.addColorStop(0.55, '#fde68a');
    grad.addColorStop(1, '#67e8f9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px serif';
    ctx.textAlign = 'center';
    ctx.fillText('❤', 128, 126);

    ctx.fillStyle = '#701a75';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('Our Memories', 128, 174);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildLandmarks(
  scene: THREE.Scene,
  materials: PaletteMaterials
): LandmarkInstance[] {
  const instances: LandmarkInstance[] = [];
  const heartGeo = createHeartGeometry(1.15, 0.42);
  const smallHeartGeo = createHeartGeometry(0.45, 0.2);

  for (const cp of ANNIVERSARY_DATA.checkpoints) {
    const [x, z] = cp.position;
    const baseY = cp.id === 'bridge' ? getBridgeSurfaceHeight(0) : getTerrainHeight(x, z);
    const group = new THREE.Group();
    group.position.set(x, cp.id === 'bridge' ? 0 : baseY, z);

    const animatedParts: THREE.Object3D[] = [];

    // Subtle glowing ground ring around interaction spot
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.45, 1.8, 32),
      new THREE.MeshBasicMaterial({
        color: cp.moodColor,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, cp.id === 'bridge' ? baseY + 0.08 : 0.08, 0);
    group.add(ring);

    switch (cp.id) {
      case 'shore': {
        // Wooden beach signpost with readable canvas title
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.3, 8), materials.wood);
        post.position.set(1.6, 1.15, -0.5);
        post.castShadow = true;
        group.add(post);

        const signTex = createSignTexture(
          ANNIVERSARY_DATA.shoreSign.title,
          ANNIVERSARY_DATA.shoreSign.subtitle
        );
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 1.35, 0.16),
          [
            materials.woodLight,
            materials.woodLight,
            materials.woodLight,
            materials.woodLight,
            new THREE.MeshLambertMaterial({ map: signTex }),
            materials.woodLight
          ]
        );
        board.position.set(1.6, 2.15, -0.5);
        board.rotation.y = -0.25;
        board.castShadow = true;
        group.add(board);

        // Glowing shore heart-stone beacon
        const stoneBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.85, 0.55, 7), materials.sandstone);
        stoneBase.position.set(0, 0.28, 0);
        stoneBase.castShadow = true;
        group.add(stoneBase);

        const shoreHeart = new THREE.Mesh(smallHeartGeo, materials.glowHeart);
        shoreHeart.position.set(0, 1.15, 0);
        shoreHeart.userData.baseY = 1.15;
        shoreHeart.castShadow = true;
        group.add(shoreHeart);
        animatedParts.push(shoreHeart);
        break;
      }

      case 'storm': {
        // Reflective stone plinth with glowing crystal + hovering clouds
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.95, 0.9, 8), materials.rockDark);
        plinth.position.y = 0.45;
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        group.add(plinth);

        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.55, 0),
          new THREE.MeshStandardMaterial({
            color: 0x93c5fd,
            emissive: 0x3b82f6,
            emissiveIntensity: 0.75,
            roughness: 0.2,
            metalness: 0.35
          })
        );
        crystal.position.y = 1.65;
        crystal.userData.baseY = 1.65;
        crystal.castShadow = true;
        group.add(crystal);
        animatedParts.push(crystal);

        // Soft low-poly clouds floating overhead
        const cloudOffsets: Array<[number, number, number, number]> = [
          [-1.2, 4.4, -0.6, 0.95],
          [-0.2, 4.7, 0.2, 1.2],
          [1.0, 4.3, -0.3, 0.9],
          [0.3, 4.2, -1.2, 0.8]
        ];
        cloudOffsets.forEach(([cx, cy, cz, cs]) => {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(cs, 1), materials.stormCloud);
          puff.position.set(cx, cy, cz);
          puff.userData.baseY = cy;
          puff.scale.set(1.25, 0.72, 1.0);
          puff.castShadow = true;
          group.add(puff);
          animatedParts.push(puff);
        });
        break;
      }

      case 'bridge': {
        // Full arched bridge spanning X in [-4.5, 4.5], Z in [-3.5, -0.5]
        const plankCount = 16;
        for (let i = 0; i < plankCount; i++) {
          const px = -4.35 + (i / (plankCount - 1)) * 8.7;
          const py = getBridgeSurfaceHeight(px);
          const nextPx = px + 0.3;
          const slope = Math.atan2(getBridgeSurfaceHeight(nextPx) - py, 0.3);

          const plank = new THREE.Mesh(
            new THREE.BoxGeometry(0.56, 0.16, 3.05),
            i % 2 === 0 ? materials.woodLight : materials.wood
          );
          plank.position.set(px, py - 0.08, 0);
          plank.rotation.z = slope;
          plank.castShadow = true;
          plank.receiveShadow = true;
          group.add(plank);
        }

        // Side curved railings & glowing lantern posts
        const postXs = [-4.2, -2.1, 0, 2.1, 4.2];
        const railBulbMat = new THREE.MeshBasicMaterial({ color: 0xffdf7a });
        const flowerMat = new THREE.MeshLambertMaterial({ color: 0xf472b6 });

        [-1.42, 1.42].forEach((rz) => {
          postXs.forEach((px, idx) => {
            const py = getBridgeSurfaceHeight(px);
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 0.18), materials.wood);
            post.position.set(px, py + 0.48, rz);
            post.castShadow = true;
            group.add(post);

            if (idx % 2 === 0) {
              const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), railBulbMat);
              bulb.position.set(px, py + 1.1, rz);
              bulb.userData.baseY = py + 1.1;
              group.add(bulb);
              animatedParts.push(bulb);
            } else {
              const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), flowerMat);
              bloom.position.set(px, py + 0.98, rz);
              group.add(bloom);
            }
          });
        });
        break;
      }

      case 'memories': {
        // Ornate golden standing photo frame + floating mini memory frames
        const pillarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.22), materials.gold);
        pillarLeft.position.set(-1.3, 1.35, 0);
        pillarLeft.castShadow = true;
        group.add(pillarLeft);

        const pillarRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 0.22), materials.gold);
        pillarRight.position.set(1.3, 1.35, 0);
        pillarRight.castShadow = true;
        group.add(pillarRight);

        const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.24, 0.26), materials.gold);
        topBar.position.set(0, 2.7, 0);
        topBar.castShadow = true;
        group.add(topBar);

        const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.24, 0.26), materials.gold);
        bottomBar.position.set(0, 0.55, 0);
        bottomBar.castShadow = true;
        group.add(bottomBar);

        const photoTex = createMemoryCanvasTexture();
        const canvasPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(2.35, 1.92),
          new THREE.MeshBasicMaterial({ map: photoTex, side: THREE.DoubleSide })
        );
        canvasPlane.position.set(0, 1.62, 0);
        group.add(canvasPlane);

        // Two smaller floating frames flanking the main frame
        [-2.05, 2.05].forEach((fx, idx) => {
          const mini = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.9, 0.1), materials.gold);
          mini.position.set(fx, 1.6 + idx * 0.2, 0.35);
          mini.rotation.y = fx < 0 ? 0.35 : -0.35;
          mini.userData.baseY = 1.6 + idx * 0.2;
          mini.castShadow = true;
          group.add(mini);
          animatedParts.push(mini);
        });
        break;
      }

      case 'garden': {
        // Lush glowing Blossom Tree + surrounding flowers
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 3.2, 8), materials.wood);
        trunk.position.y = 1.6;
        trunk.castShadow = true;
        group.add(trunk);

        const canopyMat = new THREE.MeshStandardMaterial({
          color: 0x4ade80,
          emissive: 0x16a34a,
          emissiveIntensity: 0.18,
          roughness: 0.7
        });
        const blossomMat = new THREE.MeshStandardMaterial({
          color: 0xf9a8d4,
          emissive: 0xf472b6,
          emissiveIntensity: 0.35,
          roughness: 0.5
        });

        const puffs: Array<[number, number, number, number, boolean]> = [
          [0, 4.1, 0, 1.75, false],
          [-1.1, 3.5, 0.6, 1.15, true],
          [1.15, 3.6, -0.5, 1.2, false],
          [0.2, 3.4, 1.1, 1.1, true],
          [-0.4, 4.7, -0.6, 1.1, true]
        ];
        puffs.forEach(([px, py, pz, pr, isBlossom]) => {
          const dome = new THREE.Mesh(
            new THREE.DodecahedronGeometry(pr, 1),
            isBlossom ? blossomMat : canopyMat
          );
          dome.position.set(px, py, pz);
          dome.castShadow = true;
          group.add(dome);
        });

        // Glowing heart lantern hanging from branch
        const lantern = new THREE.Mesh(smallHeartGeo, materials.glowHeart);
        lantern.position.set(1.25, 2.35, 0.9);
        lantern.userData.baseY = 2.35;
        group.add(lantern);
        animatedParts.push(lantern);

        // Flower garden circle
        const flowerPalette = [0xf472b6, 0xfacc15, 0xfb7185, 0xc084fc];
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const dist = 2.0 + (i % 2) * 0.55;
          const petal = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.22, 0),
            new THREE.MeshStandardMaterial({
              color: flowerPalette[i % flowerPalette.length],
              emissive: flowerPalette[i % flowerPalette.length],
              emissiveIntensity: 0.25
            })
          );
          petal.position.set(Math.cos(angle) * dist, 0.22, Math.sin(angle) * dist);
          group.add(petal);
        }
        break;
      }

      case 'monument': {
        // Grand Anniversary Sandstone Dais + Sculpted Glowing Heart Monument
        const step1 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.45, 16), materials.sandstone);
        step1.position.y = 0.22;
        step1.receiveShadow = true;
        step1.castShadow = true;
        group.add(step1);

        const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.45, 16), materials.sandstoneTrim);
        step2.position.y = 0.65;
        step2.receiveShadow = true;
        step2.castShadow = true;
        group.add(step2);

        const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 1.35, 12), materials.gold);
        pedestal.position.y = 1.5;
        pedestal.castShadow = true;
        group.add(pedestal);

        const bigHeart = new THREE.Mesh(heartGeo, materials.glowHeart);
        bigHeart.position.y = 3.25;
        bigHeart.userData.baseY = 3.25;
        bigHeart.castShadow = true;
        group.add(bigHeart);
        animatedParts.push(bigHeart);

        // Decorative flowers & golden pillars around the dais
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const flower = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.28, 0),
            new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xfb7185 : 0xfde047 })
          );
          flower.position.set(Math.cos(angle) * 2.9, 0.55, Math.sin(angle) * 2.9);
          group.add(flower);
        }
        break;
      }
    }

    scene.add(group);

    instances.push({
      data: cp,
      position: new THREE.Vector3(x, baseY, z),
      group,
      ring,
      animatedParts
    });
  }

  return instances;
}
