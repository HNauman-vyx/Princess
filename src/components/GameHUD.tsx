import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Hand, Heart, Pause, Sparkles } from 'lucide-react';
import {
  ActiveSpeechBubble,
  CollectibleData,
  NearbyCheckpointInfo
} from '../types/game';
import { VirtualJoystick } from './VirtualJoystick';

interface GameHUDProps {
  visible: boolean;
  collectedCount: number;
  totalCollectibles: number;
  recentPickup: CollectibleData | null;
  nearbyCheckpoint: NearbyCheckpointInfo | null;
  speechBubble: ActiveSpeechBubble | null;
  showTouchControls: boolean;
  onJoystickMove: (x: number, y: number) => void;
  onJump: () => void;
  onInteract: () => void;
  onPause: () => void;
}

export function GameHUD({
  visible,
  collectedCount,
  totalCollectibles,
  recentPickup,
  nearbyCheckpoint,
  speechBubble,
  showTouchControls,
  onJoystickMove,
  onJump,
  onInteract,
  onPause
}: GameHUDProps) {
  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 safe-area-hud">
      {/* Top Bar: Collectible Counter & Pause Button */}
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto flex flex-col gap-2">
          <motion.div
            key={collectedCount}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.09, 1] }}
            transition={{ duration: 0.3 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/60 px-4 py-2 text-xs sm:text-sm font-semibold tracking-wider text-white shadow-lg backdrop-blur-md"
          >
            <Heart className="h-4 w-4 fill-amber-300 text-amber-300" />
            <span>
              MONTHS COLLECTED:{' '}
              <span className="text-amber-300 font-bold">
                {collectedCount} / {totalCollectibles}
              </span>
            </span>
          </motion.div>

          <AnimatePresence>
            {recentPickup && (
              <motion.div
                key={recentPickup.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-slate-950/70 px-3 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-md"
              >
                <Sparkles className="h-3 w-3" />
                <span>
                  {recentPickup.monthLabel} — {recentPickup.title}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onPause}
          aria-label="Pause Game"
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-slate-950/60 text-white shadow-lg backdrop-blur-md transition hover:bg-slate-900/80 active:scale-95"
        >
          <Pause className="h-5 w-5" />
        </button>
      </div>

      {/* Companion Speech Bubble (Mimi & Biscuit) */}
      <AnimatePresence>
        {speechBubble && speechBubble.visible && (
          <motion.div
            key={`${speechBubble.id}-${speechBubble.text}`}
            initial={{ opacity: 0, scale: 0.9, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              left: `clamp(96px, ${speechBubble.screenX}px, calc(100vw - 96px))`,
              top: `clamp(68px, ${speechBubble.screenY}px, calc(100vh - 110px))`
            }}
            className="pointer-events-none fixed -translate-x-1/2 -translate-y-full"
          >
            <div className="relative rounded-2xl border border-amber-100/60 bg-white/95 px-3.5 py-2 text-center shadow-xl backdrop-blur-sm">
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
                {speechBubble.speaker} {speechBubble.species === 'cat' ? '🐱' : '🐶'}
              </div>
              <div className="max-w-[200px] text-xs font-medium text-slate-800 leading-snug">
                {speechBubble.text}
              </div>
              <div className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white/95" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkpoint Interaction Prompt (non-intrusive, center-bottom) */}
      <AnimatePresence>
        {nearbyCheckpoint && (
          <motion.div
            key={nearbyCheckpoint.id}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-auto fixed bottom-6 left-1/2 -translate-x-1/2"
          >
            <button
              type="button"
              onClick={onInteract}
              className="group flex items-center gap-2.5 rounded-full border border-white/30 bg-slate-950/75 px-4 py-2 text-xs sm:text-sm font-medium text-white shadow-xl backdrop-blur-md transition hover:bg-slate-900/90 active:scale-95"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-300/20 text-[11px] font-bold text-amber-200">
                {nearbyCheckpoint.stopNumber}
              </span>
              <span className="font-serif text-sm sm:text-base font-semibold text-sand-100">
                {nearbyCheckpoint.title}
              </span>
              <span className="text-white/40">•</span>
              <span className="text-xs font-semibold text-lagoon-400">
                {showTouchControls ? 'Tap to open' : 'Press E to explore'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Touch Controls (Landscape Bottom Corners) */}
      {showTouchControls && (
        <>
          <div className="pointer-events-auto fixed bottom-5 left-5 sm:bottom-6 sm:left-6">
            <div className="flex flex-col items-center gap-1.5">
              <span className="rounded-full bg-slate-950/60 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white/75 backdrop-blur-md">
                Move
              </span>
              <VirtualJoystick onMove={onJoystickMove} />
            </div>
          </div>

          <div className="pointer-events-auto fixed bottom-5 right-5 sm:bottom-6 sm:right-6 flex items-end gap-3">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onJump();
              }}
              style={{ touchAction: 'none' }}
              aria-label="Jump"
              className="flex h-12 w-12 flex-col items-center justify-center rounded-full border border-white/35 bg-slate-950/55 text-white shadow-lg backdrop-blur-md active:scale-90 active:bg-white/25"
            >
              <ArrowUp className="h-5 w-5" />
              <span className="text-[8px] font-bold uppercase tracking-wider">Jump</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                onInteract();
              }}
              style={{ touchAction: 'none' }}
              aria-label="Interact"
              className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-md transition-all active:scale-90 ${
                nearbyCheckpoint
                  ? 'animate-pulse border-amber-300 bg-gradient-to-br from-amber-300 to-rose-400 text-slate-950 shadow-amber-300/40'
                  : 'border-white/35 bg-slate-950/55 text-white/80'
              }`}
            >
              <Hand className="h-6 w-6" />
              <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider">
                {nearbyCheckpoint ? 'Open' : 'Act'}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
