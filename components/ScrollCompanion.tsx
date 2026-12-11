"use client";

import { useEffect, useRef } from "react";

/**
 * Agujero negro con disco de acreción (Three.js):
 * - Horizonte de eventos oscuro con anillo de fotones brillante.
 * - Miles de partículas en espiral que caen hacia el horizonte (materia "tragada").
 * - Color según cercanía al horizonte: lejos = azul oscuro; cerca = azul brillante/blanco.
 * - Al hacer scroll gira más rápido; la cámara hace parallax con el cursor.
 * Decorativo (no captura el puntero).
 */
export function ScrollCompanion({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(max-width: 1200px)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed || !canvas) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let light = document.documentElement.dataset.theme === "light";

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(0, 0.35, 4.2);
      camera.lookAt(0, 0, 0);

      const INNER = 0.36;
      const OUTER = 1.5;

      // ===== Disco de acreción (partículas en espiral, color por cercanía) =====
      const N = 3200;
      const aAngle = new Float32Array(N);
      const aRate = new Float32Array(N);
      const aPhase = new Float32Array(N);
      const aOrbit = new Float32Array(N);
      const aHeight = new Float32Array(N);
      const aSize = new Float32Array(N);
      const positions = new Float32Array(N * 3);

      for (let i = 0; i < N; i += 1) {
        aAngle[i] = Math.random() * Math.PI * 2;
        aRate[i] = 0.015 + Math.random() * 0.045; // velocidad de caída (ciclos/s)
        aPhase[i] = Math.random();
        aOrbit[i] = 0.5 + Math.random() * 0.9;
        aHeight[i] = (Math.random() * 2 - 1) * 0.05;
        aSize[i] = 0.45 + Math.random() * 1.0;
      }

      const diskGeo = new THREE.BufferGeometry();
      diskGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      diskGeo.setAttribute("aAngle", new THREE.BufferAttribute(aAngle, 1));
      diskGeo.setAttribute("aRate", new THREE.BufferAttribute(aRate, 1));
      diskGeo.setAttribute("aPhase", new THREE.BufferAttribute(aPhase, 1));
      diskGeo.setAttribute("aOrbit", new THREE.BufferAttribute(aOrbit, 1));
      diskGeo.setAttribute("aHeight", new THREE.BufferAttribute(aHeight, 1));
      diskGeo.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));

      const outerColor = new THREE.Color(0x1e3a8a);
      const innerColor = new THREE.Color(0xdbeafe);

      const diskMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSpin: { value: 0 },
          uSize: { value: renderer.getPixelRatio() },
          uInner: { value: INNER },
          uOuter: { value: OUTER },
          uOuterColor: { value: outerColor },
          uInnerColor: { value: innerColor },
        },
        vertexShader: `
          uniform float uTime;
          uniform float uSpin;
          uniform float uSize;
          uniform float uInner;
          uniform float uOuter;
          uniform vec3 uOuterColor;
          uniform vec3 uInnerColor;
          attribute float aAngle;
          attribute float aRate;
          attribute float aPhase;
          attribute float aOrbit;
          attribute float aHeight;
          attribute float aSize;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float cycle = fract(uTime * aRate + aPhase);       // 0 = afuera, 1 = horizonte
            float r = mix(uInner, uOuter, 1.0 - cycle);
            float ang = aAngle + uTime * aOrbit * (1.0 + uSpin) + cycle * 9.0;
            float h = aHeight * (0.05 + 0.7 * (1.0 - cycle));
            vec3 p = vec3(cos(ang) * r, h, sin(ang) * r);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float close = cycle; // 0 = borde (entra), 1 = centro (horizonte)
            float dop = 0.5 + 0.5 * cos(ang - 1.2);
            vec3 base = mix(uOuterColor, uInnerColor, pow(close, 1.6));
            vColor = base * (0.55 + 0.9 * dop);
            vAlpha = (0.12 + 0.88 * close) * (0.5 + 0.8 * dop);
            gl_PointSize = aSize * uSize * (0.45 + 1.8 * close) * (18.0 / -mv.z);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float d = length(c);
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.08, d);
            gl_FragColor = vec4(vColor, a * vAlpha);
          }
        `,
      });

      const disk = new THREE.Points(diskGeo, diskMat);
      disk.frustumCulled = false;
      const diskGroup = new THREE.Group();
      diskGroup.rotation.set(0.34, 0, -0.22);
      diskGroup.add(disk);
      scene.add(diskGroup);

      // ===== Horizonte de eventos (esfera oscura) =====
      const horizonGeo = new THREE.SphereGeometry(0.34, 40, 40);
      const horizonMat = new THREE.MeshBasicMaterial({ color: 0x02040a });
      const horizon = new THREE.Mesh(horizonGeo, horizonMat);
      scene.add(horizon);

      const dotCanvas = document.createElement("canvas");
      dotCanvas.width = 64;
      dotCanvas.height = 64;
      const dctx = dotCanvas.getContext("2d");
      if (dctx) {
        const g = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.35, "rgba(210,230,255,0.9)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        dctx.fillStyle = g;
        dctx.beginPath();
        dctx.arc(32, 32, 32, 0, Math.PI * 2);
        dctx.fill();
      }
      const dotTexture = new THREE.CanvasTexture(dotCanvas);

      // Halo de lente gravitacional (luz curvada alrededor del agujero)
      const arcTopColor = new THREE.Color(0x9dc1ef);
      const arcBotColor = new THREE.Color(0x2563eb);
      const archGeo = new THREE.RingGeometry(0.3, 0.72, 96, 1);
      const arcMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uTop: { value: arcTopColor },
          uBot: { value: arcBotColor },
        },
        vertexShader: `
          varying vec2 vPos;
          void main() {
            vPos = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uTop;
          uniform vec3 uBot;
          varying vec2 vPos;
          void main() {
            float r = length(vPos);
            float ang = atan(vPos.y, vPos.x);
            float rad = smoothstep(0.35, 0.39, r) * (1.0 - smoothstep(0.44, 0.50, r));
            float topM = smoothstep(-0.15, 0.15, sin(ang));
            float bright = rad * topM;
            float shimmer = 0.82 + 0.18 * sin(uTime * 7.0 + ang * 6.0 + r * 10.0);
            float a = bright * shimmer;
            if (a < 0.01) discard;
            gl_FragColor = vec4(uTop * (0.85 + 0.5 * shimmer), a * 0.9);
          }
        `,
      });
      const arch = new THREE.Mesh(archGeo, arcMat);
      scene.add(arch);

      // Neblina suave alrededor del eje (arriba y abajo)
      const hazeTopMat = new THREE.SpriteMaterial({
        map: dotTexture,
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const hazeTop = new THREE.Sprite(hazeTopMat);
      hazeTop.position.set(0, 0.5, -0.2);
      hazeTop.scale.set(1.7, 0.6, 1);
      scene.add(hazeTop);

      const hazeBottomMat = new THREE.SpriteMaterial({
        map: dotTexture,
        color: 0x1e40af,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const hazeBottom = new THREE.Sprite(hazeBottomMat);
      hazeBottom.position.set(0, -0.5, -0.2);
      hazeBottom.scale.set(1.5, 0.5, 1);
      scene.add(hazeBottom);

      const applyTheme = () => {
        light = document.documentElement.dataset.theme === "light";
        if (light) {
          outerColor.setHex(0x1e3a8a);
          innerColor.setHex(0xbfdbfe);
          diskMat.blending = THREE.NormalBlending;
          arcTopColor.setHex(0x2f63b3);
          arcBotColor.setHex(0x234a85);
          arcMat.blending = THREE.NormalBlending;
          hazeTopMat.color.setHex(0x2f63b3);
          hazeTopMat.opacity = 0.1;
          hazeTopMat.blending = THREE.NormalBlending;
          hazeBottomMat.color.setHex(0x234a85);
          hazeBottomMat.opacity = 0.06;
          hazeBottomMat.blending = THREE.NormalBlending;
        } else {
          outerColor.setHex(0x274e94);
          innerColor.setHex(0xbfdbfe);
          diskMat.blending = THREE.AdditiveBlending;
          arcTopColor.setHex(0x9dc1ef);
          arcBotColor.setHex(0x3f6dc0);
          arcMat.blending = THREE.AdditiveBlending;
          hazeTopMat.color.setHex(0x6f9be0);
          hazeTopMat.opacity = 0.14;
          hazeTopMat.blending = THREE.AdditiveBlending;
          hazeBottomMat.color.setHex(0x2f5aa8);
          hazeBottomMat.opacity = 0.08;
          hazeBottomMat.blending = THREE.AdditiveBlending;
        }
        diskMat.needsUpdate = true;
        arcMat.needsUpdate = true;
      };
      applyTheme();

      // ===== Animación =====
      let w = 0;
      let h = 0;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        w = rect.width;
        h = rect.height;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
      };

      let time = 0;
      let energy = 0;
      let pointerX = 0;
      let pointerY = 0;
      let camX = 0;
      let camY = 0.35;
      let last = 0;
      let lastScroll = window.scrollY;
      let running = false;

      const render = () => {
        const t = time * 0.001;
        diskMat.uniforms.uTime.value = t;
        diskMat.uniforms.uSpin.value = energy * 2.6;
        diskMat.uniforms.uSize.value = renderer.getPixelRatio();

        camX += (pointerX * 0.5 - camX) * 0.06;
        camY += (0.35 + pointerY * 0.35 - camY) * 0.06;
        camera.position.set(camX, camY, 4.2);
        camera.lookAt(0, 0, 0);

        const hp = 1 + Math.sin(t * 1.6) * 0.05 + energy * 0.08;
        hazeTop.scale.set(1.7 * hp, 0.6 * hp, 1);
        hazeBottom.scale.set(1.5 * (2 - hp), 0.5 * (2 - hp), 1);
        arcMat.uniforms.uTime.value = t;

        renderer.render(scene, camera);
      };

      let inView = true;
      const frame = (now: number) => {
        const dt = last ? Math.min(48, now - last) : 16;
        last = now;
        time += dt;
        energy *= 0.96;
        render();
        if (running) raf = requestAnimationFrame(frame);
      };

      const start = () => {
        if (reduce || document.hidden || !inView || running) return;
        running = true;
        last = 0;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(raf);
      };

      const onScroll = () => {
        const y = window.scrollY;
        const delta = y - lastScroll;
        lastScroll = y;
        energy = Math.min(1, energy + Math.abs(delta) * 0.02);
      };
      const onPointer = (event: PointerEvent) => {
        pointerX = (event.clientX / window.innerWidth) * 2 - 1;
        pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      };
      const onVisibility = () => {
        if (document.hidden) stop();
        else start();
      };

      const mo = new MutationObserver(() => {
        applyTheme();
        if (!running) render();
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      let io: IntersectionObserver | null = null;
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(
          (entries) => {
            inView = entries[0]?.isIntersecting ?? true;
            if (inView) start();
            else stop();
          },
          { threshold: 0 },
        );
        io.observe(canvas);
      }

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);

      if (reduce) render();
      else start();

      cleanup = () => {
        stop();
        ro.disconnect();
        io?.disconnect();
        mo.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointer);
        document.removeEventListener("visibilitychange", onVisibility);
        diskGeo.dispose();
        diskMat.dispose();
        horizonGeo.dispose();
        horizonMat.dispose();
        archGeo.dispose();
        arcMat.dispose();
        hazeTopMat.dispose();
        hazeBottomMat.dispose();
        dotTexture.dispose();
        renderer.dispose();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
