import * as THREE from 'three';
import {
  ActiveSpeechBubble,
  EngineCallbacks,
  GameMode,
  NearbyCheckpointInfo
} from '../types/game';
import { AtmosphereManager } from './atmosphere';
import { ThirdPersonCamera } from './cameraController';
import { PlayerCharacter } from './character';
import { CollectibleManager } from './collectibles';
import { CompanionManager } from './companions';
import { buildLandmarks, LandmarkInstance } from './landmarks';
import { createPaletteMaterials } from './materials';
import { buildIslandWorld, WorldAnimatedParts } from './worldBuilder';

export class GameEngine {
  private readonly container: HTMLElement;
  private readonly callbacks: EngineCallbacks;

  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly ambientLight: THREE.AmbientLight;
  private readonly sunLight: THREE.DirectionalLight;

  private readonly worldParts: WorldAnimatedParts;
  private readonly player: PlayerCharacter;
  private readonly cameraController: ThirdPersonCamera;
  private readonly landmarks: LandmarkInstance[];
  private readonly collectibles: CollectibleManager;
  private readonly companions: CompanionManager;
  private readonly atmosphere: AtmosphereManager;

  private readonly clock = new THREE.Clock();
  private rafId: number | null = null;
  private disposed = false;

  private mode: GameMode = 'opening';
  private paused = false;
  private hasMovedOnce = false;
  private isEndingCelebration = false;
  private endingCinematicTriggered = false;
  private collectedCount = 0;

  private moveInput = { x: 0, y: 0 };
  private jumpQueued = false;
  private lastNearbyId: string | null = null;
  private lastBubbleKey = '';

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x6ad4f5);
    this.scene.fog = new THREE.FogExp2(0x6ad4f5, 0.0085);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 320);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // Lighting: warm tropical sunlight + soft hemisphere/ambient fill
    this.ambientLight = new THREE.AmbientLight(0xfffaf0, 0.72);
    this.scene.add(this.ambientLight);

    const hemi = new THREE.HemisphereLight(0xa5f3fc, 0xfde68a, 0.42);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight(0xfff4d8, 1.45);
    this.sunLight.position.set(38, 56, 28);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1536, 1536);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 160;
    this.sunLight.shadow.camera.left = -52;
    this.sunLight.shadow.camera.right = 52;
    this.sunLight.shadow.camera.top = 56;
    this.sunLight.shadow.camera.bottom = -56;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    const materials = createPaletteMaterials();
    this.worldParts = buildIslandWorld(this.scene, materials);
    this.player = new PlayerCharacter(materials);
    this.scene.add(this.player.group);

    this.cameraController = new ThirdPersonCamera();
    this.cameraController.reset(this.camera);

    this.landmarks = buildLandmarks(this.scene, materials);
    this.collectibles = new CollectibleManager(this.scene);
    this.companions = new CompanionManager(this.scene);
    this.atmosphere = new AtmosphereManager(this.scene);

    window.addEventListener('resize', this.handleResize);
    this.clock.start();
    this.animate();
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public enterWorld(): void {
    this.mode = 'playing';
    this.paused = false;
    this.cameraController.beginEnterTransition(this.camera);
  }

  public setMoveInput(x: number, y: number): void {
    this.moveInput.x = x;
    this.moveInput.y = y;
  }

  public triggerJump(): void {
    if (this.mode === 'playing' && !this.paused && !this.isEndingCelebration) {
      this.jumpQueued = true;
    }
  }

  public triggerInteract(): void {
    if (this.mode !== 'playing' || this.paused) return;
    const nearby = this.findNearestLandmark();
    if (!nearby) return;

    if (nearby.data.id === 'monument') {
      this.startEndingSequence(nearby);
    } else {
      this.callbacks.onCheckpointInteract(nearby.data);
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public setShadowsEnabled(enabled: boolean): void {
    this.renderer.shadowMap.enabled = enabled;
    this.sunLight.castShadow = enabled;
  }

  public resetWorld(): void {
    this.mode = 'opening';
    this.paused = false;
    this.hasMovedOnce = false;
    this.isEndingCelebration = false;
    this.endingCinematicTriggered = false;
    this.collectedCount = 0;
    this.moveInput = { x: 0, y: 0 };
    this.jumpQueued = false;
    this.lastNearbyId = null;
    this.lastBubbleKey = '';

    this.player.reset();
    this.cameraController.reset(this.camera);
    this.collectibles.reset();
    this.companions.reset();
    this.atmosphere.clearFinaleCelebration();
    this.callbacks.onNearbyCheckpointChange(null);
    this.callbacks.onSpeechBubbleUpdate(null);
  }

  private startEndingSequence(monument: LandmarkInstance): void {
    if (this.endingCinematicTriggered) {
      this.callbacks.onEndingCinematicComplete();
      return;
    }
    this.endingCinematicTriggered = true;
    this.isEndingCelebration = true;
    this.mode = 'ended';
    this.callbacks.onNearbyCheckpointChange(null);

    const allCollected = this.collectedCount >= this.collectibles.getTotalCount();
    this.atmosphere.spawnFinaleCelebration(monument.position, allCollected);
    this.cameraController.startEndingCinematic(this.camera, monument.position);
  }

  private findNearestLandmark(): LandmarkInstance | null {
    const px = this.player.group.position.x;
    const pz = this.player.group.position.z;
    let best: LandmarkInstance | null = null;
    let bestDistSq = Infinity;

    for (const lm of this.landmarks) {
      const dx = px - lm.position.x;
      const dz = pz - lm.position.z;
      const d2 = dx * dx + dz * dz;
      const r = lm.data.interactRadius;
      if (d2 <= r * r && d2 < bestDistSq) {
        bestDistSq = d2;
        best = lm;
      }
    }
    return best;
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    // Gentle ocean & world ambient animations even on opening / pause screens
    this.worldParts.ocean.position.y = Math.sin(elapsed * 1.1) * 0.05;
    this.worldParts.waterfallSheets.forEach((sheet, idx) => {
      sheet.scale.x = 0.96 + Math.sin(elapsed * 6 + idx) * 0.04;
    });
    this.worldParts.palmCrowns.forEach((crown, idx) => {
      crown.rotation.z = Math.sin(elapsed * 1.3 + idx * 0.9) * 0.055;
      crown.rotation.x = Math.cos(elapsed * 1.1 + idx * 0.7) * 0.035;
    });
    this.worldParts.lanternFlames.forEach((flame, idx) => {
      const s = 0.9 + Math.sin(elapsed * 5.5 + idx) * 0.14;
      flame.scale.setScalar(s);
      flame.rotation.y += delta * 1.8;
    });

    // Subtle landmark beacon animations (never spin solid bridges or trees)
    this.landmarks.forEach((lm, idx) => {
      const ringMat = lm.ring.material as THREE.MeshBasicMaterial;
      const isNear = this.lastNearbyId === lm.data.id;
      ringMat.opacity = isNear
        ? 0.75 + Math.sin(elapsed * 5) * 0.2
        : 0.32 + Math.sin(elapsed * 2 + idx) * 0.1;
      const ringScale = isNear ? 1.12 + Math.sin(elapsed * 5) * 0.06 : 1.0;
      lm.ring.scale.setScalar(ringScale);

      lm.animatedParts.forEach((part, pIdx) => {
        const baseY = typeof part.userData.baseY === 'number' ? part.userData.baseY : part.position.y;
        part.position.y = baseY + Math.sin(elapsed * 2.2 + pIdx + idx) * 0.12;
        if (lm.data.id === 'shore' || lm.data.id === 'storm' || lm.data.id === 'monument') {
          if (pIdx === 0) {
            part.rotation.y += delta * 0.9;
          }
        }
      });
    });

    if (this.mode === 'opening') {
      this.cameraController.updateOpening(delta, this.camera);
      this.atmosphere.update(
        delta,
        elapsed,
        this.player.group.position,
        this.scene,
        this.sunLight,
        this.ambientLight,
        false
      );
      this.renderer.render(this.scene, this.camera);
      return;
    }

    if (!this.paused) {
      if (this.mode === 'playing') {
        const moved = this.player.update(
          delta,
          this.moveInput.x,
          this.moveInput.y,
          this.jumpQueued,
          this.cameraController.currentYaw,
          this.worldParts.colliders
        );
        this.jumpQueued = false;

        if (moved && !this.hasMovedOnce) {
          this.hasMovedOnce = true;
          this.callbacks.onFirstMove();
        }

        // Checkpoints proximity
        const nearby = this.findNearestLandmark();
        const nextNearbyId = nearby ? nearby.data.id : null;
        if (nextNearbyId !== this.lastNearbyId) {
          this.lastNearbyId = nextNearbyId;
          const info: NearbyCheckpointInfo | null = nearby
            ? {
                id: nearby.data.id,
                title: nearby.data.title,
                stopNumber: nearby.data.stopNumber
              }
            : null;
          this.callbacks.onNearbyCheckpointChange(info);
        }

        // Collectibles
        this.collectedCount = this.collectibles.update(
          delta,
          elapsed,
          this.player.group.position,
          (count, total, item) => {
            this.callbacks.onCollectiblePicked(count, total, item);
          }
        );
      }

      // Companions & speech bubble projection
      const bubble: ActiveSpeechBubble | null = this.companions.update(
        delta,
        elapsed,
        this.player.group.position,
        this.camera,
        this.container.clientWidth,
        this.container.clientHeight
      );
      const bubbleKey = bubble
        ? `${bubble.id}:${bubble.text}:${Math.round(bubble.screenX)}:${Math.round(bubble.screenY)}`
        : '';
      if (bubbleKey !== this.lastBubbleKey) {
        this.lastBubbleKey = bubbleKey;
        this.callbacks.onSpeechBubbleUpdate(bubble);
      }

      this.cameraController.updateGameplay(
        delta,
        this.camera,
        this.player.group.position,
        () => {
          this.callbacks.onEndingCinematicComplete();
        }
      );

      this.atmosphere.update(
        delta,
        elapsed,
        this.player.group.position,
        this.scene,
        this.sunLight,
        this.ambientLight,
        this.isEndingCelebration
      );
    } else if (this.mode === 'ended') {
      // Keep celebratory particles twinkling behind the translucent Ending Modal
      this.atmosphere.update(
        delta,
        elapsed,
        this.player.group.position,
        this.scene,
        this.sunLight,
        this.ambientLight,
        true
      );
    }

    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('resize', this.handleResize);

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else if (obj.material) {
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
