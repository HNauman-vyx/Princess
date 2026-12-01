import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Heart, Sparkles } from 'lucide-react';
import { ANNIVERSARY_DATA } from '../data/anniversary';

interface OpeningScreenProps {
  visible: boolean;
  onEnter: () => void;
}

export function OpeningScreen({ visible, onEnter }: OpeningScreenProps) {
  const { hero } = ANNIVERSARY_DATA;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.55 }}
          className="fixed inset-0 z-30 flex items-center justify-center bg-gradient-to-b from-slate-950/35 via-slate-950/25 to-slate-950/65 px-4 safe-area-hud"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="w-full max-w-xl rounded-3xl border border-white/25 bg-slate-950/55 px-6 py-6 sm:px-10 sm:py-8 text-center shadow-2xl backdrop-blur-md"
          >
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-sand-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Chapter 09</span>
              <Heart className="h-3.5 w-3.5 fill-blossom-400 text-blossom-400" />
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wide text-white drop-shadow-sm">
              {hero.title}
            </h1>

            <p className="mt-2 font-serif text-lg sm:text-2xl italic text-sand-100/95">
              {hero.subtitle}
            </p>

            <p className="mx-auto mt-2.5 max-w-md text-xs sm:text-sm leading-relaxed text-white/80">
              {hero.description}
            </p>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={onEnter}
              className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-sand-100 via-white to-blossom-300/90 px-7 py-3 text-sm sm:text-base font-bold tracking-wide text-slate-900 shadow-lg shadow-blossom-500/20 transition-shadow hover:shadow-xl"
            >
              <Compass className="h-4 w-4 text-lagoon-600" />
              <span>{hero.enterButton}</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
