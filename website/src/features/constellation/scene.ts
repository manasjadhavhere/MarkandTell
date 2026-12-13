/**
 * 3D Constellation Portal Scene Renderer (homepage only).
 *
 * True 3D perspective projection (`FOV / z`):
 * - Seamless unified 100vh backdrop sitting behind both the top headline and
 *   the scroll-driven fly-through (zero horizontal seam).
 * - Deep 3D dotted tunnel (14 perspective rings along Z) + 650 volumetric 3D
 *   stars + subtle mouse-tilt camera parallax.
 * - One-by-one 3D emergence of the three MarkandTell triangle figures
 *   (01 Strategy -> 02 Storytelling -> 03 Design -> Connector), each flying
 *   forward along the Z-axis into focus with 3D particle clouds & depth beams.
 * - Clean fade-out & zoom-past of the three-person emblem BEFORE the centered
 *   "We Build. You Grow. They Notice." statement zooms out of the 3D center.
 */
import { EMBLEM_PATHS } from "./geometry";
import { MOBILE_QUERY, REDUCED_QUERY, computePinned, setHideNav, setRootState } from "./motionState";

export type SceneElements = {
  stage: HTMLElement;
  topHero: HTMLElement;
  track: HTMLElement;
  scene: HTMLElement;
  atlas: HTMLElement;
  canvas: HTMLCanvasElement;
  labels: HTMLElement[];
  statement: HTMLElement;
  scrollCue: HTMLElement | null;
  pause: HTMLButtonElement;
  drawnClass: string;
};

type Particle = {
  x: number;
  y: number;
  zOff: number;
  group: number;
  seed: number;
  angle: number;
  range: number;
  layer: number;
  thin: number;
};

const TAU = Math.PI * 2;
const FOV = 520;
const TUNNEL_DEPTH = 2200;
const RING_COUNT = 14;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

let cachedParticles: Particle[] | null = null;
function buildParticles(paths: Path2D[]) {
  if (cachedParticles) return cachedParticles;
  const stencil = document.createElement("canvas");
  stencil.width = 306;
  stencil.height = 240;
  const ink = stencil.getContext("2d", { willReadFrequently: true });
  if (!ink) return [];
  ink.scale(3, 3);
  paths.forEach((path, i) => {
    ink.fillStyle = `rgb(${(i + 1) * 40},0,0)`;
    ink.fill(path);
  });
  const pixels = ink.getImageData(0, 0, 306, 240).data;
  const particles: Particle[] = [];
  for (let row = 0; row < 109; row++) {
    for (let column = 0; column < 140; column++) {
      const seed = row * 140 + column;
      const x = (column + 0.15 + 0.7 * noise(seed + 1)) * 0.73;
      const y = (row + 0.15 + 0.7 * noise(seed + 2)) * 0.73;
      const offset = (Math.floor(y * 3) * 306 + Math.floor(x * 3)) * 4;
      if (pixels[offset + 3] < 150) continue;
      particles.push({
        x,
        y,
        zOff: (noise(seed + 8) - 0.5) * 140,
        group: Math.round(pixels[offset] / 40) - 1,
        seed: noise(seed + 3),
        angle: noise(seed + 4) * TAU,
        range: noise(seed + 5),
        layer: Math.floor(noise(seed + 6) * 4),
        thin: noise(seed + 7),
      });
    }
  }
  cachedParticles = particles;
  return particles;
}

// 3D volumetric star tunnel (spread in cylinder space around optical axis)
const stars3D = Array.from({ length: 580 }, (_, i) => {
  const angle = noise(i + 400) * TAU;
  const radius = 0.22 + Math.pow(noise(i + 900), 0.72) * 1.45;
  const z = 120 + noise(i + 1400) * (TUNNEL_DEPTH - 120);
  const tint = i % 9 === 0 ? 1 : i % 11 === 0 ? 2 : i % 13 === 0 ? 3 : 0;
  return {
    angle,
    radius,
    z,
    phase: noise(i + 600) * TAU,
    speed: 0.35 + noise(i + 2000) * 0.75,
    size: 0.75 + 1.55 * noise(i + 3000) ** 2,
    tint,
  };
});

// Local constellation threads between stars of similar depth
const starEdges: [number, number][] = [];
for (let i = 0; i < 140; i++) {
  for (let j = i + 1; j < 140; j++) {
    const dz = Math.abs(stars3D[i].z - stars3D[j].z);
    if (dz > 280) continue;
    const x1 = Math.cos(stars3D[i].angle) * stars3D[i].radius;
    const y1 = Math.sin(stars3D[i].angle) * stars3D[i].radius;
    const x2 = Math.cos(stars3D[j].angle) * stars3D[j].radius;
    const y2 = Math.sin(stars3D[j].angle) * stars3D[j].radius;
    if ((x1 - x2) ** 2 + (y1 - y2) ** 2 < 0.055) starEdges.push([i, j]);
  }
}

const VERTICES: [number, number][] = [
  [50.65, 18.0],
  [16.8, 60.5],
  [84.5, 60.5],
];

const RING_COLORS = [
  "235, 145, 145", // coral pink
  "90, 90, 225",   // indigo violet
  "230, 100, 100", // coral red
  "200, 236, 133", // lime green
];

export function startScene(el: SceneElements): (() => void) | null {
  const { stage, topHero, track, atlas, canvas, labels, statement, scrollCue, pause, drawnClass } = el;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof Path2D === "undefined") return null;

  const paths = EMBLEM_PATHS.map((d) => new Path2D(d));
  const particles = buildParticles(paths);
  if (!particles.length) return null;

  const motion = matchMedia(REDUCED_QUERY);
  const mobile = matchMedia(MOBILE_QUERY);
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

  const projX = new Float32Array(stars3D.length);
  const projY = new Float32Array(stars3D.length);
  const projVis = new Uint8Array(stars3D.length);

  let width = 1;
  let height = 1;
  let scale = 1;
  let originX = 0;
  let originY = 0;
  let centerX = 0;
  let centerY = 0;
  let openingShift = 0;
  let travel = 1;
  let start = 0;
  let journey = 0;
  let arrivals = [0, 0, 0];
  let joinProgress = 0;
  let emblemExit = 0;
  let pinned = false;
  let paused = false;
  let inView = true;
  let frame = 0;
  let lastFrame = 0;
  let elapsed = 0;
  let lastJourney = -1;
  let disposed = false;

  // Smooth 3D camera mouse parallax
  let targetCamX = 0;
  let targetCamY = 0;
  let camX = 0;
  let camY = 0;

  function updateStory() {
    journey = motion.matches || !pinned ? 0 : clamp((scrollY - start) / travel);

    // Hide navbar during the portal zoom sequence, bring it back right before cards
    if (pinned && !motion.matches) {
      setHideNav(journey > 0.08 && journey < 0.94);
    } else {
      setHideNav(false);
    }

    if (scrollCue) {
      const cueAlpha = pinned && !motion.matches ? clamp(1 - scrollY / 85) : 0;
      scrollCue.style.opacity = String(cueAlpha);
    }

    if (motion.matches || !pinned) {
      arrivals = [1, 1, 1];
      joinProgress = 1;
      emblemExit = 0;
      openingShift = 0;
      atlas.style.opacity = "1";
      atlas.style.transform = "";
      statement.style.opacity = "0";
      labels.forEach((tag) => {
        tag.style.opacity = "1";
        tag.style.transform = "";
        tag.style.filter = "";
      });
      return;
    }

    if (journey === lastJourney) return;
    lastJourney = journey;

    // On initial fold (journey = 0), center the 3D tunnel + emblem comfortably
    // below the top headline, then glide smoothly to exact center (0) by journey = 0.14.
    openingShift = (mobile.matches ? 0.11 : 0.135) * height * (1 - smooth(journey / 0.14));
    atlas.style.transform = `translate3d(0, ${openingShift.toFixed(1)}px, 0)`;

    // One-by-one 3D emergence of each person in the triangle (0.06 -> 0.62)
    arrivals = [
      smooth((journey - 0.06) / 0.17),
      smooth((journey - 0.22) / 0.17),
      smooth((journey - 0.38) / 0.17),
    ];
    joinProgress = smooth((journey - 0.52) / 0.12);

    // Emblem disperses fast into 3D blurred stardust (0.58 -> 0.71) BEFORE statement enters
    emblemExit = smooth((journey - 0.58) / 0.13);
    const emblemOpacity = 1 - smooth((journey - 0.62) / 0.08);
    atlas.style.opacity = String(clamp(emblemOpacity));

    const continuousApproach = 0.86 + 0.66 * smooth(journey / 0.62);
    const zoomPast = 1 + Math.pow(emblemExit, 1.4) * 1.45;
    const emblemScale = continuousApproach * zoomPast;

    // Vertex labels stay centered on their vertices and clear out quickly
    const labelOffsets: [number, number][] = [
      [0, -49],   // centered above Person 1 (Strategy)
      [-34, 48],  // centered below Person 2 (Storytelling)
      [34, 48],   // centered below Person 3 (Design)
    ];
    for (let i = 0; i < 3; i++) {
      const t = arrivals[i];
      const rem = 1 - t;
      const tag = labels[i];
      const labelAlpha = t * (1 - smooth((journey - 0.57) / 0.07));
      tag.style.opacity = String(clamp(labelAlpha));
      const [ox, oy] = labelOffsets[i];
      const spreadScale = Math.min(2.6, emblemScale);
      const dx = ox * scale * spreadScale + (i === 1 ? -emblemExit * 90 : i === 2 ? emblemExit * 90 : 0);
      const dy = oy * scale * spreadScale + (i === 0 ? -emblemExit * 65 : emblemExit * 55);
      const labelScale = 0.72 + 0.28 * t + emblemExit * 0.38;
      tag.style.transform = `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy - rem * 18).toFixed(1)}px), 0) scale(${labelScale.toFixed(3)})`;
      tag.style.filter = `blur(${(rem * 4 + emblemExit * 6).toFixed(1)}px)`;
    }

    // Beat 5 (0.69 -> 0.97): "We Build. You Grow. They Notice." arrives into crisp
    // focus, then rushes 3D past the camera out of the screen as it blurs out.
    const stmtIn = smooth((journey - 0.69) / 0.09);
    const stmtOut = smooth((journey - 0.85) / 0.12);
    const stmtOpacity = clamp(stmtIn * (1 - Math.pow(stmtOut, 1.15)));
    const stmtApproach = 0.22 + smooth((journey - 0.69) / 0.16) * 0.88;
    const stmtFlyOut = 1 + Math.pow(stmtOut, 1.85) * 2.5;
    const stmtScale = stmtApproach * stmtFlyOut;
    const stmtBlur = (1 - stmtIn) * 8 + Math.pow(stmtOut, 1.3) * 14;
    statement.style.opacity = String(stmtOpacity);
    statement.style.transform = `perspective(900px) translate3d(0, 0, ${(stmtOut * 220).toFixed(1)}px) scale(${stmtScale.toFixed(4)})`;
    statement.style.letterSpacing = `${(-0.04 + stmtOut * 0.09).toFixed(4)}em`;
    statement.style.filter = `blur(${stmtBlur.toFixed(2)}px)`;
  }

  function paint3DTunnelAndStars(time: number) {
    const cx = centerX + camX;
    const cy = centerY + openingShift + camY;
    const count = mobile.matches ? 260 : stars3D.length;
    const flyZ = motion.matches || !pinned ? 0 : Math.pow(journey, 1.15) * 2150;
    const baseScale = Math.min(width, height) * 0.42;
    // Keep volumetric 3D starfield & constellation threads alive from first paint
    // (0.68 at rest -> 1.0 full warp on scroll), fading cleanly before unpinning.
    const warpIn = motion.matches || !pinned ? 0.68 : 0.68 + 0.32 * smooth(journey / 0.10);
    const fadeTail = 1 - smooth((journey - 0.80) / 0.16);
    if (fadeTail <= 0.01) return;

    // 1. Deep 3D volumetric starfield with perspective streak trails on scroll
    if (warpIn > 0.01) {
      for (let i = 0; i < count; i++) {
        const s = stars3D[i];
        const ambientZ = time * 32 * s.speed;
        const rawZ = s.z - flyZ - ambientZ;
        const z = ((((rawZ - 60) % TUNNEL_DEPTH) + TUNNEL_DEPTH) % TUNNEL_DEPTH) + 60;

        const pScale = FOV / z;
        const theta = s.angle + time * 0.025 * (s.speed - 0.5) + journey * 0.35;
        const wx = Math.cos(theta) * s.radius * baseScale;
        const wy = Math.sin(theta) * s.radius * baseScale * 0.86;

        const x = cx + wx * pScale;
        const y = cy + wy * pScale;

        if (x < -40 || x > width + 40 || y < -40 || y > height + 40) {
          projVis[i] = 0;
          continue;
        }

        projX[i] = x;
        projY[i] = y;
        projVis[i] = 1;

        const depthFade = clamp((TUNNEL_DEPTH - z) / 550) * clamp((z - 60) / 140);
        const twinkle = 0.55 + 0.45 * Math.sin(s.phase + time * 2.1);
        const alpha = depthFade * twinkle * fadeTail * warpIn;
        if (alpha <= 0.02) continue;

        const r = Math.max(0.55, s.size * pScale * 1.15);
        if (s.tint === 1) ctx!.fillStyle = `rgba(235, 145, 145, ${alpha})`;
        else if (s.tint === 2) ctx!.fillStyle = `rgba(200, 236, 133, ${alpha})`;
        else if (s.tint === 3) ctx!.fillStyle = `rgba(130, 142, 245, ${alpha})`;
        else ctx!.fillStyle = `rgba(230, 238, 248, ${alpha})`;

        if (journey > 0.04 && z < 1100) {
          const prevScale = FOV / Math.min(TUNNEL_DEPTH, z + 55 * (0.4 + journey * 1.8));
          const px = cx + wx * prevScale;
          const py = cy + wy * prevScale;
          ctx!.strokeStyle = ctx!.fillStyle;
          ctx!.lineWidth = Math.min(2.4, r * 1.2);
          ctx!.beginPath();
          ctx!.moveTo(px, py);
          ctx!.lineTo(x, y);
          ctx!.stroke();
        } else {
          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, TAU);
          ctx!.fill();
        }
      }

      // 3D constellation edges
      ctx!.lineWidth = 0.75;
      ctx!.strokeStyle = `rgba(192, 214, 238, ${0.22 * fadeTail * warpIn})`;
      ctx!.beginPath();
      for (const [a, b] of starEdges) {
        if (a >= count || b >= count || !projVis[a] || !projVis[b]) continue;
        ctx!.moveTo(projX[a], projY[a]);
        ctx!.lineTo(projX[b], projY[b]);
      }
      ctx!.stroke();
    }

    // 2. 3D Perspective Dotted Tunnel Rings (14 rings receding into depth)
    const ringSpacing = TUNNEL_DEPTH / RING_COUNT;
    const breath = 1 + 0.025 * Math.sin(time * 1.1);
    const ringBaseRadius = Math.min(width, height) * 0.50 * breath;

    for (let rIdx = 0; rIdx < RING_COUNT; rIdx++) {
      const baseZ = (rIdx + 1) * ringSpacing;
      const rawZ = baseZ - flyZ - time * 26;
      const z = ((((rawZ - 70) % TUNNEL_DEPTH) + TUNNEL_DEPTH) % TUNNEL_DEPTH) + 70;
      const pScale = FOV / z;
      const radius = ringBaseRadius * pScale;

      if (radius < 12 || radius > Math.max(width, height) * 1.65) continue;

      const depthAlpha = clamp((TUNNEL_DEPTH - z) / 620) * clamp((z - 80) / 160);
      const alpha = depthAlpha * (0.58 + 0.18 * warpIn) * fadeTail;
      if (alpha <= 0.02) continue;

      const dots = 72;
      const rot = time * (rIdx % 2 === 0 ? 0.03 : -0.04) + rIdx * 0.14 + journey * 0.4;
      const dotR = Math.max(0.95, Math.min(3.5, 1.5 * pScale));
      const rgb = RING_COLORS[rIdx % RING_COLORS.length];

      ctx!.fillStyle = `rgba(${rgb}, ${alpha})`;
      for (let d = 0; d < dots; d++) {
        const theta = rot + (d / dots) * TAU;
        // Rounded-square ("squircle") portal contour echoing adsorb.io's 3D tunnel
        const squircle = 1 + 0.075 * Math.cos(4 * theta);
        const rx = cx + Math.cos(theta) * radius * squircle;
        const ry = cy + Math.sin(theta) * radius * squircle;
        ctx!.beginPath();
        ctx!.arc(rx, ry, dotR, 0, TAU);
        ctx!.fill();
      }
    }
  }

  const palette = ["#8994a0", "#b8c3ce", "#eb9191", "#ffffff"];

  function paint3DPeople(time: number) {
    // Crisp assembly, then fast 3D blurred particle dispersion (0.58 -> 0.71)
    const disperse = motion.matches || !pinned ? 0 : smooth((journey - 0.58) / 0.13);
    const particleAlpha = clamp(1 - smooth((journey - 0.62) / 0.10));
    if (particleAlpha <= 0.01) return;

    const assembly = [...arrivals, joinProgress];
    const glow = 0.5 + 0.5 * Math.sin(time * 1.25);
    const thinned = mobile.matches;
    const contourFade = motion.matches || !pinned ? 1 : 1 - smooth((journey - 0.57) / 0.06);

    const approachScale = motion.matches || !pinned ? 1 : 0.86 + 0.66 * smooth(journey / 0.62);
    const zoomPast = 1 + Math.pow(disperse, 1.4) * 1.45;
    const totalScale = approachScale * zoomPast;

    // 3D parallax offset tied to cursor position
    const px = camX * 0.45;
    const py = camY * 0.45;

    ctx!.save();
    ctx!.translate(originX + px, originY + openingShift + py);
    ctx!.scale(scale, scale);
    ctx!.translate(50.65, 39.6);
    ctx!.scale(totalScale, totalScale);
    ctx!.translate(-50.65, -39.6);

    // 3D triangle connection beams & solid contours dissolve first (0.59 -> 0.68)
    // so the emblem visibly breaks apart into pure dispersing particles.
    if (contourFade > 0.01) {
      ctx!.save();
      ctx!.globalAlpha = contourFade;

      const leg12 = Math.max(0.32, arrivals[1]);
      const leg23 = Math.max(0.32, arrivals[2]);
      const leg31 = Math.max(0.32, Math.min(arrivals[0], arrivals[2]));
      const drawLeg = (from: [number, number], to: [number, number], amt: number) => {
        if (amt <= 0.02) return;
        ctx!.beginPath();
        ctx!.moveTo(from[0], from[1]);
        ctx!.lineTo(from[0] + (to[0] - from[0]) * amt, from[1] + (to[1] - from[1]) * amt);
        ctx!.strokeStyle = `rgba(200, 235, 135, ${0.18 + 0.34 * amt})`;
        ctx!.lineWidth = 0.9 / scale;
        ctx!.stroke();
      };
      drawLeg(VERTICES[0], VERTICES[1], leg12);
      drawLeg(VERTICES[1], VERTICES[2], leg23);
      drawLeg(VERTICES[2], VERTICES[0], leg31);

      for (let i = 0; i < 4; i++) {
        const t = assembly[i];
        const zDepth = (1 - t) * 460;
        const personPerspective = FOV / (FOV + zDepth);

        ctx!.save();
        const pivot = i < 3 ? VERTICES[i] : [50.65, 53.0];
        ctx!.translate(pivot[0], pivot[1]);
        ctx!.scale(personPerspective, personPerspective);
        ctx!.translate(-pivot[0], -pivot[1]);

        if (i < 3) {
          const haloVis = 0.36 + 0.64 * t;
          const haloR = (10.5 + 8 * (1 - t) + 1.6 * glow) * (0.9 + 0.1 * t);
          ctx!.beginPath();
          ctx!.ellipse(pivot[0], pivot[1], haloR, haloR * 0.88, 0, 0, TAU);
          ctx!.strokeStyle =
            i === 0
              ? `rgba(235, 145, 145, ${0.46 * haloVis})`
              : i === 1
                ? `rgba(90, 90, 225, ${0.48 * haloVis})`
                : `rgba(200, 236, 133, ${0.46 * haloVis})`;
          ctx!.lineWidth = 0.9 / scale;
          ctx!.stroke();
        }

        ctx!.save();
        ctx!.translate(0.7, 1.1);
        ctx!.strokeStyle = `rgba(90, 90, 225, ${0.18 + 0.16 * t})`;
        ctx!.lineWidth = 1.2 / scale;
        ctx!.stroke(paths[i]);
        ctx!.restore();

        ctx!.fillStyle = `rgba(220, 228, 240, ${0.045 + 0.15 * t})`;
        ctx!.fill(paths[i]);
        ctx!.strokeStyle = `rgba(240, 244, 252, ${0.24 + 0.44 * t + glow * 0.06})`;
        ctx!.lineWidth = (0.95 + 0.45 * t) / scale;
        ctx!.stroke(paths[i]);
        ctx!.restore();
      }
      ctx!.restore();
    }

    // 3D volumetric particle swarm: rich & visible at rest, locking sharp per person on scroll
    ctx!.globalAlpha = particleAlpha;
    const dots = palette.map(() => new Path2D());
    const drift = Math.sin(time * 0.35);
    const sway = Math.cos(time * 0.29);
    const disperseCurve = Math.pow(disperse, 1.3);
    for (const p of particles) {
      if (thinned && p.thin > 0.6) continue;
      const t = assembly[p.group];
      const loose = 1 - t;
      const breath = Math.sin(t * Math.PI);
      const pz = loose * p.zOff * 0.65 - disperseCurve * (180 + 280 * p.seed);
      const pPersp = FOV / Math.max(90, FOV + pz + loose * 90);

      const orbit = p.angle + time * (0.14 + 0.06 * p.seed) + t * 0.95 + disperseCurve * (1.3 + 1.5 * p.seed);
      const cloud = p.group === 0 ? 1.2 + 16 * p.range ** 1.5 : 2.2 + 26 * p.range ** 1.4;
      const disperseBurst = disperseCurve * (16 + 76 * p.range);
      const rad = loose * cloud * (1 + 0.12 * drift) + disperseBurst + 0.55 + 1.0 * p.seed + breath * 2.0;

      const dxC = p.x - 50.65;
      const dyC = p.y - 39.6;
      const radialExpand = 1 + disperseCurve * (1.0 + 1.55 * p.range);
      const x = 50.65 + (dxC * radialExpand + Math.cos(orbit) * rad + 0.22 * sway) * pPersp;
      const y = 39.6 + (dyC * radialExpand + Math.sin(orbit) * rad * 0.77 + 0.18 * drift) * pPersp;
      const size =
        (0.32 + 0.44 * p.seed) *
        pPersp *
        (0.86 + 0.30 * t + 0.16 * Math.sin(time * 1.4 + p.angle)) *
        (1 - disperseCurve * 0.25) *
        (thinned ? 1.3 : 1);
      if (size > 0.04) dots[p.layer].rect(x, y, size, size);
    }
    dots.forEach((path, i) => {
      ctx!.fillStyle = palette[i];
      ctx!.fill(path);
    });
    ctx!.restore();
  }

  function render() {
    camX += (targetCamX - camX) * 0.08;
    camY += (targetCamY - camY) * 0.08;
    updateStory();
    ctx!.clearRect(0, 0, width, height);
    ctx!.save();
    paint3DTunnelAndStars(elapsed);
    paint3DPeople(elapsed);
    ctx!.restore();
  }

  function tick(now: number) {
    frame = 0;
    if (disposed || !inView || document.hidden) return;
    const live = !paused && !motion.matches;
    if (!lastFrame || now - lastFrame >= 24 || !live) {
      if (live && lastFrame) elapsed += Math.min(now - lastFrame, 70) / 1000;
      lastFrame = now;
      render();
    }
    if (live) frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame && inView && !document.hidden && !disposed) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const viewport = document.documentElement.clientHeight;
    pinned = computePinned(viewport, motion.matches, mobile.matches);
    const heroHeight = topHero.offsetHeight;
    const stageHeight = viewport;
    const extension = mobile.matches ? viewport * 2.1 : viewport * 2.9;
    track.style.setProperty("--hero-h", `${heroHeight}px`);
    track.style.setProperty("--stage", `${stageHeight}px`);
    track.style.setProperty("--travel", `${extension}px`);
    setRootState(pinned);

    const rect = canvas.getBoundingClientRect();
    atlas.style.transform = "";
    const box = atlas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, mobile.matches ? 1.5 : 1.75);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    scale = box.width / 140;
    originX = box.left - rect.left + (box.width - 101.3 * scale) / 2;
    originY = box.top - rect.top + (box.height - 79.2 * scale) / 2;
    centerX = box.left - rect.left + box.width / 2;
    centerY = box.top - rect.top + box.height / 2;

    start = track.getBoundingClientRect().top + scrollY;
    travel = extension;
    lastJourney = -1;
    pause.hidden = motion.matches;
    render();
    atlas.classList.add(drawnClass);
    wake();
  }

  const onPause = () => {
    paused = !paused;
    pause.setAttribute("aria-pressed", String(paused));
    const label = paused ? "Resume ambient motion" : "Pause ambient motion";
    pause.title = label;
    pause.setAttribute("aria-label", label);
    lastFrame = 0;
    wake();
  };
  const onScroll = () => {
    if (!pinned || motion.matches) return;
    wake();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!finePointer.matches || motion.matches || paused) return;
    const nx = event.clientX / (window.innerWidth || 1) - 0.5;
    const ny = event.clientY / (window.innerHeight || 1) - 0.5;
    targetCamX = -nx * 36;
    targetCamY = -ny * 26;
  };
  const onVisibility = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    wake();
  };

  let observer: IntersectionObserver | null = null;
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      lastFrame = 0;
      wake();
    });
    observer.observe(stage);
  }

  pause.addEventListener("click", onPause);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", resize);
  motion.addEventListener("change", resize);
  mobile.addEventListener("change", resize);
  resize();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    pause.removeEventListener("click", onPause);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", resize);
    motion.removeEventListener("change", resize);
    mobile.removeEventListener("change", resize);
    setRootState(false);
    setHideNav(false);
    atlas.classList.remove(drawnClass);
    atlas.style.opacity = "";
    atlas.style.transform = "";
    statement.style.opacity = "";
    statement.style.transform = "";
    statement.style.letterSpacing = "";
    statement.style.filter = "";
    labels.forEach((tag) => {
      tag.style.opacity = "";
      tag.style.transform = "";
      tag.style.filter = "";
    });
  };
}
