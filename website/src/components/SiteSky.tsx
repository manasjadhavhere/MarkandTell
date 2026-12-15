"use client";

import { useEffect, useRef } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const MOBILE_QUERY = "(max-width: 760px)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const TAU = Math.PI * 2;

function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Colorful particle palette matching the hero aesthetic:
// platinum, coral pink, indigo violet, coral red, lime green
const PARTICLE_COLORS = [
  "224, 234, 244", // platinum star
  "235, 145, 145", // coral pink
  "110, 120, 240", // indigo violet
  "230, 100, 100", // coral red
  "200, 236, 133", // lime green
] as const;

const PARTICLES = Array.from({ length: 380 }, (_, i) => {
  // ~45% colorful brand particles, ~55% platinum/silver stars
  const colorIdx =
    i % 11 === 0 ? 1 : i % 13 === 0 ? 2 : i % 17 === 0 ? 3 : i % 19 === 0 ? 4 : i % 5 === 0 ? (i % 4) + 1 : 0;
  const isHeroDot = colorIdx !== 0 && i % 4 === 0;
  return {
    x: noise(i + 101),
    y: noise(i + 709),
    phase: noise(i + 307) * TAU,
    speed: 0.35 + noise(i + 503) * 0.7,
    size: isHeroDot ? 1.4 + noise(i + 911) * 1.9 : 0.55 + 1.45 * noise(i + 911) ** 2,
    depth: 0.25 + noise(i + 1201) * 0.85,
    colorIdx,
    halo: isHeroDot,
  };
});

const EDGES: [number, number][] = [];
for (let i = 0; i < 120; i++) {
  for (let j = i + 1; j < 120; j++) {
    const dx = PARTICLES[i].x - PARTICLES[j].x;
    const dy = PARTICLES[i].y - PARTICLES[j].y;
    if (dx * dx + dy * dy < 0.0075) EDGES.push([i, j]);
  }
}

/**
 * Continuous cosmic hero background with colorful drifting particles and
 * constellation lines rendered behind every section of the entire website.
 */
export function SiteSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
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
    let elapsed = 0;
    let smoothScroll = window.scrollY || 0;
    let targetPx = 0;
    let targetPy = 0;
    let px = 0;
    let py = 0;
    let disposed = false;

    function draw(dt: number) {
      const k = 1 - Math.exp(-10 * dt);
      const ks = 1 - Math.exp(-14 * dt);
      px += (targetPx - px) * k;
      py += (targetPy - py) * k;
      smoothScroll += ((window.scrollY || 0) - smoothScroll) * ks;
      ctx!.clearRect(0, 0, width, height);

      const count = mobile.matches ? 210 : PARTICLES.length;
      const scrollShift = smoothScroll * 0.11;

      for (let i = 0; i < count; i++) {
        const s = PARTICLES[i];
        const a = s.phase + elapsed * 0.24 * s.speed;
        const x = (sx[i] = ((s.x * width + 16 * Math.sin(a) + px * s.depth) % width + width) % width);
        const rawY =
          s.y * height + 12 * Math.cos(a * 0.85 + s.phase) - scrollShift * s.depth + py * s.depth;
        const y = (sy[i] = ((rawY % height) + height) % height);
        const shine = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(a * 1.9));
        const rgb = PARTICLE_COLORS[s.colorIdx];

        if (s.halo) {
          ctx!.fillStyle = `rgba(${rgb}, ${shine * 0.16})`;
          ctx!.beginPath();
          ctx!.arc(x, y, s.size * 2.8, 0, TAU);
          ctx!.fill();
        }

        ctx!.fillStyle = `rgba(${rgb}, ${shine})`;
        ctx!.beginPath();
        ctx!.arc(x, y, s.size, 0, TAU);
        ctx!.fill();

        if (i % 33 === 0) {
          ctx!.strokeStyle = `rgba(${rgb}, ${shine * 0.44})`;
          ctx!.lineWidth = 0.7;
          ctx!.beginPath();
          ctx!.moveTo(x - 3.6, y);
          ctx!.lineTo(x + 3.6, y);
          ctx!.moveTo(x, y - 3.6);
          ctx!.lineTo(x, y + 3.6);
          ctx!.stroke();
        }
      }

      ctx!.lineWidth = 0.58;
      ctx!.strokeStyle = "rgba(184, 207, 225, 0.13)";
      ctx!.beginPath();
      for (const [a, b] of EDGES) {
        if (a >= count || b >= count) continue;
        if (Math.abs(sx[a] - sx[b]) > width * 0.32 || Math.abs(sy[a] - sy[b]) > height * 0.32) continue;
        ctx!.moveTo(sx[a], sy[a]);
        ctx!.lineTo(sx[b], sy[b]);
      }
      ctx!.stroke();
    }

    function tick(now: number) {
      frame = 0;
      if (disposed || document.hidden) return;
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016;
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

    function resize() {
      width = window.innerWidth || 1;
      height = window.innerHeight || 1;
      const dpr = Math.min(devicePixelRatio || 1, mobile.matches ? 1.35 : 1.6);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      smoothScroll = window.scrollY || 0;
      draw(0.016);
      wake();
    }

    const onScroll = () => {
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

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    reduced.addEventListener("change", resize);
    mobile.addEventListener("change", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      reduced.removeEventListener("change", resize);
      mobile.removeEventListener("change", resize);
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
        background:
          "radial-gradient(circle at 50% 42%, #151822 0%, #0e1015 44%, #0c0d0f 78%)",
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
}
