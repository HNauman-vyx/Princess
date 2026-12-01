import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles,
  X
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { MemoryPhoto } from '../types/game';

interface PhotoGalleryModalProps {
  open: boolean;
  photos: MemoryPhoto[];
  onClose: () => void;
}

export function PhotoGalleryModal({ open, photos, onClose }: PhotoGalleryModalProps) {
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (open) {
      setIndex(0);
      setLightboxOpen(false);
    }
  }, [open]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const goNext = useCallback(() => {
    setIndex((prev) => (prev < photos.length - 1 ? prev + 1 : prev));
  }, [photos.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightboxOpen) {
          setLightboxOpen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, lightboxOpen, onClose, goPrev, goNext]);

  const currentPhoto = photos[index];
  const isImageMissing = currentPhoto ? Boolean(failedSrcs[currentPhoto.src]) : true;
  const photoFilterClass = currentPhoto?.filter
    ? `memory-photo-image--${currentPhoto.filter}`
    : '';

  return (
    <AnimatePresence>
      {open && currentPhoto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-md px-3 py-3 safe-area-hud"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="story-scroll relative flex w-full max-w-3xl max-h-[92dvh] flex-col overflow-y-auto rounded-3xl border border-white/20 bg-slate-950/90 p-4 sm:p-6 text-white shadow-2xl"
          >
            {/* Header */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-pink-300/85">
                  Stop 04 • Memory Album
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-sand-100">
                  Our Little Memories
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                  {index + 1} / {photos.length}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close gallery"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Photo Stage + Prev/Next */}
            <div className="relative flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={goPrev}
                disabled={index === 0}
                aria-label="Previous photo"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div className="memory-photo-stage relative flex-1 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/90 h-[38dvh] sm:h-[48dvh]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPhoto.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.25 }}
                    className="relative flex h-full w-full items-center justify-center"
                  >
                    {!isImageMissing ? (
                      <>
                        <img
                          src={currentPhoto.src}
                          alt={currentPhoto.caption}
                          onClick={() => setLightboxOpen(true)}
                          onError={() =>
                            setFailedSrcs((prev) => ({ ...prev, [currentPhoto.src]: true }))
                          }
                          className={`memory-photo-image ${photoFilterClass} h-full w-full cursor-zoom-in object-contain`}
                        />
                        {currentPhoto.filter && (
                          <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/90 shadow-lg backdrop-blur-md">
                            <Sparkles className="h-3 w-3 text-pink-200" />
                            {currentPhoto.filter === 'rose-glow' ? 'Rose glow' : 'Dreamy violet'}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setLightboxOpen(true)}
                          aria-label="Enlarge photo"
                          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/70 text-white/90 backdrop-blur-sm transition hover:bg-slate-900"
                        >
                          <Maximize2 className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center px-6 text-center text-white/75">
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                          <Camera className="h-6 w-6 text-pink-300" />
                        </div>
                        <p className="font-serif text-lg font-semibold text-sand-100">
                          Photo Placeholder
                        </p>
                        <p className="mt-1 text-xs text-white/60 max-w-xs">
                          Add an image file at{' '}
                          <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">
                            public{currentPhoto.src}
                          </code>{' '}
                          and edit its caption in{' '}
                          <code className="rounded bg-white/10 px-1.5 py-0.5 text-amber-200">
                            src/data/anniversary.ts
                          </code>
                          .
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={goNext}
                disabled={index === photos.length - 1}
                aria-label="Next photo"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Caption & Memory Description */}
            <div className="mt-3 text-center">
              {currentPhoto.dateLabel && (
                <span className="inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-200 mb-1">
                  {currentPhoto.dateLabel}
                </span>
              )}
              <h3 className="font-serif text-lg sm:text-xl font-semibold text-white">
                {currentPhoto.caption}
              </h3>
              {currentPhoto.description && (
                <p className="mt-1 text-xs sm:text-sm text-white/70 max-w-xl mx-auto">
                  {currentPhoto.description}
                </p>
              )}
            </div>
          </motion.div>

          {/* Enlarged Lightbox Overlay */}
          <AnimatePresence>
            {lightboxOpen && !isImageMissing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(false);
                }}
                className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4"
              >
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close enlarged photo"
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <X className="h-5 w-5" />
                </button>
                <motion.img
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  src={currentPhoto.src}
                  alt={currentPhoto.caption}
                  className={`memory-photo-image ${photoFilterClass} max-h-[80dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl`}
                />
                <p className="mt-3 font-serif text-lg text-sand-100 text-center">
                  {currentPhoto.caption}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
