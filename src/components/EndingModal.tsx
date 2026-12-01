import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ANNIVERSARY_DATA } from '../data/anniversary';

interface EndingModalProps {
  open: boolean;
  collectedCount: number;
  totalCollectibles: number;
  onReplay: () => void;
}

export function EndingModal({
  open,
  collectedCount,
  totalCollectibles,
  onReplay
}: EndingModalProps) {
  const [letterVisible, setLetterVisible] = useState(false);
  const { finale } = ANNIVERSARY_DATA;
  const allCollected = collectedCount >= totalCollectibles;

  useEffect(() => {
    if (open) {
      setLetterVisible(false);
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-md px-4 py-3 safe-area-hud"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className={`story-scroll relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl border-2 bg-slate-950/88 p-5 sm:p-9 text-white shadow-2xl ${
              allCollected
                ? 'border-amber-300/70 shadow-amber-300/20'
                : 'border-blossom-300/50 shadow-blossom-500/20'
            }`}
          >
            {/* Header Celebration */}
            <div className="text-center">
              <motion.div
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-blossom-300/40 bg-blossom-500/20"
              >
                <Heart className="h-7 w-7 fill-blossom-400 text-blossom-300" />
              </motion.div>

              <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-wide text-white">
                {finale.heading}
              </h1>

              <p className="mt-2 text-sm sm:text-base text-sand-100/90">
                {finale.subheading}
              </p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {allCollected ? finale.allCollectedNote : finale.partialCollectedNote}
                </span>
              </div>
            </div>

            {/* Reveal Letter CTA or Animated Letter Body */}
            <AnimatePresence mode="wait">
              {!letterVisible ? (
                <motion.div
                  key="cta"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-6 flex flex-col items-center gap-3"
                >
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setLetterVisible(true)}
                    className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-sand-100 via-white to-blossom-300 px-7 py-3 text-sm font-bold tracking-wide text-slate-900 shadow-lg"
                  >
                    <BookOpen className="h-4 w-4 text-rose-500" />
                    <span>{finale.readLetterButton}</span>
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="letter"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="mt-6 rounded-2xl border border-sand-200/20 bg-white/5 p-5 sm:p-7"
                >
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-sand-200 mb-4 text-center">
                    {finale.letterTitle}
                  </h2>

                  <div className="space-y-3.5 font-serif text-base sm:text-lg leading-relaxed text-white/90">
                    {finale.finalLetter
                      .split(/\n\s*\n/)
                      .map((paragraph, idx) => (
                        <p key={idx} className="whitespace-pre-line">
                          {paragraph.trim()}
                        </p>
                      ))}
                  </div>

                  <div className="mt-7 border-t border-white/15 pt-5 text-center">
                    <p className="font-serif text-lg sm:text-xl italic tracking-wider text-amber-200/90">
                      {finale.closingTagline}
                    </p>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={onReplay}
                      className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white text-slate-900 px-6 py-2.5 text-sm font-bold shadow-lg transition hover:bg-sand-100"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{finale.replayButton}</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
