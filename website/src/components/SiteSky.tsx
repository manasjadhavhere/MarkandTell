"use client";

import { useEffect, useRef } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const MOBILE_QUERY = "(max-width: 1024px), (hover: none)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const TAU = Math.PI * 2;

function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const PARTICLE_FILL_DIM = [
  "rgba(224, 234, 244, 0.42)",
  "rgba(235, 145, 145, 0.48)",
  "rgba(110, 120, 240, 0.48)",
  "rgba(230, 100, 100, 0.48)",
  "rgba(200, 236, 133, 0.48)",
] as const;

const PARTICLE_FILL_BRIGHT = [
  "rgba(224, 234, 244, 0.85)",
  "rgba(235, 145, 145, 0.88)",
  "rgba(110, 120, 240, 0.88)",
  "rgba(230, 100, 100, 0.88)",
  "rgba(200, 236, 133, 0.88)",
] as const;

const PARTICLE_HALO_FILL = [
  "rgba(224, 234, 244, 0.12)",
  "rgba(235, 145, 145, 0.14)",
  "rgba(110, 120, 240, 0.14)",
  "rgba(230, 100, 100, 0.14)",
  "rgba(200, 236, 133, 0.14)",
] as const;

const PARTICLES = Array.from({ length: 260 }, (_, i) => {
  const colorIdx =
    i % 11 === 0 ? 1 : i % 13 === 0 ? 2 : i % 17 === 0 ? 3 : i % 19 === 0 ? 4 : i % 5 === 0 ? (i % 4) + 1 : 0;
  const isHeroDot = colorIdx !== 0 && i % 4 === 0;
  return {
    x: noise(i + 101),
    y: noise(i + 709),
    phase: noise(i + 307) * TAU,
    speed: 0.35 + noise(i + 503) * 0.7,
    size: isHeroDot ? 1.4 + noise(i + 911) * 1.8 : 0.65 + 1.35 * noise(i + 911) ** 2,
    depth: 0.25 + noise(i + 1201) * 0.85,
    colorIdx,
    halo: isHeroDot,
  };
});

const EDGES: [number, number][] = [];
for (let i = 0; i < 96; i++) {
  for (let j = i + 1; j < 96; j++) {
    const dx = PARTICLES[i].x - PARTICLES[j].x;
    const dy = PARTICLES[i].y - PARTICLES[j].y;
    if (dx * dx + dy * dy < 0.0085) EDGES.push([i, j]);
  }
}

/**
 * High-performance batched cosmic background:
 * Groups all particles by color bucket into batched Path2D geometry (~14 draw calls
 * per frame instead of ~450 individual arc/fill calls) with adaptive frame pacing
 * on mobile & idle states.
 */
export function SiteSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduced = matchMedia(REDUCED_QUERY);
    const mobile = matchMedia(MOBILE_QUERY);
    const finePointer = matchMedia(FINE_POINTER_QUERY);
    const sx = new Float32Array(PARTICLES.length);
    const sy = new Float32Array(PARTICLES.length);

    let width = 1;
    let height = 1;
    let frame = 0;
    let lastFrame = 0;
    let lastScrollTime = 0;
    let elapsed = 0;
    let smoothScroll = window.scrollY || 0;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;
    let bgGrad: CanvasGradient | null = null;
    let disposed = false;

    function draw(dt: number) {
      const k = 1 - Math.exp(-10 * dt);
      const ks = 1 - Math.exp(-14 * dt);
      px += (targetPx - px) * k;
      py += (targetPy - py) * k;
      smoothScroll += ((window.scrollY || 0) - smoothScroll) * ks;

      ctx!.fillStyle = bgGrad || "#0c0d0f";
      ctx!.fillRect(0, 0, width, height);

      const isMob = mobile.matches;
      const count = isMob ? 72 : PARTICLES.length;
      const edgeLimit = isMob ? 52 : 96;
      const scrollShift = smoothScroll * 0.11;

      const dimBuckets = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const brightBuckets = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const haloBuckets = isMob ? null : [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const sparkles = new Path2D();

      for (let i = 0; i < count; i++) {
        const s = PARTICLES[i];
        const a = s.phase + elapsed * 0.24 * s.speed;
        const x = (sx[i] = ((s.x * width + 16 * Math.sin(a) + px * s.depth) % width + width) % width);
        const rawY =
          s.y * height + 12 * Math.cos(a * 0.85 + s.phase) - scrollShift * s.depth + py * s.depth;
        const y = (sy[i] = ((rawY % height) + height) % height);
        const bright = Math.sin(a * 1.9) > 0;
        const r = s.size * 0.95;

        if (haloBuckets && s.halo) {
          const hr = s.size * 2.8;
          haloBuckets[s.colorIdx].moveTo(x + hr, y);
          haloBuckets[s.colorIdx].arc(x, y, hr, 0, TAU);
        }

        const bucket = bright ? brightBuckets[s.colorIdx] : dimBuckets[s.colorIdx];
        bucket.moveTo(x + r, y);
        bucket.arc(x, y, r, 0, TAU);

        if (!isMob && i % 36 === 0 && bright) {
          sparkles.moveTo(x - 3.4, y);
          sparkles.lineTo(x + 3.4, y);
          sparkles.moveTo(x, y - 3.4);
          sparkles.lineTo(x, y + 3.4);
        }
      }

      if (haloBuckets) {
        for (let c = 1; c < 5; c++) {
          ctx!.fillStyle = PARTICLE_HALO_FILL[c];
          ctx!.fill(haloBuckets[c]);
        }
      }
      for (let c = 0; c < 5; c++) {
        ctx!.fillStyle = PARTICLE_FILL_DIM[c];
        ctx!.fill(dimBuckets[c]);
        ctx!.fillStyle = PARTICLE_FILL_BRIGHT[c];
        ctx!.fill(brightBuckets[c]);
      }

      if (!isMob) {
        ctx!.strokeStyle = "rgba(224, 234, 244, 0.34)";
        ctx!.lineWidth = 0.7;
        ctx!.stroke(sparkles);
      }

      ctx!.lineWidth = 0.58;
      ctx!.strokeStyle = "rgba(184, 207, 225, 0.13)";
      ctx!.beginPath();
      for (const [a, b] of EDGES) {
        if (a >= edgeLimit || b >= edgeLimit) continue;
        if (Math.abs(sx[a] - sx[b]) > width * 0.32 || Math.abs(sy[a] - sy[b]) > height * 0.32) continue;
        ctx!.moveTo(sx[a], sy[a]);
        ctx!.lineTo(sx[b], sy[b]);
      }
      ctx!.stroke();
    }

    function tick(now: number) {
      frame = 0;
      if (disposed || document.hidden) return;
      if (document.documentElement.dataset.skyPaused === "true") {
        if (lastFrame && now - lastFrame < 140) {
          frame = requestAnimationFrame(tick);
          return;
        }
        lastFrame = now;
        frame = requestAnimationFrame(tick);
        return;
      }

      // Pause canvas redraws while actively scrolling on phones (retains painted stars with 0ms scroll CPU/GPU cost)
      if (mobile.matches && lastScrollTime && now - lastScrollTime < 140) {
        lastFrame = now;
        frame = requestAnimationFrame(tick);
        return;
      }

      const scrollDiff = Math.abs((window.scrollY || 0) - smoothScroll);
      // Keep mobile light (~20fps idle) instead of competing with 60/120Hz scroll choreography
      const minInterval = mobile.matches ? 48 : scrollDiff > 1.5 ? 16 : 24;
      if (lastFrame && now - lastFrame < minInterval) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.06) : 0.016;
      lastFrame = now;
      if (!reduced.matches) elapsed += dt;
      draw(dt);
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    }

    function wake() {
      if (!frame && !document.hidden && !disposed) {
        frame = requestAnimationFrame(tick);
      }
    }

    function resize(force = false) {
      const nextW = window.innerWidth || 1;
      const nextH = window.innerHeight || 1;
      // Ignore mobile browser URL-bar height-only resize storms during scroll
      if (!force && mobile.matches && Math.abs(nextW - width) < 2 && Math.abs(nextH - height) < 160) {
        return;
      }
      width = nextW;
      height = nextH;
      const dpr = Math.min(devicePixelRatio || 1, mobile.matches ? 1 : 1.35);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgGrad = ctx!.createRadialGradient(
        width * 0.5,
        height * 0.42,
        0,
        width * 0.5,
        height * 0.42,
        Math.max(width, height) * 0.78,
      );
      bgGrad.addColorStop(0, "#151822");
      bgGrad.addColorStop(0.56, "#0e1015");
      bgGrad.addColorStop(1, "#0c0d0f");

      smoothScroll = window.scrollY || 0;
      draw(0.016);
      wake();
    }

    const onResize = () => resize(false);
    const onMediaChange = () => resize(true);
    const onScroll = () => {
      lastScrollTime = performance.now();
      if (reduced.matches) {
        smoothScroll = window.scrollY || 0;
        draw(0.016);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches || reduced.matches) return;
      targetPx = -(event.clientX / (window.innerWidth || 1) - 0.5) * 24;
      targetPy = -(event.clientY / (window.innerHeight || 1) - 0.5) * 18;
    };
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
      wake();
    };

    resize(true);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    reduced.addEventListener("change", onMediaChange);
    mobile.addEventListener("change", onMediaChange);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      reduced.removeEventListener("change", onMediaChange);
      mobile.removeEventListener("change", onMediaChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      className="site-sky"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
}
