import * as THREE from 'three';
import { PaletteMaterials } from './materials';
import {
  CircleCollider,
  getWalkableHeight,
  resolveWorldMovement
} from './terrain';

export class PlayerCharacter {
  public readonly group: THREE.Group;
  private readonly bodyRig: THREE.Group;
  private readonly headGroup: THREE.Group;
  private readonly leftArmPivot: THREE.Group;
  private readonly rightArmPivot: THREE.Group;
  private readonly leftLegPivot: THREE.Group;
  private readonly rightLegPivot: THREE.Group;
  private readonly hairBack: THREE.Mesh;

  private velocityY = 0;
  private onGround = true;
  private targetYaw = Math.PI; // Facing North (-Z) toward the island
  private walkCycle = 0;
  private idleTime = 0;

  private readonly moveSpeed = 6.6;
  private readonly jumpVelocity = 8.4;
  private readonly gravity = -22.0;
  private readonly spawnX = 0;
  private readonly spawnZ = 34;

  constructor(materials: PaletteMaterials) {
    this.group = new THREE.Group();
    this.bodyRig = new THREE.Group();
    this.group.add(this.bodyRig);

    // Head group (pivots from neck at y = 1.48)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.48, 0);
    this.bodyRig.add(this.headGroup);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.66), materials.skin);
    headMesh.position.y = 0.32;
    headMesh.castShadow = true;
    this.headGroup.add(headMesh);

    // Cute voxel eyes & blush on front (+Z local face)
    const eyeGeo = new THREE.BoxGeometry(0.09, 0.12, 0.04);
    const leftEye = new THREE.Mesh(eyeGeo, materials.eye);
    leftEye.position.set(-0.14, 0.32, 0.33);
    this.headGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, materials.eye);
    rightEye.position.set(0.14, 0.32, 0.33);
    this.headGroup.add(rightEye);

    const blushGeo = new THREE.BoxGeometry(0.11, 0.06, 0.03);
    const leftBlush = new THREE.Mesh(blushGeo, materials.blush);
    leftBlush.position.set(-0.2, 0.21, 0.33);
    this.headGroup.add(leftBlush);

    const rightBlush = new THREE.Mesh(blushGeo, materials.blush);
    rightBlush.position.set(0.2, 0.21, 0.33);
    this.headGroup.add(rightBlush);

    // Hair crown, bangs & long back hair
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.22, 0.73), materials.hair);
    hairTop.position.set(0, 0.62, -0.01);
    hairTop.castShadow = true;
    this.headGroup.add(hairTop);

    const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.14), materials.hair);
    bangs.position.set(0, 0.5, 0.29);
    this.headGroup.add(bangs);

    const sideHairGeo = new THREE.BoxGeometry(0.12, 0.52, 0.42);
    const leftSideHair = new THREE.Mesh(sideHairGeo, materials.hair);
    leftSideHair.position.set(-0.33, 0.35, -0.1);
    leftSideHair.castShadow = true;
    this.headGroup.add(leftSideHair);

    const rightSideHair = new THREE.Mesh(sideHairGeo, materials.hair);
    rightSideHair.position.set(0.33, 0.35, -0.1);
    rightSideHair.castShadow = true;
    this.headGroup.add(rightSideHair);

    this.hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.18), materials.hair);
    this.hairBack.position.set(0, 0.24, -0.32);
    this.hairBack.castShadow = true;
    this.headGroup.add(this.hairBack);

    // Little sunny yellow bow clip on hair
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.12), materials.dressAccent);
    bow.position.set(0.22, 0.68, -0.18);
    bow.rotation.z = -0.25;
    this.headGroup.add(bow);

    // Torso & cute flared tunic skirt
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.32), materials.dress);
    torso.position.set(0, 1.15, 0);
    torso.castShadow = true;
    this.bodyRig.add(torso);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.34), materials.shoes);
    collar.position.set(0, 1.44, 0.01);
    this.bodyRig.add(collar);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.28, 0.42), materials.dress);
    skirt.position.set(0, 0.76, 0);
    skirt.castShadow = true;
    this.bodyRig.add(skirt);

    // Arm pivots (shoulders at y = 1.42)
    this.leftArmPivot = new THREE.Group();
    this.leftArmPivot.position.set(-0.37, 1.42, 0);
    this.bodyRig.add(this.leftArmPivot);

    const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.22, 0.22), materials.dress);
    leftSleeve.position.y = -0.1;
    leftSleeve.castShadow = true;
    this.leftArmPivot.add(leftSleeve);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.18), materials.skin);
    leftArm.position.y = -0.38;
    leftArm.castShadow = true;
    this.leftArmPivot.add(leftArm);

    this.rightArmPivot = new THREE.Group();
    this.rightArmPivot.position.set(0.37, 1.42, 0);
    this.bodyRig.add(this.rightArmPivot);

    const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.22, 0.22), materials.dress);
    rightSleeve.position.y = -0.1;
    rightSleeve.castShadow = true;
    this.rightArmPivot.add(rightSleeve);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.18), materials.skin);
    rightArm.position.y = -0.38;
    rightArm.castShadow = true;
    this.rightArmPivot.add(rightArm);

    // Leg pivots (hips at y = 0.64)
    this.leftLegPivot = new THREE.Group();
    this.leftLegPivot.position.set(-0.14, 0.64, 0);
    this.bodyRig.add(this.leftLegPivot);

    const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.22), materials.skin);
    leftLeg.position.y = -0.25;
    leftLeg.castShadow = true;
    this.leftLegPivot.add(leftLeg);

    const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.28), materials.shoes);
    leftShoe.position.set(0, -0.56, 0.03);
    leftShoe.castShadow = true;
    this.leftLegPivot.add(leftShoe);

    this.rightLegPivot = new THREE.Group();
    this.rightLegPivot.position.set(0.14, 0.64, 0);
    this.bodyRig.add(this.rightLegPivot);

    const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.22), materials.skin);
    rightLeg.position.y = -0.25;
    rightLeg.castShadow = true;
    this.rightLegPivot.add(rightLeg);

    const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.28), materials.shoes);
    rightShoe.position.set(0, -0.56, 0.03);
    rightShoe.castShadow = true;
    this.rightLegPivot.add(rightShoe);

    this.reset();
  }

  public reset(): void {
    const startY = getWalkableHeight(this.spawnX, this.spawnZ);
    this.group.position.set(this.spawnX, startY, this.spawnZ);
    this.targetYaw = Math.PI;
    this.group.rotation.y = Math.PI;
    this.velocityY = 0;
    this.onGround = true;
    this.walkCycle = 0;
    this.idleTime = 0;
    this.bodyRig.position.y = 0;
    this.leftArmPivot.rotation.x = 0;
    this.rightArmPivot.rotation.x = 0;
    this.leftLegPivot.rotation.x = 0;
    this.rightLegPivot.rotation.x = 0;
  }

  public update(
    delta: number,
    moveInputX: number,
    moveInputY: number,
    jumpPressed: boolean,
    cameraYaw: number,
    colliders: CircleCollider[]
  ): boolean {
    // Camera-relative horizontal movement vector:
    // moveInputY > 0 means push joystick UP / press W -> move forward (-Z when cameraYaw = 0)
    const forwardX = -Math.sin(cameraYaw);
    const forwardZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);

    let worldX = rightX * moveInputX + forwardX * moveInputY;
    let worldZ = rightZ * moveInputX + forwardZ * moveInputY;

    const mag = Math.hypot(worldX, worldZ);
    const isMoving = mag > 0.06;

    if (isMoving) {
      const clampedMag = Math.min(1, mag);
      const normX = worldX / mag;
      const normZ = worldZ / mag;

      const step = this.moveSpeed * clampedMag * delta;
      const prevX = this.group.position.x;
      const prevZ = this.group.position.z;
      const nextX = prevX + normX * step;
      const nextZ = prevZ + normZ * step;

      const resolved = resolveWorldMovement(prevX, prevZ, nextX, nextZ, colliders);
      this.group.position.x = resolved.x;
      this.group.position.z = resolved.z;

      this.targetYaw = Math.atan2(normX, normZ);

      // Walk animation
      this.walkCycle += delta * (7.5 + clampedMag * 4.5);
      const swing = Math.sin(this.walkCycle) * 0.65 * clampedMag;
      this.leftArmPivot.rotation.x = swing;
      this.rightArmPivot.rotation.x = -swing;
      this.leftLegPivot.rotation.x = -swing;
      this.rightLegPivot.rotation.x = swing;
      this.bodyRig.position.y = Math.abs(Math.sin(this.walkCycle)) * 0.07;
      this.hairBack.rotation.x = 0.14 + Math.abs(Math.sin(this.walkCycle)) * 0.1;
      this.headGroup.rotation.z = Math.cos(this.walkCycle) * 0.03;
    } else {
      // Smoothly return limbs to idle pose
      this.idleTime += delta * 2.4;
      const idleFactor = 1 - Math.exp(-10 * delta);
      this.leftArmPivot.rotation.x *= 1 - idleFactor;
      this.rightArmPivot.rotation.x *= 1 - idleFactor;
      this.leftLegPivot.rotation.x *= 1 - idleFactor;
      this.rightLegPivot.rotation.x *= 1 - idleFactor;
      this.bodyRig.position.y = Math.sin(this.idleTime) * 0.03;
      this.hairBack.rotation.x = 0.06 + Math.sin(this.idleTime) * 0.03;
      this.headGroup.rotation.z = 0;
    }

    // Smooth yaw interpolation
    const diff = this.targetYaw - this.group.rotation.y;
    const wrappedDiff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const rotBlend = 1 - Math.exp(-11 * delta);
    this.group.rotation.y += wrappedDiff * rotBlend;

    // Jump & gravity
    if (jumpPressed && this.onGround) {
      this.velocityY = this.jumpVelocity;
      this.onGround = false;
    }

    const groundY = getWalkableHeight(this.group.position.x, this.group.position.z);

    if (!this.onGround) {
      this.velocityY += this.gravity * delta;
      this.group.position.y += this.velocityY * delta;

      // Cute mid-air jump arm raise
      this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, -0.8, 0.25);
      this.rightArmPivot.rotation.x = THREE.MathUtils.lerp(this.rightArmPivot.rotation.x, -0.8, 0.25);

      if (this.group.position.y <= groundY) {
        this.group.position.y = groundY;
        this.velocityY = 0;
        this.onGround = true;
      }
    } else {
      // Follow smooth terrain slope cleanly
      const slopeFollow = 1 - Math.exp(-16 * delta);
      this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, groundY, slopeFollow);
    }

    return isMoving;
  }
}
