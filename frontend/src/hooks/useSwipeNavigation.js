import { useCallback, useRef } from 'react';

const SWIPE_THRESHOLD_PX = 40;
const DRAG_INTENT_PX = 10;

/**
 * Reusable hook for horizontal touch swipe, desktop mouse drag, and ArrowLeft/ArrowRight
 * keyboard navigation without interfering with vertical page scrolling.
 */
export function useSwipeNavigation({ onPrev, onNext, enabled = true }) {
  const touchStartRef = useRef(null);
  const mouseStartRef = useRef(null);
  const didSwipeRef = useRef(false);

  const onTouchStart = useCallback(
    (e) => {
      if (!enabled || e.touches.length !== 1) return;
      const touch = e.touches[0];
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      didSwipeRef.current = false;
    },
    [enabled],
  );

  const onTouchMove = useCallback(
    (e) => {
      if (!enabled || !touchStartRef.current || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;

      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > DRAG_INTENT_PX) {
        didSwipeRef.current = true;
      }
    },
    [enabled],
  );

  const onTouchEnd = useCallback(
    (e) => {
      if (!enabled || !touchStartRef.current) return;
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (
        Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
        Math.abs(deltaX) > Math.abs(deltaY)
      ) {
        didSwipeRef.current = true;
        if (deltaX < 0) {
          onNext?.();
        } else {
          onPrev?.();
        }
      }
    },
    [enabled, onNext, onPrev],
  );

  const onMouseDown = useCallback(
    (e) => {
      if (!enabled || e.button !== 0) return;
      if (e.target.closest('button, a')) return;
      mouseStartRef.current = { x: e.clientX, y: e.clientY };
      didSwipeRef.current = false;
    },
    [enabled],
  );

  const onMouseMove = useCallback(
    (e) => {
      if (!enabled || !mouseStartRef.current) return;
      const deltaX = e.clientX - mouseStartRef.current.x;
      const deltaY = e.clientY - mouseStartRef.current.y;
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > DRAG_INTENT_PX) {
        didSwipeRef.current = true;
      }
    },
    [enabled],
  );

  const finishMouseDrag = useCallback(
    (e) => {
      if (!enabled || !mouseStartRef.current) return;
      const deltaX = e.clientX - mouseStartRef.current.x;
      const deltaY = e.clientY - mouseStartRef.current.y;
      mouseStartRef.current = null;

      if (
        Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
        Math.abs(deltaX) > Math.abs(deltaY)
      ) {
        didSwipeRef.current = true;
        if (deltaX < 0) {
          onNext?.();
        } else {
          onPrev?.();
        }
      }
    },
    [enabled, onNext, onPrev],
  );

  const onClickCapture = useCallback((e) => {
    if (didSwipeRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didSwipeRef.current = false;
    }
  }, []);

  const onKeyDown = useCallback(
    (e) => {
      if (!enabled) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev?.();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext?.();
      }
    },
    [enabled, onNext, onPrev],
  );

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onMouseDown,
    onMouseMove,
    onMouseUp: finishMouseDrag,
    onMouseLeave: finishMouseDrag,
    onClickCapture,
    onKeyDown,
  };
}
