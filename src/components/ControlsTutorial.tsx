import { AnimatePresence, motion } from 'framer-motion';
import { Gamepad2, Hand, Keyboard } from 'lucide-react';

interface ControlsTutorialProps {
  visible: boolean;
  isTouchMode: boolean;
  onDismiss: () => void;
}

export function ControlsTutorial({ visible, isTouchMode, onDismiss }: ControlsTutorialProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          onClick={onDismiss}
          className="fixed top-16 left-1/2 z-20 -translate-x-1/2 cursor-pointer"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-slate-950/75 px-4 py-2.5 text-xs sm:text-sm text-white shadow-xl backdrop-blur-md">
            {isTouchMode ? (
              <>
                <Gamepad2 className="h-4 w-4 shrink-0 text-lagoon-400" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    <strong className="text-sand-200">Move pad</strong> to walk
                  </span>
                  <span className="text-white/35">•</span>
                  <span>
                    Move near a glowing spot, then tap{' '}
                    <strong className="text-sand-200">Open</strong> for its note or photos
                  </span>
                  <span className="text-white/35">•</span>
                  <span>
                    <strong className="text-sand-200">Jump</strong> anytime
                  </span>
                </div>
              </>
            ) : (
              <>
                <Keyboard className="h-4 w-4 shrink-0 text-lagoon-400" />
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    <strong className="text-sand-200">WASD / Arrows</strong> to walk
                  </span>
                  <span className="text-white/35">•</span>
                  <span>
                    <strong className="text-sand-200">E</strong> to explore
                  </span>
                  <span className="text-white/35">•</span>
                  <span>
                    <strong className="text-sand-200">Space</strong> to jump
                  </span>
                  <span className="text-white/35">•</span>
                  <span>
                    <strong className="text-sand-200">Esc</strong> pause
                  </span>
                </div>
              </>
            )}
            <Hand className="hidden sm:block h-3.5 w-3.5 text-white/40" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
