import { AnimatePresence, motion } from 'framer-motion';
import { RotateCw, Smartphone } from 'lucide-react';

interface PortraitOverlayProps {
  visible: boolean;
}

export function PortraitOverlay({ visible }: PortraitOverlayProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 backdrop-blur-lg px-8 text-center text-white"
        >
          <motion.div
            animate={{ rotate: [0, -90, -90, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/15 bg-white/10 shadow-xl"
          >
            <Smartphone className="h-10 w-10 text-sand-200" />
            <RotateCw className="absolute -right-2 -top-2 h-6 w-6 text-blossom-300" />
          </motion.div>

          <p className="font-serif text-2xl font-semibold leading-relaxed text-sand-100 max-w-xs">
            Turn your phone sideways to enter our little world ❤️
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-white/55">
            Landscape View Required
          </p>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/45">
            If the screen stays upright, turn on Auto-rotate in your phone settings.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
