import * as THREE from 'three';

export interface PaletteMaterials {
  ocean: THREE.MeshPhysicalMaterial;
  shallowWater: THREE.MeshLambertMaterial;
  foam: THREE.MeshBasicMaterial;
  sand: THREE.MeshLambertMaterial;
  grass: THREE.MeshLambertMaterial;
  lushGrass: THREE.MeshLambertMaterial;
  pathStone: THREE.MeshLambertMaterial;
  rock: THREE.MeshLambertMaterial;
  rockDark: THREE.MeshLambertMaterial;
  palmTrunk: THREE.MeshLambertMaterial;
  palmLeaf: THREE.MeshLambertMaterial;
  bush: THREE.MeshLambertMaterial;
  sandstone: THREE.MeshLambertMaterial;
  sandstoneTrim: THREE.MeshLambertMaterial;
  gold: THREE.MeshStandardMaterial;
  templeRed: THREE.MeshLambertMaterial;
  templeBlue: THREE.MeshLambertMaterial;
  wood: THREE.MeshLambertMaterial;
  woodLight: THREE.MeshLambertMaterial;
  waterfall: THREE.MeshBasicMaterial;
  skin: THREE.MeshLambertMaterial;
  hair: THREE.MeshLambertMaterial;
  dress: THREE.MeshLambertMaterial;
  dressAccent: THREE.MeshLambertMaterial;
  shoes: THREE.MeshLambertMaterial;
  eye: THREE.MeshBasicMaterial;
  blush: THREE.MeshBasicMaterial;
  stormCloud: THREE.MeshLambertMaterial;
  glowHeart: THREE.MeshStandardMaterial;
  glowBeacon: THREE.MeshBasicMaterial;
}

export function createPaletteMaterials(): PaletteMaterials {
  return {
    ocean: new THREE.MeshPhysicalMaterial({
      color: 0x12b3d6,
      roughness: 0.18,
      metalness: 0.05,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
      transparent: true,
      opacity: 0.92
    }),
    shallowWater: new THREE.MeshLambertMaterial({
      color: 0x4de1ec,
      transparent: true,
      opacity: 0.65
    }),
    foam: new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72
    }),
    sand: new THREE.MeshLambertMaterial({ color: 0xf4dca8 }),
    grass: new THREE.MeshLambertMaterial({ color: 0x67cc4d }),
    lushGrass: new THREE.MeshLambertMaterial({ color: 0x4fc04b }),
    pathStone: new THREE.MeshLambertMaterial({ color: 0xead7b7 }),
    rock: new THREE.MeshLambertMaterial({ color: 0x9b6249 }),
    rockDark: new THREE.MeshLambertMaterial({ color: 0x7c4b37 }),
    palmTrunk: new THREE.MeshLambertMaterial({ color: 0x945935 }),
    palmLeaf: new THREE.MeshLambertMaterial({ color: 0x36a642 }),
    bush: new THREE.MeshLambertMaterial({ color: 0x3fb849 }),
    sandstone: new THREE.MeshLambertMaterial({ color: 0xf6e9ce }),
    sandstoneTrim: new THREE.MeshLambertMaterial({ color: 0xe3cca1 }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xf6c445,
      emissive: 0x9a6d0e,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.65
    }),
    templeRed: new THREE.MeshLambertMaterial({ color: 0xd14b3e }),
    templeBlue: new THREE.MeshLambertMaterial({ color: 0x2b5cad }),
    wood: new THREE.MeshLambertMaterial({ color: 0x8b5633 }),
    woodLight: new THREE.MeshLambertMaterial({ color: 0xb77b4c }),
    waterfall: new THREE.MeshBasicMaterial({
      color: 0x5be9f7,
      transparent: true,
      opacity: 0.85
    }),
    skin: new THREE.MeshLambertMaterial({ color: 0xffd7ba }),
    hair: new THREE.MeshLambertMaterial({ color: 0x3c2317 }),
    dress: new THREE.MeshLambertMaterial({ color: 0xf472b6 }),
    dressAccent: new THREE.MeshLambertMaterial({ color: 0xfde047 }),
    shoes: new THREE.MeshLambertMaterial({ color: 0xfff7ed }),
    eye: new THREE.MeshBasicMaterial({ color: 0x1e1b18 }),
    blush: new THREE.MeshBasicMaterial({ color: 0xfb7185 }),
    stormCloud: new THREE.MeshLambertMaterial({ color: 0x7c8ca1 }),
    glowHeart: new THREE.MeshStandardMaterial({
      color: 0xff3b7f,
      emissive: 0xff2b6d,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.25
    }),
    glowBeacon: new THREE.MeshBasicMaterial({
      color: 0xfff3b0,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    })
  };
}
