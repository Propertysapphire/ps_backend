import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { listProjectImages } from '../../services/api';
import { useSwipeNavigation } from '../../hooks/useSwipeNavigation';
import {
  CARD_FALLBACK_IMAGE_URL,
  getThumbnailImageUrl,
} from '../../utils/imageUrl';

export const PropertyCarousel = ({
  images = [],
  projectName = 'Property',
  projectId = null,
  imageCount = null,
  location = '',
  category = '',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadedIndices, setLoadedIndices] = useState(() => new Set([0]));
  const [galleryUrls, setGalleryUrls] = useState(null);
  const isFetchingGalleryRef = useRef(false);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    setCurrentIndex(0);
    setLoadedIndices(new Set([0]));
    setGalleryUrls(null);
    isFetchingGalleryRef.current = false;
    return () => {
      abortControllerRef.current?.abort();
    };
  }, [images, projectId]);

  const resolvedImages = useMemo(() => {
    const merged = [];
    for (const url of images || []) {
      if (url && !merged.includes(url)) merged.push(url);
    }
    for (const url of galleryUrls || []) {
      if (url && !merged.includes(url)) merged.push(url);
    }
    return merged;
  }, [images, galleryUrls]);

  const totalImages = Math.max(
    resolvedImages.length,
    Number.isFinite(Number(imageCount)) ? Number(imageCount) : 0,
  );

  const safeIndex = totalImages > 0 && currentIndex < totalImages ? currentIndex : 0;

  const ensureGalleryLoaded = () => {
    if (
      !projectId ||
      galleryUrls !== null ||
      resolvedImages.length >= totalImages ||
      isFetchingGalleryRef.current
    ) {
      return;
    }

    isFetchingGalleryRef.current = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    listProjectImages(projectId, { signal: controller.signal })
      .then((items) => {
        if (controller.signal.aborted) return;
        const urls = (Array.isArray(items) ? items : [])
          .map((item) => item?.image)
          .filter(Boolean);
        setGalleryUrls(urls);
      })
      .catch(() => {
        // Keep cover image usable if gallery fetch fails or aborts
      })
      .finally(() => {
        isFetchingGalleryRef.current = false;
      });
  };

  const navigateTo = (nextIndex) => {
    if (nextIndex > 0) {
      ensureGalleryLoaded();
    }
    setCurrentIndex(nextIndex);
    setLoadedIndices((prev) => {
      if (prev.has(nextIndex)) return prev;
      const next = new Set(prev);
      next.add(nextIndex);
      return next;
    });
  };

  const goToPrev = () => {
    if (totalImages === 0) return;
    navigateTo((safeIndex - 1 + totalImages) % totalImages);
  };

  const goToNext = () => {
    if (totalImages === 0) return;
    navigateTo((safeIndex + 1) % totalImages);
  };

  const swipeHandlers = useSwipeNavigation({
    onPrev: goToPrev,
    onNext: goToNext,
    enabled: totalImages > 1,
  });

  if (totalImages === 0) {
    return (
      <div className="relative w-full h-64 bg-slate-800 rounded-t-2xl flex items-center justify-center text-slate-500">
        <ImageIcon className="w-8 h-8 opacity-40" />
      </div>
    );
  }

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    goToPrev();
  };

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    goToNext();
  };

  const handleDotClick = (e, index) => {
    e.preventDefault();
    e.stopPropagation();
    navigateTo(index);
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${projectName} image gallery`}
      tabIndex={totalImages > 1 ? 0 : undefined}
      {...swipeHandlers}
      className="relative w-full h-64 overflow-hidden rounded-t-2xl bg-slate-800 group select-none touch-pan-y focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
    >
      {/* Only mount the primary image initially; load additional slides on navigation */}
      {resolvedImages.map((imgUrl, idx) => {
        if (!loadedIndices.has(idx) && idx !== safeIndex) {
          return null;
        }
        return (
          <img
            key={idx}
            src={getThumbnailImageUrl(imgUrl, 800, 600)}
            alt={`${projectName}${category ? ` ${category}` : ''}${location ? ` in ${location}` : ''} - Photo ${idx + 1}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = CARD_FALLBACK_IMAGE_URL;
            }}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
              idx === safeIndex
                ? 'opacity-100 scale-100 z-0'
                : 'opacity-0 scale-95 pointer-events-none'
            }`}
          />
        );
      })}

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

      {/* Navigation Arrows */}
      {totalImages > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Image"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-slate-900/60 backdrop-blur-sm text-white flex items-center justify-center opacity-90 sm:opacity-80 sm:group-hover:opacity-100 hover:bg-[#C6A15B] hover:text-[#102B50] transition-all cursor-pointer shadow-md"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Image"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-slate-900/60 backdrop-blur-sm text-white flex items-center justify-center opacity-90 sm:opacity-80 sm:group-hover:opacity-100 hover:bg-[#C6A15B] hover:text-[#102B50] transition-all cursor-pointer shadow-md"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Active Dots Indicator */}
      {totalImages > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-sm">
          {Array.from({ length: totalImages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => handleDotClick(e, idx)}
              aria-label={`Jump to photo ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === safeIndex ? 'w-5 bg-[#C6A15B]' : 'w-1.5 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}

      {/* Photo Counter Badge */}
      <div className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[11px] font-semibold text-white flex items-center gap-1">
        <ImageIcon className="w-3 h-3 text-[#C6A15B]" />
        <span>
          {safeIndex + 1}/{totalImages}
        </span>
      </div>
    </div>
  );
};

export default PropertyCarousel;
