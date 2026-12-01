import { AnimatePresence, motion } from 'framer-motion';
import { Gamepad2, Play, RotateCcw, Sun, X } from 'lucide-react';

interface PauseMenuProps {
  open: boolean;
  shadowsEnabled: boolean;
  touchControlsEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onToggleShadows: () => void;
  onToggleTouchControls: () => void;
}

export function PauseMenu({
  open,
  shadowsEnabled,
  touchControlsEnabled,
  onResume,
  onRestart,
  onToggleShadows,
  onToggleTouchControls
}: PauseMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onResume}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-md px-4 safe-area-hud"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-3xl border border-white/20 bg-slate-950/90 p-6 text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onResume}
              aria-label="Close pause menu"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-serif text-3xl font-bold text-center text-sand-100">
              Paused
            </h2>
            <p className="mt-1 text-center text-xs text-white/60">
              Our Little World — Chapter 09
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={onResume}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-2.5 text-sm font-bold text-slate-900 shadow transition hover:bg-sand-100 active:scale-95"
              >
                <Play className="h-4 w-4 fill-slate-900" />
                <span>Resume</span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20 active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restart Journey</span>
              </button>
            </div>

            <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-xs">
              <button
                type="button"
                onClick={onToggleShadows}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 hover:bg-white/10"
              >
                <span className="flex items-center gap-2 text-white/85">
                  <Sun className="h-4 w-4 text-amber-300" />
                  Soft Shadows
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    shadowsEnabled
                      ? 'bg-emerald-400/20 text-emerald-300'
                      : 'bg-white/10 text-white/50'
                  }`}
                >
                  {shadowsEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleTouchControls}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 hover:bg-white/10"
              >
                <span className="flex items-center gap-2 text-white/85">
                  <Gamepad2 className="h-4 w-4 text-lagoon-400" />
                  On-Screen Joystick
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    touchControlsEnabled
                      ? 'bg-emerald-400/20 text-emerald-300'
                      : 'bg-white/10 text-white/50'
                  }`}
                >
                  {touchControlsEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
