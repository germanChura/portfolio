"use client";

import { useEffect, useRef } from "react";

/**
 * Capa decorativa de fondo estilo ciencia ficción:
 * campo de estrellas, rejilla en perspectiva y un halo que sigue al cursor.
 * Puramente decorativa (aria-hidden) y desactivada con "reduce motion".
 */
export function SciFiBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    if (reduce || coarse) return;

    let frame = 0;
    let lastPaint = 0;
    let targetX = 50;
    let targetY = 28;

    const paint = (now: number) => {
      frame = 0;
      if (now - lastPaint < 40) return;
      lastPaint = now;
      el.style.setProperty("--mx", `${targetX.toFixed(2)}%`);
      el.style.setProperty("--my", `${targetY.toFixed(2)}%`);
    };

    const onMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 100;
      targetY = (event.clientY / window.innerHeight) * 100;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="scifi-backdrop" ref={ref} aria-hidden="true">
      <div className="scifi-stars scifi-stars-a" />
      <div className="scifi-stars scifi-stars-b" />
      <div className="scifi-grid" />
      <div className="scifi-cursor" />
      <div className="scifi-vignette" />
    </div>
  );
}
