"use client";

import { useEffect, useRef } from "react";

type Vec = { x: number; y: number; z: number };

function makeSphere(count: number): Vec[] {
  const pts: Vec[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
  }
  return pts;
}

function makeParallel(latDeg: number, steps = 72): Vec[] {
  const lat = (latDeg * Math.PI) / 180;
  const y = Math.sin(lat);
  const r = Math.cos(lat);
  const pts: Vec[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
  }
  return pts;
}

function makeMeridian(lonDeg: number, steps = 48): Vec[] {
  const lon = (lonDeg * Math.PI) / 180;
  const pts: Vec[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const u = -Math.PI / 2 + (i / steps) * Math.PI;
    pts.push({
      x: Math.cos(u) * Math.cos(lon),
      y: Math.sin(u),
      z: Math.cos(u) * Math.sin(lon),
    });
  }
  return pts;
}

/**
 * "Núcleo" holográfico dibujado en canvas: esfera de partículas + retícula
 * planetaria + anillos orbitales, con glow cian/azul. Se inclina suavemente
 * siguiendo el puntero del hero. Decorativo, ligero y sin dependencias.
 */
export function HoloCore({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host = canvas.parentElement ?? canvas;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const points = makeSphere(500);
    const parallels = [-60, -30, 0, 30, 60].map((l) => makeParallel(l));
    const meridians = [0, 30, 60, 90, 120, 150].map((l) => makeMeridian(l));

    let isLight = document.documentElement.dataset.theme === "light";
    const palette = () =>
      isLight
        ? { cyan: [30, 58, 138] as const, blue: [29, 78, 216] as const }
        : { cyan: [29, 78, 216] as const, blue: [59, 130, 246] as const };
    const rgba = (c: readonly number[], a: number) =>
      `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let baseSpin = 0;
    let rotX = -0.32;
    let rotY = 0;
    let time = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let raf = 0;
    let last = 0;
    let running = false;
    let visible = true;

    const draw = (rx: number, ry: number) => {
      if (w <= 0 || h <= 0) return;

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.4;
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const pal = palette();

      const project = (x: number, y: number, z: number) => {
        const y1 = y * cosX - z * sinX;
        const z1 = y * sinX + z * cosX;
        const x2 = x * cosY + z1 * sinY;
        const z2 = -x * sinY + z1 * cosY;
        const depth = Math.max(0, Math.min(1, (z2 + 1) / 2));
        const scale = 0.75 + depth * 0.45;
        return { sx: cx + x2 * R * scale, sy: cy + y1 * R * scale, depth };
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

      const glow = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.5);
      glow.addColorStop(0, rgba(pal.cyan, isLight ? 0.1 : 0.22));
      glow.addColorStop(0.55, rgba(pal.blue, isLight ? 0.06 : 0.1));
      glow.addColorStop(1, rgba(pal.blue, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const rings = [
        { r: 1.18, tilt: 1.15, spin: time * 0.00022, col: pal.blue, a: isLight ? 0.28 : 0.4, wd: 1.2 },
        { r: 1.32, tilt: 0.5, spin: -time * 0.00016, col: pal.cyan, a: isLight ? 0.22 : 0.32, wd: 1 },
      ];

      for (const ring of rings) {
        const ct = Math.cos(ring.tilt);
        const st = Math.sin(ring.tilt);
        ctx.beginPath();
        const n = 96;
        for (let i = 0; i <= n; i += 1) {
          const a = (i / n) * Math.PI * 2 + ring.spin;
          const x = Math.cos(a) * ring.r;
          const z = Math.sin(a) * ring.r;
          const y2 = -z * st;
          const z2 = z * ct;
          const p = project(x, y2, z2);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = rgba(ring.col, ring.a);
        ctx.lineWidth = ring.wd;
        ctx.stroke();
      }

      ctx.lineWidth = 1;

      for (const par of parallels) {
        ctx.beginPath();
        par.forEach((pt, i) => {
          const p = project(pt.x, pt.y, pt.z);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.strokeStyle = rgba(pal.cyan, isLight ? 0.16 : 0.14);
        ctx.stroke();
      }

      for (const mer of meridians) {
        ctx.beginPath();
        mer.forEach((pt, i) => {
          const p = project(pt.x, pt.y, pt.z);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.strokeStyle = rgba(pal.blue, isLight ? 0.14 : 0.12);
        ctx.stroke();
      }

      for (const pt of points) {
        const p = project(pt.x, pt.y, pt.z);
        const alpha = 0.12 + p.depth * 0.82;
        const radius = 0.5 + p.depth * 1.7;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.cyan, alpha);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      draw(rotX, rotY);
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(48, now - last) : 16;
      last = now;
      time += dt;

      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      baseSpin += dt * 0.00018;
      rotY = baseSpin + pointerX * 0.5;
      const goalX = -0.32 + pointerY * 0.35;
      rotX += (goalX - rotX) * 0.06;

      draw(rotX, rotY);
      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (reduce || !visible || document.hidden) return;
      running = true;
      last = 0;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.85);
      const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.85);
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    };

    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) start();
          else stop();
        },
        { threshold: 0 },
      );
      io.observe(canvas);
    }

    const mo = new MutationObserver(() => {
      isLight = document.documentElement.dataset.theme === "light";
      if (!running) draw(rotX, rotY);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    resize();

    if (!reduce) {
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      start();
    }

    return () => {
      stop();
      ro.disconnect();
      io?.disconnect();
      mo.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
