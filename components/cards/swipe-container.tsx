import { useRef, type PointerEvent, type ReactNode } from "react";
import clsx from "clsx";
import styles from "./cards.module.css";

export type SwipePhase = "leaving" | "arriving" | "tucking" | null;
const swipeThreshold = 70;

export function SwipeContainer({
  children, direction, enabled, phase, onSwipe, onMotionEnd,
}: {
  children: ReactNode;
  direction?: "forward" | "backward";
  enabled: boolean;
  phase: SwipePhase;
  onSwipe: () => void;
  onMotionEnd: () => void;
}) {
  const pointer = useRef<{ id: number; x: number; y: number; gutter: number } | null>(null);

  function clearDrag(element: HTMLElement) {
    element.removeAttribute("data-dragging");
    element.style.removeProperty("--drag");
    element.style.removeProperty("--drag-opacity");
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest("[data-card-actions]")) return;
    const root = event.currentTarget;
    const edge = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.5;
    if (event.clientX < edge || event.clientX > innerWidth - edge) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      gutter: Math.max(0, root.getBoundingClientRect().left - edge / 3),
    };
    root.setPointerCapture(event.pointerId);
    root.dataset.dragging = "";
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const distance = Math.max(0, start.x - event.clientX);
    const travel = Math.min(distance * Math.min(1, start.gutter / swipeThreshold), start.gutter);
    event.currentTarget.style.setProperty("--drag", `${-travel}px`);
    event.currentTarget.style.setProperty("--drag-opacity", String(1 - Math.min(distance / 110, 0.8)));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    const horizontal = start.x - event.clientX;
    const vertical = Math.abs(start.y - event.clientY);
    if (event.type === "pointerup" && horizontal > swipeThreshold && horizontal > vertical) {
      event.currentTarget.removeAttribute("data-dragging");
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) clearDrag(event.currentTarget);
      onSwipe();
      return;
    }
    clearDrag(event.currentTarget);
  }

  return (
    <div
      className={clsx(styles.swipe, phase && styles[phase])}
      data-card-direction={phase ? direction : undefined}
      data-card-motion={phase ?? undefined}
      data-swipe-ready={enabled || undefined}
      inert={phase === "leaving" || phase === "tucking"}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || !phase) return;
        if (phase !== "arriving") clearDrag(event.currentTarget);
        onMotionEnd();
      }}
      onLostPointerCapture={finish}
      onPointerCancel={finish}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={finish}
    >
      {children}
    </div>
  );
}
