import * as THREE from 'three';
import { ANNIVERSARY_DATA } from '../data/anniversary';
import { ActiveSpeechBubble, CompanionData } from '../types/game';
import { getTerrainHeight } from './terrain';

interface CompanionEntity {
  data: CompanionData;
  group: THREE.Group;
  tail: THREE.Mesh;
  head: THREE.Group;
  baseY: number;
  lineIndex: number;
  inRange: boolean;
  bubbleTimer: number;
}

export class CompanionManager {
  private readonly companions: CompanionEntity[] = [];
  private readonly tmpVec = new THREE.Vector3();

  constructor(scene: THREE.Scene) {
    const catCoat = new THREE.MeshLambertMaterial({ color: 0xffd19c });
    const catAccent = new THREE.MeshLambertMaterial({ color: 0xf4a261 });
    const puppyCoat = new THREE.MeshLambertMaterial({ color: 0xc68642 });
    const puppyEar = new THREE.MeshLambertMaterial({ color: 0x7c4a22 });
    const collarMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f2937 });
    const noseMat = new THREE.MeshBasicMaterial({ color: 0xfb7185 });

    ANNIVERSARY_DATA.companions.forEach((comp) => {
      const [x, z] = comp.position;
      const baseY = getTerrainHeight(x, z);
      const group = new THREE.Group();
      group.position.set(x, baseY, z);
      group.rotation.y = comp.facingYaw;

      const isCat = comp.species === 'cat';
      const coat = isCat ? catCoat : puppyCoat;

      // Body
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.66), coat);
      body.position.set(0, 0.34, 0);
      body.castShadow = true;
      group.add(body);

      // Cute ribbon/collar
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.14), collarMat);
      collar.position.set(0, 0.44, 0.25);
      group.add(collar);

      // Head group
      const head = new THREE.Group();
      head.position.set(0, 0.58, 0.34);
      group.add(head);

      const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.4), coat);
      headBox.castShadow = true;
      head.add(headBox);

      // Eyes & nose
      const eyeGeo = new THREE.BoxGeometry(0.06, 0.08, 0.04);
      [-0.1, 0.1].forEach((ex) => {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.set(ex, 0.04, 0.2);
        head.add(eye);
      });

      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.05), noseMat);
      nose.position.set(0, -0.05, 0.21);
      head.add(nose);

      // Ears
      if (isCat) {
        [-0.13, 0.13].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), catAccent);
          ear.position.set(ex, 0.26, 0.02);
          ear.rotation.y = Math.PI / 4;
          ear.castShadow = true;
          head.add(ear);
        });
      } else {
        [-0.22, 0.22].forEach((ex) => {
          const ear = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.14), puppyEar);
          ear.position.set(ex, -0.02, 0);
          ear.rotation.z = ex < 0 ? 0.25 : -0.25;
          ear.castShadow = true;
          head.add(ear);
        });
      }

      // Tail
      const tail = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.09, isCat ? 0.48 : 0.26),
        isCat ? catAccent : puppyEar
      );
      tail.position.set(0, 0.42, isCat ? -0.44 : -0.38);
      tail.rotation.x = 0.45;
      tail.castShadow = true;
      group.add(tail);

      // 4 Paws
      const legGeo = new THREE.BoxGeometry(0.11, 0.22, 0.11);
      [
        [-0.13, 0.11, 0.2],
        [0.13, 0.11, 0.2],
        [-0.13, 0.11, -0.2],
        [0.13, 0.11, -0.2]
      ].forEach(([lx, ly, lz]) => {
        const leg = new THREE.Mesh(legGeo, coat);
        leg.position.set(lx, ly, lz);
        leg.castShadow = true;
        group.add(leg);
      });

      scene.add(group);
      this.companions.push({
        data: comp,
        group,
        tail,
        head,
        baseY,
        lineIndex: 0,
        inRange: false,
        bubbleTimer: 0
      });
    });
  }

  public update(
    delta: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    camera: THREE.Camera,
    viewportWidth: number,
    viewportHeight: number
  ): ActiveSpeechBubble | null {
    let activeBubble: ActiveSpeechBubble | null = null;

    for (let i = 0; i < this.companions.length; i++) {
      const comp = this.companions[i];
      comp.group.position.y = comp.baseY + Math.abs(Math.sin(elapsed * 3.2 + i)) * 0.06;
      comp.tail.rotation.y = Math.sin(elapsed * 7.5 + i) * 0.45;

      const dist = Math.hypot(
        playerPos.x - comp.group.position.x,
        playerPos.z - comp.group.position.z
      );

      if (dist < 6.0) {
        // Gently turn toward player
        const angleToPlayer = Math.atan2(
          playerPos.x - comp.group.position.x,
          playerPos.z - comp.group.position.z
        );
        const diff = Math.atan2(
          Math.sin(angleToPlayer - comp.group.rotation.y),
          Math.cos(angleToPlayer - comp.group.rotation.y)
        );
        comp.group.rotation.y += diff * Math.min(1, delta * 4);
        comp.head.rotation.z = Math.sin(elapsed * 3) * 0.08;

        if (!comp.inRange) {
          comp.inRange = true;
          comp.bubbleTimer = 4.5;
          comp.lineIndex = (comp.lineIndex + 1) % comp.data.lines.length;
        }
      } else {
        comp.inRange = false;
        comp.head.rotation.z *= 0.9;
      }

      if (comp.bubbleTimer > 0) {
        comp.bubbleTimer -= delta;
        if (dist < 7.5) {
          this.tmpVec.copy(comp.group.position);
          this.tmpVec.y += 1.35;
          this.tmpVec.project(camera);

          if (this.tmpVec.z < 1) {
            const screenX = (this.tmpVec.x * 0.5 + 0.5) * viewportWidth;
            const screenY = (-this.tmpVec.y * 0.5 + 0.5) * viewportHeight;
            activeBubble = {
              id: comp.data.id,
              speaker: comp.data.name,
              species: comp.data.species,
              text: comp.data.lines[comp.lineIndex],
              screenX,
              screenY,
              visible: true
            };
          }
        }
      }
    }

    return activeBubble;
  }

  public reset(): void {
    this.companions.forEach((comp) => {
      comp.inRange = false;
      comp.bubbleTimer = 0;
      comp.lineIndex = 0;
      comp.group.rotation.y = comp.data.facingYaw;
    });
  }
}
