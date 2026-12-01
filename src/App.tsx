import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckpointModal } from './components/CheckpointModal';
import { ControlsTutorial } from './components/ControlsTutorial';
import { EndingModal } from './components/EndingModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameHUD } from './components/GameHUD';
import { OpeningScreen } from './components/OpeningScreen';
import { PauseMenu } from './components/PauseMenu';
import { PhotoGalleryModal } from './components/PhotoGalleryModal';
import { PortraitOverlay } from './components/PortraitOverlay';
import { ANNIVERSARY_DATA } from './data/anniversary';
import { GameEngine } from './game/GameEngine';
import {
  ActiveSpeechBubble,
  CheckpointData,
  CollectibleData,
  GameMode,
  NearbyCheckpointInfo
} from './types/game';

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function detectPortraitOrientation(): boolean {
  if (typeof window === 'undefined') return false;

  const orientationType = window.screen.orientation?.type;
  return orientationType
    ? orientationType.startsWith('portrait')
    : window.matchMedia('(orientation: portrait)').matches;
}

function GameRoot() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const pressedKeysRef = useRef<Set<string>>(new Set());
  const pickupTimerRef = useRef<number | null>(null);
  const tutorialTimerRef = useRef<number | null>(null);

  const [webglError, setWebglError] = useState<string | null>(null);
  const [isPortrait, setIsPortrait] = useState<boolean>(detectPortraitOrientation);
  const [mode, setMode] = useState<GameMode>('opening');
  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [activeCheckpoint, setActiveCheckpoint] = useState<CheckpointData | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [endingOpen, setEndingOpen] = useState(false);

  const [showTutorial, setShowTutorial] = useState(false);
  const [collectedCount, setCollectedCount] = useState(0);
  const [recentPickup, setRecentPickup] = useState<CollectibleData | null>(null);
  const [nearbyCheckpoint, setNearbyCheckpoint] = useState<NearbyCheckpointInfo | null>(null);
  const [speechBubble, setSpeechBubble] = useState<ActiveSpeechBubble | null>(null);

  const [shadowsEnabled, setShadowsEnabled] = useState(true);
  const [touchControlsEnabled, setTouchControlsEnabled] = useState<boolean>(detectTouchDevice);

  const nearbyRef = useRef<NearbyCheckpointInfo | null>(null);
  nearbyRef.current = nearbyCheckpoint;

  const isOverlayBlocking =
    isPortrait ||
    pauseMenuOpen ||
    activeCheckpoint !== null ||
    galleryOpen ||
    endingOpen;

  // Keep engine pause state synced with any open overlay
  useEffect(() => {
    engineRef.current?.setPaused(isOverlayBlocking);
    if (isOverlayBlocking) {
      pressedKeysRef.current.clear();
      engineRef.current?.setMoveInput(0, 0);
    }
  }, [isOverlayBlocking]);

  // Orientation detection (no forced lock APIs)
  useEffect(() => {
    const portraitQuery = window.matchMedia('(orientation: portrait)');
    const checkOrientation = () => setIsPortrait(detectPortraitOrientation());

    checkOrientation();
    portraitQuery.addEventListener('change', checkOrientation);
    window.screen.orientation?.addEventListener('change', checkOrientation);
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    window.visualViewport?.addEventListener('resize', checkOrientation);

    return () => {
      portraitQuery.removeEventListener('change', checkOrientation);
      window.screen.orientation?.removeEventListener('change', checkOrientation);
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
      window.visualViewport?.removeEventListener('resize', checkOrientation);
    };
  }, []);

  // Initialize Three.js GameEngine
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      const engine = new GameEngine(container, {
        onNearbyCheckpointChange: (info) => {
          setNearbyCheckpoint(info);
        },
        onCheckpointInteract: (checkpoint) => {
          if (checkpoint.id === 'memories') {
            setGalleryOpen(true);
          } else {
            setActiveCheckpoint(checkpoint);
          }
        },
        onCollectiblePicked: (count, _total, item) => {
          setCollectedCount(count);
          setRecentPickup(item);
          if (pickupTimerRef.current !== null) {
            window.clearTimeout(pickupTimerRef.current);
          }
          pickupTimerRef.current = window.setTimeout(() => {
            setRecentPickup(null);
          }, 2800);
        },
        onSpeechBubbleUpdate: (bubble) => {
          setSpeechBubble(bubble);
        },
        onEndingCinematicComplete: () => {
          setEndingOpen(true);
        },
        onFirstMove: () => {
          setShowTutorial(false);
        }
      });

      engineRef.current = engine;

      return () => {
        if (pickupTimerRef.current !== null) {
          window.clearTimeout(pickupTimerRef.current);
        }
        if (tutorialTimerRef.current !== null) {
          window.clearTimeout(tutorialTimerRef.current);
        }
        engine.dispose();
        engineRef.current = null;
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to initialize 3D WebGL context.';
      setWebglError(message);
    }
  }, []);

  // Desktop keyboard controls
  useEffect(() => {
    const syncKeyboardMovement = () => {
      const keys = pressedKeysRef.current;
      const x =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
      const y =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
      engineRef.current?.setMoveInput(x, y);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (mode !== 'playing') return;

      if (e.code === 'Escape') {
        if (!activeCheckpoint && !galleryOpen && !endingOpen && !isPortrait) {
          e.preventDefault();
          setPauseMenuOpen((prev) => !prev);
        }
        return;
      }

      if (isOverlayBlocking) return;

      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        pressedKeysRef.current.add(e.code);
        syncKeyboardMovement();
      } else if (e.code === 'KeyE') {
        e.preventDefault();
        engineRef.current?.triggerInteract();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (nearbyRef.current) {
          engineRef.current?.triggerInteract();
        } else {
          engineRef.current?.triggerJump();
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (pressedKeysRef.current.has(e.code)) {
        pressedKeysRef.current.delete(e.code);
        syncKeyboardMovement();
      }
    };

    const handleBlur = () => {
      pressedKeysRef.current.clear();
      engineRef.current?.setMoveInput(0, 0);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [mode, isOverlayBlocking, activeCheckpoint, galleryOpen, endingOpen, isPortrait]);

  const handleEnterWorld = useCallback(() => {
    setMode('playing');
    setShowTutorial(true);
    engineRef.current?.enterWorld();

    if (tutorialTimerRef.current !== null) {
      window.clearTimeout(tutorialTimerRef.current);
    }
    tutorialTimerRef.current = window.setTimeout(() => {
      setShowTutorial(false);
    }, 6500);
  }, []);

  const handleJoystickMove = useCallback((x: number, y: number) => {
    engineRef.current?.setMoveInput(x, y);
  }, []);

  const handleJump = useCallback(() => {
    engineRef.current?.triggerJump();
  }, []);

  const handleInteract = useCallback(() => {
    engineRef.current?.triggerInteract();
  }, []);

  const handleRestartJourney = useCallback(() => {
    setPauseMenuOpen(false);
    setActiveCheckpoint(null);
    setGalleryOpen(false);
    setEndingOpen(false);
    setNearbyCheckpoint(null);
    setSpeechBubble(null);
    setRecentPickup(null);
    setCollectedCount(0);
    setShowTutorial(false);
    setMode('opening');
    engineRef.current?.resetWorld();
  }, []);

  const handleToggleShadows = useCallback(() => {
    setShadowsEnabled((prev) => {
      const next = !prev;
      engineRef.current?.setShadowsEnabled(next);
      return next;
    });
  }, []);

  if (webglError) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 text-center text-white">
        <h1 className="font-serif text-3xl font-bold text-sand-100">
          OUR LITTLE WORLD
        </h1>
        <p className="mt-3 max-w-md text-sm text-white/75">
          Your browser could not start the 3D WebGL view ({webglError}). Please try
          a modern browser with hardware acceleration enabled.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* Fullscreen 3D World Canvas */}
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {/* Opening Screen */}
      <OpeningScreen visible={mode === 'opening'} onEnter={handleEnterWorld} />

      {/* Controls Hint */}
      <ControlsTutorial
        visible={mode === 'playing' && showTutorial && !isOverlayBlocking}
        isTouchMode={touchControlsEnabled}
        onDismiss={() => setShowTutorial(false)}
      />

      {/* In-Game HUD & Touch Controls */}
      <GameHUD
        visible={mode === 'playing'}
        collectedCount={collectedCount}
        totalCollectibles={ANNIVERSARY_DATA.collectibles.length}
        recentPickup={recentPickup}
        nearbyCheckpoint={nearbyCheckpoint}
        speechBubble={speechBubble}
        showTouchControls={touchControlsEnabled}
        onJoystickMove={handleJoystickMove}
        onJump={handleJump}
        onInteract={handleInteract}
        onPause={() => setPauseMenuOpen(true)}
      />

      {/* Checkpoint Message Overlay (Stops 1, 2, 3, 5) */}
      <CheckpointModal
        checkpoint={activeCheckpoint}
        onClose={() => setActiveCheckpoint(null)}
      />

      {/* Photo Gallery Overlay (Stop 4) */}
      <PhotoGalleryModal
        open={galleryOpen}
        photos={ANNIVERSARY_DATA.photos}
        onClose={() => setGalleryOpen(false)}
      />

      {/* Anniversary Finale & Letter (Stop 6) */}
      <EndingModal
        open={endingOpen}
        collectedCount={collectedCount}
        totalCollectibles={ANNIVERSARY_DATA.collectibles.length}
        onReplay={handleRestartJourney}
      />

      {/* Pause & Settings Menu */}
      <PauseMenu
        open={pauseMenuOpen}
        shadowsEnabled={shadowsEnabled}
        touchControlsEnabled={touchControlsEnabled}
        onResume={() => setPauseMenuOpen(false)}
        onRestart={handleRestartJourney}
        onToggleShadows={handleToggleShadows}
        onToggleTouchControls={() => setTouchControlsEnabled((p) => !p)}
      />

      {/* Portrait Mode Gate */}
      <PortraitOverlay visible={isPortrait} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameRoot />
    </ErrorBoundary>
  );
}
