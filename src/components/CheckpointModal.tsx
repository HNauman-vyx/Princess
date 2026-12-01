import { AnimatePresence, motion } from 'framer-motion';
import { CloudRain, Flower2, Heart, Sparkles, Sun, Waves, X } from 'lucide-react';
import { useEffect } from 'react';
import { CheckpointData } from '../types/game';

interface CheckpointModalProps {
  checkpoint: CheckpointData | null;
  onClose: () => void;
}

function getCheckpointIcon(id: CheckpointData['id']) {
  switch (id) {
    case 'shore':
      return <Waves className="h-6 w-6 text-cyan-300" />;
    case 'storm':
      return <CloudRain className="h-6 w-6 text-sky-300" />;
    case 'bridge':
      return <Sparkles className="h-6 w-6 text-amber-300" />;
    case 'garden':
      return <Flower2 className="h-6 w-6 text-emerald-300" />;
    case 'monument':
      return <Heart className="h-6 w-6 fill-rose-400 text-rose-400" />;
    default:
      return <Sun className="h-6 w-6 text-amber-300" />;
  }
}

export function CheckpointModal({ checkpoint, onClose }: CheckpointModalProps) {
  useEffect(() => {
    if (!checkpoint) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkpoint, onClose]);

  return (
    <AnimatePresence>
      {checkpoint && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-md px-4 py-3 safe-area-hud"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="story-scroll relative w-full max-w-xl max-h-[88dvh] overflow-y-auto rounded-3xl border border-white/20 bg-slate-950/85 p-5 sm:p-8 text-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close message"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/75 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                {getCheckpointIcon(checkpoint.id)}
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200/80">
                  Stop 0{checkpoint.stopNumber} • {checkpoint.subtitle}
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-sand-100 leading-tight">
                  {checkpoint.title}
                </h2>
              </div>
            </div>

            <div className="my-4 h-px w-full bg-gradient-to-r from-white/20 via-white/10 to-transparent" />

            <p className="font-serif text-lg sm:text-xl leading-relaxed text-white/90">
              {checkpoint.message}
            </p>

            <div className="mt-6 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onClose}
                className={`rounded-full px-6 py-2.5 text-sm font-bold tracking-wide shadow-lg transition ${
                  checkpoint.id === 'shore'
                    ? 'bg-gradient-to-r from-amber-200 via-white to-cyan-200 text-slate-900 shadow-cyan-400/20'
                    : 'bg-white text-slate-900 hover:bg-sand-100'
                }`}
              >
                {checkpoint.buttonLabel || 'Continue'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
