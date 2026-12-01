import * as THREE from 'three';
import { ANNIVERSARY_DATA } from '../data/anniversary';
import { CollectibleData } from '../types/game';
import { getTerrainHeight } from './terrain';

export interface CollectibleItem {
  data: CollectibleData;
  group: THREE.Group;
  baseY: number;
  collected: boolean;
  pickupTimer: number;
}

export class CollectibleManager {
  private readonly items: CollectibleItem[] = [];
  private readonly scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const gemGeo = new THREE.OctahedronGeometry(0.36, 0);
    const haloGeo = new THREE.TorusGeometry(0.52, 0.04, 8, 24);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xff9f1c,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.6
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      transparent: true,
      opacity: 0.75
    });

    ANNIVERSARY_DATA.collectibles.forEach((itemData) => {
      const [x, z] = itemData.position;
      const baseY = getTerrainHeight(x, z) + 1.05;

      const group = new THREE.Group();
      group.position.set(x, baseY, z);

      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.castShadow = true;
      group.add(gem);

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI * 0.35;
      group.add(halo);

      this.scene.add(group);

      this.items.push({
        data: itemData,
        group,
        baseY,
        collected: false,
        pickupTimer: 0
      });
    });
  }

  public update(
    delta: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    onCollected: (collectedCount: number, total: number, item: CollectibleData) => void
  ): number {
    let collectedCount = 0;

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];
      if (item.collected) {
        collectedCount++;
        if (item.group.visible) {
          item.pickupTimer += delta * 2.8;
          const s = 1 + item.pickupTimer * 1.6;
          item.group.scale.setScalar(s);
          item.group.position.y = item.baseY + item.pickupTimer * 1.4;
          item.group.rotation.y += delta * 9;
          if (item.pickupTimer >= 0.65) {
            item.group.visible = false;
          }
        }
        continue;
      }

      item.group.position.y = item.baseY + Math.sin(elapsed * 2.5 + i * 0.8) * 0.22;
      item.group.rotation.y += delta * 1.8;

      const dx = playerPos.x - item.group.position.x;
      const dz = playerPos.z - item.group.position.z;
      if (dx * dx + dz * dz < 1.85 * 1.85) {
        item.collected = true;
        item.pickupTimer = 0;
        collectedCount++;
        onCollected(collectedCount, this.items.length, item.data);
      }
    }

    return collectedCount;
  }

  public reset(): void {
    this.items.forEach((item) => {
      item.collected = false;
      item.pickupTimer = 0;
      item.group.visible = true;
      item.group.scale.setScalar(1);
      item.group.position.y = item.baseY;
    });
  }

  public getTotalCount(): number {
    return this.items.length;
  }
}
