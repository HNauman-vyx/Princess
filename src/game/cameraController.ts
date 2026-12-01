import * as THREE from 'three';

export class ThirdPersonCamera {
  private readonly currentPosition = new THREE.Vector3(0, 26, 52);
  private readonly currentLookAt = new THREE.Vector3(0, 2, -14);

  private openingAngle = 0;
  private isTransitioningIn = false;
  private transitionElapsed = 0;
  private readonly transitionDuration = 1.6;
  private readonly transitionStartPos = new THREE.Vector3();
  private readonly transitionStartLook = new THREE.Vector3();

  private cinematicActive = false;
  private cinematicElapsed = 0;
  private readonly cinematicDuration = 2.4;
  private readonly cinematicStartPos = new THREE.Vector3();
  private readonly cinematicStartLook = new THREE.Vector3();
  private readonly cinematicTargetPos = new THREE.Vector3();
  private readonly cinematicTargetLook = new THREE.Vector3();

  // Gentle third-person yaw facing North (-Z) with subtle lateral tracking
  public currentYaw = 0;

  public updateOpening(delta: number, camera: THREE.PerspectiveCamera): void {
    this.openingAngle += delta * 0.14;
    const radius = 56;
    const x = Math.sin(this.openingAngle) * 26;
    const z = 12 + Math.cos(this.openingAngle) * 14 + radius * 0.35;
    const idealPos = new THREE.Vector3(x, 27, z);
    const idealLook = new THREE.Vector3(0, 3.2, -16);

    const smooth = 1 - Math.exp(-3 * delta);
    this.currentPosition.lerp(idealPos, smooth);
    this.currentLookAt.lerp(idealLook, smooth);

    camera.position.copy(this.currentPosition);
    camera.lookAt(this.currentLookAt);
  }

  public beginEnterTransition(camera: THREE.PerspectiveCamera): void {
    this.isTransitioningIn = true;
    this.transitionElapsed = 0;
    this.transitionStartPos.copy(camera.position);
    this.transitionStartLook.copy(this.currentLookAt);
  }

  public startEndingCinematic(
    camera: THREE.PerspectiveCamera,
    monumentPosition: THREE.Vector3
  ): void {
    this.cinematicActive = true;
    this.cinematicElapsed = 0;
    this.cinematicStartPos.copy(camera.position);
    this.cinematicStartLook.copy(this.currentLookAt);
    this.cinematicTargetPos.set(
      monumentPosition.x + 5.8,
      monumentPosition.y + 4.4,
      monumentPosition.z + 10.2
    );
    this.cinematicTargetLook.set(
      monumentPosition.x,
      monumentPosition.y + 3.0,
      monumentPosition.z - 2.5
    );
  }

  public updateGameplay(
    delta: number,
    camera: THREE.PerspectiveCamera,
    targetPosition: THREE.Vector3,
    onEndingCinematicComplete?: () => void
  ): void {
    if (this.cinematicActive) {
      this.cinematicElapsed += delta;
      const t = Math.min(1, this.cinematicElapsed / this.cinematicDuration);
      const eased = t * t * (3 - 2 * t);

      this.currentPosition.lerpVectors(
        this.cinematicStartPos,
        this.cinematicTargetPos,
        eased
      );
      this.currentLookAt.lerpVectors(
        this.cinematicStartLook,
        this.cinematicTargetLook,
        eased
      );

      camera.position.copy(this.currentPosition);
      camera.lookAt(this.currentLookAt);

      if (t >= 1) {
        this.cinematicActive = false;
        onEndingCinematicComplete?.();
      }
      return;
    }

    // Subtle yaw angle following the island's curves gently without spinning
    const desiredYaw = THREE.MathUtils.clamp(-targetPosition.x * 0.012, -0.22, 0.22);
    this.currentYaw = THREE.MathUtils.lerp(
      this.currentYaw,
      desiredYaw,
      1 - Math.exp(-3.5 * delta)
    );

    const distance = 9.2;
    const height = 5.0;
    const idealPos = new THREE.Vector3(
      targetPosition.x + Math.sin(this.currentYaw) * distance,
      targetPosition.y + height,
      targetPosition.z + Math.cos(this.currentYaw) * distance
    );
    const idealLook = new THREE.Vector3(
      targetPosition.x,
      targetPosition.y + 1.45,
      targetPosition.z - 1.4
    );

    if (this.isTransitioningIn) {
      this.transitionElapsed += delta;
      const t = Math.min(1, this.transitionElapsed / this.transitionDuration);
      const eased = t * t * (3 - 2 * t);
      this.currentPosition.lerpVectors(this.transitionStartPos, idealPos, eased);
      this.currentLookAt.lerpVectors(this.transitionStartLook, idealLook, eased);
      if (t >= 1) {
        this.isTransitioningIn = false;
      }
    } else {
      const posBlend = 1 - Math.exp(-6.5 * delta);
      const lookBlend = 1 - Math.exp(-8.5 * delta);
      this.currentPosition.lerp(idealPos, posBlend);
      this.currentLookAt.lerp(idealLook, lookBlend);
    }

    camera.position.copy(this.currentPosition);
    camera.lookAt(this.currentLookAt);
  }

  public reset(camera: THREE.PerspectiveCamera): void {
    this.isTransitioningIn = false;
    this.cinematicActive = false;
    this.openingAngle = 0;
    this.currentYaw = 0;
    this.currentPosition.set(0, 26, 52);
    this.currentLookAt.set(0, 2, -14);
    camera.position.copy(this.currentPosition);
    camera.lookAt(this.currentLookAt);
  }
}
