export type LandmarkType =
  | 'shore'
  | 'storm'
  | 'bridge'
  | 'memories'
  | 'garden'
  | 'monument';

export type GameMode = 'opening' | 'playing' | 'ended';

export interface CheckpointData {
  id: LandmarkType;
  stopNumber: number;
  title: string;
  subtitle: string;
  message: string;
  buttonLabel?: string;
  position: [number, number]; // [x, z] — terrain height Y is computed automatically
  interactRadius: number;
  moodColor: string;
}

export interface MemoryPhoto {
  id: string;
  src: string;
  caption: string;
  dateLabel?: string;
  description?: string;
  filter?: 'rose-glow' | 'dreamy-violet';
}

export interface CollectibleData {
  id: number;
  monthLabel: string;
  title: string;
  position: [number, number]; // [x, z]
}

export interface CompanionData {
  id: string;
  name: string;
  species: 'cat' | 'puppy';
  position: [number, number]; // [x, z]
  facingYaw: number;
  lines: string[];
}

export interface AnniversaryContent {
  hero: {
    title: string;
    subtitle: string;
    description: string;
    enterButton: string;
  };
  shoreSign: {
    title: string;
    subtitle: string;
  };
  welcomeMessage: string;
  checkpoints: CheckpointData[];
  photos: MemoryPhoto[];
  collectibles: CollectibleData[];
  companions: CompanionData[];
  finale: {
    heading: string;
    subheading: string;
    readLetterButton: string;
    allCollectedNote: string;
    partialCollectedNote: string;
    letterTitle: string;
    finalLetter: string;
    closingTagline: string;
    replayButton: string;
  };
}

export interface NearbyCheckpointInfo {
  id: LandmarkType;
  title: string;
  stopNumber: number;
}

export interface ActiveSpeechBubble {
  id: string;
  speaker: string;
  species: 'cat' | 'puppy';
  text: string;
  screenX: number;
  screenY: number;
  visible: boolean;
}

export interface EngineCallbacks {
  onNearbyCheckpointChange: (checkpoint: NearbyCheckpointInfo | null) => void;
  onCheckpointInteract: (checkpoint: CheckpointData) => void;
  onCollectiblePicked: (collectedCount: number, total: number, item: CollectibleData) => void;
  onSpeechBubbleUpdate: (bubble: ActiveSpeechBubble | null) => void;
  onEndingCinematicComplete: () => void;
  onFirstMove: () => void;
}
