"use client";

import { useRef, useState } from "react";

/** Client wrapper that adds mouse cursor drag-to-scroll when the track overflows horizontally. */
export function JournalSlider({
  className,
  ariaLabel,
  children,
}: {
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
    active: boolean;
  } | null>(null);
  const didDragRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const canScroll = (el: HTMLDivElement) => el.scrollWidth > el.clientWidth + 1;

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = trackRef.current;
    if (!el || !canScroll(el)) return;

    didDragRef.current = false;
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      active: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = trackRef.current;
    if (!state || !el || event.pointerId !== state.pointerId) return;

    const deltaX = event.clientX - state.startX;
    if (!state.active) {
      if (Math.abs(deltaX) < 5) return;
      state.active = true;
      didDragRef.current = true;
      setDragging(true);
      el.setPointerCapture(event.pointerId);
    }

    el.scrollLeft = state.startScrollLeft - deltaX;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    const el = trackRef.current;
    if (!state || event.pointerId !== state.pointerId) return;

    if (state.active && el && el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    dragStateRef.current = null;
    setDragging(false);

    if (didDragRef.current) {
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!didDragRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    didDragRef.current = false;
  };

  const handleDragStart = (event: React.DragEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (el && canScroll(el)) {
      event.preventDefault();
    }
  };

  return (
    <div
      ref={trackRef}
      className={className}
      role="region"
      aria-label={ariaLabel}
      data-dragging={dragging ? "true" : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={handleClickCapture}
      onDragStart={handleDragStart}
    >
      {children}
    </div>
  );
}
