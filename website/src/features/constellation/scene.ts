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
      const group = Math.round(pixels[offset] / 40) - 1;
      // Only generate grain particles for the three person figures (0, 1, 2), not the center Y-connector (3)
      if (group < 0 || group > 2) continue;
      particles.push({
        x,
        y,
        zOff: (noise(seed + 8) - 0.5) * 140,
        group,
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
  const { stage, topHero, track, atlas, canvas, labels, statement, scrollCue, drawnClass } = el;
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
  let smoothScroll = 0;
  let arrivals = [0, 0, 0];
  let joinProgress = 0;
  let emblemExit = 0;
  let pinned = false;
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

  function updateStory(dt: number) {
    const targetScroll = scrollY;
    if (motion.matches || !pinned) {
      smoothScroll = targetScroll;
      journey = 0;
    } else {
      const k = 1 - Math.exp(-16 * dt);
      const diff = targetScroll - smoothScroll;
      smoothScroll = Math.abs(diff) < 0.25 ? targetScroll : smoothScroll + diff * k;
      journey = clamp((smoothScroll - start) / travel);
    }

    // Hide navbar during the portal zoom sequence, bring it back right before cards
    if (pinned && !motion.matches) {
      setHideNav(journey > 0.08 && journey < 0.94);
    } else {
      setHideNav(false);
    }

    if (scrollCue) {
      const cueAlpha = pinned && !motion.matches ? clamp(1 - smoothScroll / 85) : 0;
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

    // On initial fold (journey = 0), center the 3D tunnel + emblem in the lower
    // half below the top headline, then glide smoothly to exact center (0) by journey = 0.14.
    openingShift = (mobile.matches ? 0.13 : 0.17) * height * (1 - smooth(journey / 0.14));
    atlas.style.transform = `translate3d(0, ${openingShift.toFixed(1)}px, 0)`;

    // One-by-one 3D emergence of each person in the triangle (0.06 -> 0.62)
    arrivals = [
      smooth((journey - 0.06) / 0.17),
      smooth((journey - 0.22) / 0.17),
      smooth((journey - 0.38) / 0.17),
    ];
    joinProgress = smooth((journey - 0.48) / 0.12);

    // Emblem disperses fast into 3D blurred stardust (0.58 -> 0.71) BEFORE statement enters
    emblemExit = smooth((journey - 0.58) / 0.13);
    const emblemOpacity = 1 - smooth((journey - 0.62) / 0.08);
    atlas.style.opacity = String(clamp(emblemOpacity));

    const continuousApproach = 0.95 + 0.56 * smooth(journey / 0.62);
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
      const labelAlpha = clamp(t * (1 - smooth((journey - 0.57) / 0.07)));
      if (labelAlpha <= 0.004) {
        if (tag.style.opacity !== "0") {
          tag.style.opacity = "0";
          tag.style.filter = "";
        }
        continue;
      }
      tag.style.opacity = labelAlpha.toFixed(3);
      const [ox, oy] = labelOffsets[i];
      const spreadScale = Math.min(2.6, emblemScale);
      const dx = ox * scale * spreadScale + (i === 1 ? -emblemExit * 90 : i === 2 ? emblemExit * 90 : 0);
      const dy = oy * scale * spreadScale + (i === 0 ? -emblemExit * 65 : emblemExit * 55);
      const labelScale = 0.72 + 0.28 * t + emblemExit * 0.38;
      tag.style.transform = `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy - rem * 18).toFixed(1)}px), 0) scale(${labelScale.toFixed(3)})`;
      const blurAmt = rem * 4 + emblemExit * 6;
      tag.style.filter = mobile.matches || blurAmt < 0.25 ? "" : `blur(${blurAmt.toFixed(1)}px)`;
    }

    // Beat 5 (0.69 -> 0.97): "We Build. You Grow. They Notice." arrives into crisp
    // focus, then rushes 3D past the camera out of the screen as it blurs out.
    const stmtIn = smooth((journey - 0.69) / 0.09);
    const stmtOut = smooth((journey - 0.85) / 0.12);
    const stmtOpacity = clamp(stmtIn * (1 - Math.pow(stmtOut, 1.15)));
    if (stmtOpacity <= 0.004) {
      if (statement.style.opacity !== "0") {
        statement.style.opacity = "0";
        statement.style.filter = "";
      }
    } else {
      const stmtApproach = 0.22 + smooth((journey - 0.69) / 0.16) * 0.88;
      const stmtFlyOut = 1 + Math.pow(stmtOut, 1.85) * 2.5;
      const stmtScale = stmtApproach * stmtFlyOut;
      const stmtScaleX = stmtScale * (1 + stmtOut * 0.07);
      const stmtBlur = (1 - stmtIn) * 8 + Math.pow(stmtOut, 1.3) * 14;
      statement.style.opacity = stmtOpacity.toFixed(3);
      statement.style.transform = `perspective(900px) translate3d(0, 0, ${(stmtOut * 220).toFixed(1)}px) scale(${stmtScaleX.toFixed(4)}, ${stmtScale.toFixed(4)})`;
      statement.style.filter = mobile.matches || stmtBlur < 0.3 ? "" : `blur(${stmtBlur.toFixed(2)}px)`;
    }
  }

  function paint3DTunnelAndStars(time: number) {
    const cx = centerX + camX;
    const cy = centerY + openingShift + camY;
    const isMob = mobile.matches;
    const count = isMob ? 170 : 380;
    const flyZ = motion.matches || !pinned ? 0 : Math.pow(journey, 1.15) * 2150;
    const baseScale = Math.min(width, height) * 0.42;
    const warpIn = motion.matches || !pinned ? 0 : smooth(journey / 0.10);
    const fadeTail = 1 - smooth((journey - 0.80) / 0.16);
    if (fadeTail <= 0.01) return;

    // 0. Flowing cosmic ribbon currents on landing (matching constellation.html), fading out as 3D warp engages
    const ribbonAlpha = (1 - smooth(journey / 0.22)) * fadeTail;
    if (ribbonAlpha > 0.01) {
      const ribbons = isMob ? 5 : 9;
      ctx!.lineWidth = 0.7;
      for (let j = 0; j < ribbons; j++) {
        const band = j / (ribbons - 1);
        ctx!.beginPath();
        for (let step = 0; step <= 48; step++) {
          const u = step / 48;
          const x = u * width;
          const y =
            height * (0.66 - 0.25 * u + 0.095 * Math.sin(u * 7 + band * 0.65 + time * 0.13)) +
            (band - 0.5) * (10 + height * 0.16 * Math.sin(u * 4.4 + time * 0.07) ** 2);
          if (step === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.strokeStyle = `rgba(173, 199, 218, ${((0.03 + 0.044 * band) * ribbonAlpha).toFixed(4)})`;
        ctx!.stroke();
      }
    }

    // 1. Batched 3D volumetric starfield with perspective streak trails on scroll (~4 draw calls instead of 580!)
    if (warpIn > 0.01) {
      const starDots = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const starStreaks = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const hasStreaks = journey > 0.04;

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
        if (depthFade <= 0.05) continue;

        const r = Math.max(0.7, s.size * pScale * 1.15);
        if (hasStreaks && z < 1100) {
          const prevScale = FOV / Math.min(TUNNEL_DEPTH, z + 55 * (0.4 + journey * 1.8));
          starStreaks[s.tint].moveTo(cx + wx * prevScale, cy + wy * prevScale);
          starStreaks[s.tint].lineTo(x, y);
        } else {
          starDots[s.tint].rect(x - r, y - r, r * 2, r * 2);
        }
      }

      const tintAlpha = (0.72 * fadeTail * warpIn).toFixed(3);
      const tintColors = [
        `rgba(230, 238, 248, ${tintAlpha})`,
        `rgba(235, 145, 145, ${tintAlpha})`,
        `rgba(200, 236, 133, ${tintAlpha})`,
        `rgba(130, 142, 245, ${tintAlpha})`,
      ];
      ctx!.lineWidth = 1.35;
      for (let t = 0; t < 4; t++) {
        ctx!.fillStyle = tintColors[t];
        ctx!.fill(starDots[t]);
        if (hasStreaks) {
          ctx!.strokeStyle = tintColors[t];
          ctx!.stroke(starStreaks[t]);
        }
      }

      // 3D constellation edges
      ctx!.lineWidth = 0.65;
      ctx!.strokeStyle = `rgba(184, 207, 225, ${0.15 * fadeTail * warpIn})`;
      ctx!.beginPath();
      for (const [a, b] of starEdges) {
        if (a >= count || b >= count || !projVis[a] || !projVis[b]) continue;
        ctx!.moveTo(projX[a], projY[a]);
        ctx!.lineTo(projX[b], projY[b]);
      }
      ctx!.stroke();
    }

    // 2. Batched 3D Perspective Dotted Tunnel Rings (1 fill() per ring instead of 64!)
    const ringCount = isMob ? 10 : RING_COUNT;
    const ringSpacing = TUNNEL_DEPTH / ringCount;
    const breath = 1 + 0.025 * Math.sin(time * 1.1);
    const ringBaseRadius = Math.min(width, height) * 0.48 * breath;
    const dots = isMob ? 40 : 56;

    for (let rIdx = 0; rIdx < ringCount; rIdx++) {
      const baseZ = (rIdx + 1) * ringSpacing;
      const rawZ = baseZ - flyZ - time * 26;
      const z = ((((rawZ - 70) % TUNNEL_DEPTH) + TUNNEL_DEPTH) % TUNNEL_DEPTH) + 70;
      const pScale = FOV / z;
      const radius = ringBaseRadius * pScale;

      if (radius < 12 || radius > Math.max(width, height) * 1.65) continue;

      const depthAlpha = clamp((TUNNEL_DEPTH - z) / 620) * clamp((z - 80) / 160);
      const alpha = depthAlpha * 0.48 * fadeTail;
      if (alpha <= 0.02) continue;

      const rot = time * (rIdx % 2 === 0 ? 0.03 : -0.04) + rIdx * 0.14 + journey * 0.4;
      const dotD = Math.max(1.3, Math.min(5.2, 2.3 * pScale));
      const halfD = dotD * 0.5;
      const rgb = RING_COLORS[rIdx % RING_COLORS.length];

      ctx!.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx!.beginPath();
      for (let d = 0; d < dots; d++) {
        const theta = rot + (d / dots) * TAU;
        const squircle = 1 + 0.075 * Math.cos(4 * theta);
        const rx = cx + Math.cos(theta) * radius * squircle;
        const ry = cy + Math.sin(theta) * radius * squircle;
        ctx!.rect(rx - halfD, ry - halfD, dotD, dotD);
      }
      ctx!.fill();
    }
  }

  const palette = ["#758591", "#a3b0bb", "#ccd8df", "#f7fbfd"];

  function paint3DPeople(time: number) {
    // Crisp assembly, then fast 3D blurred particle dispersion (0.58 -> 0.71)
    const disperse = motion.matches || !pinned ? 0 : smooth((journey - 0.58) / 0.13);
    const particleAlpha = clamp(1 - smooth((journey - 0.62) / 0.10));
    if (particleAlpha <= 0.01) return;

    const assembly = [...arrivals, joinProgress];
    const glow = 0.5 + 0.5 * Math.sin(time * 1.25);
    const thinned = mobile.matches;
    const contourFade = motion.matches || !pinned ? 1 : 1 - smooth((journey - 0.57) / 0.06);

    const approachScale = motion.matches || !pinned ? 1 : 0.95 + 0.56 * smooth(journey / 0.62);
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

      const leg12 = arrivals[1];
      const leg23 = arrivals[2];
      const leg31 = Math.min(arrivals[0], arrivals[2]);
      const drawLeg = (from: [number, number], to: [number, number], amt: number) => {
        if (amt <= 0.02) return;
        ctx!.beginPath();
        ctx!.moveTo(from[0], from[1]);
        ctx!.lineTo(from[0] + (to[0] - from[0]) * amt, from[1] + (to[1] - from[1]) * amt);
        ctx!.strokeStyle = `rgba(200, 235, 135, ${0.42 * amt})`;
        ctx!.lineWidth = 0.9 / scale;
        ctx!.stroke();
      };
      drawLeg(VERTICES[0], VERTICES[1], leg12);
      drawLeg(VERTICES[1], VERTICES[2], leg23);
      drawLeg(VERTICES[2], VERTICES[0], leg31);

      for (let i = 0; i < 3; i++) {
        const t = assembly[i];
        const zDepth = (1 - t) * 920;
        const personPerspective = FOV / (FOV + zDepth);

        ctx!.save();
        const pivot = VERTICES[i];
        ctx!.translate(pivot[0], pivot[1]);
        ctx!.scale(personPerspective, personPerspective);
        ctx!.translate(-pivot[0], -pivot[1]);

        ctx!.save();
        ctx!.translate(0.7, 1.1);
        ctx!.strokeStyle = `rgba(90, 90, 225, ${0.08 + 0.16 * t})`;
        ctx!.lineWidth = 1.2 / scale;
        ctx!.stroke(paths[i]);
        ctx!.restore();

        ctx!.fillStyle = `rgba(184, 207, 225, ${0.012 + 0.12 * t})`;
        ctx!.fill(paths[i]);
        ctx!.strokeStyle = `rgba(220, 232, 242, ${0.08 + 0.42 * t + glow * 0.04})`;
        ctx!.lineWidth = (0.9 + 0.42 * t) / scale;
        ctx!.stroke(paths[i]);
        ctx!.restore();
      }
      ctx!.restore();
    }

    // Middle Y-sign: smooth silverish glowing fade-in and fade-out
    const joinFadeOut = motion.matches || !pinned ? 1 : 1 - smooth((journey - 0.60) / 0.10);
    const joinAlpha = clamp(joinProgress * joinFadeOut);
    if (joinAlpha > 0.01) {
      const zDepth = (1 - joinProgress) * 620;
      const joinPersp = FOV / (FOV + zDepth);
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.1);

      ctx!.save();
      ctx!.globalAlpha = joinAlpha;
      ctx!.translate(50.65, 53.0);
      ctx!.scale(joinPersp, joinPersp);
      ctx!.translate(-50.65, -53.0);

      // Soft silverish aura behind the center sign (radial gradient, zero shadowBlur lag)
      const halo = ctx!.createRadialGradient(50.65, 53.0, 1.5, 50.65, 53.0, 21);
      halo.addColorStop(0, `rgba(228, 238, 250, ${(0.28 + pulse * 0.14).toFixed(3)})`);
      halo.addColorStop(0.55, `rgba(186, 202, 222, ${(0.1 + pulse * 0.06).toFixed(3)})`);
      halo.addColorStop(1, "rgba(186, 202, 222, 0)");
      ctx!.fillStyle = halo;
      ctx!.beginPath();
      ctx!.arc(50.65, 53.0, 21, 0, TAU);
      ctx!.fill();

      ctx!.fillStyle = `rgba(218, 229, 242, ${(0.2 + pulse * 0.12).toFixed(3)})`;
      ctx!.fill(paths[3]);
      ctx!.strokeStyle = `rgba(244, 248, 255, ${(0.62 + pulse * 0.28).toFixed(3)})`;
      ctx!.lineWidth = 1.15 / scale;
      ctx!.stroke(paths[3]);
      ctx!.restore();
    }

    // 3D volumetric particle swarm: stays crisp as it condenses and disperses in 3D
    ctx!.globalAlpha = particleAlpha;
    const dots = palette.map(() => new Path2D());
    const drift = Math.sin(time * 0.35);
    const sway = Math.cos(time * 0.29);
    const disperseCurve = Math.pow(disperse, 1.3);
    for (const p of particles) {
      if (thinned && p.thin > 0.38) continue;
      const t = assembly[p.group];
      const loose = 1 - t;
      const breath = Math.sin(t * Math.PI);
      const pz = loose * p.zOff * 0.65 - disperseCurve * (180 + 280 * p.seed);
      const pPersp = FOV / Math.max(90, FOV + pz + loose * 55);

      const orbit = p.angle + time * (0.12 + 0.05 * p.seed) + t * 0.9 + disperseCurve * (1.3 + 1.5 * p.seed);
      const cloud = p.group === 0 ? 1.1 + 34 * p.range ** 1.65 : 3.5 + 62 * p.range ** 1.4;
      const disperseBurst = disperseCurve * (16 + 76 * p.range);
      const rad = loose * cloud * (1 + 0.12 * drift) + disperseBurst + 0.65 + 1.05 * p.seed + breath * 2.2;

      const dxC = p.x - 50.65;
      const dyC = p.y - 39.6;
      const radialExpand = 1 + disperseCurve * (1.0 + 1.55 * p.range);
      const x = 50.65 + (dxC * radialExpand + Math.cos(orbit) * rad + 0.22 * sway) * pPersp;
      const y = 39.6 + (dyC * radialExpand + Math.sin(orbit) * rad * 0.77 + 0.18 * drift) * pPersp;
      const size =
        (0.25 + 0.39 * p.seed) *
        pPersp *
        (0.84 + 0.3 * t + 0.16 * Math.sin(time * 1.4 + p.angle)) *
        (1 - disperseCurve * 0.25) *
        (thinned ? 1.38 : 1);
      if (size > 0.04) dots[p.layer].rect(x, y, size, size);
    }
    dots.forEach((path, i) => {
      ctx!.fillStyle = palette[i];
      ctx!.fill(path);
    });
    ctx!.restore();
  }

  function render(dt: number) {
    const ck = 1 - Math.exp(-9 * dt);
    camX += (targetCamX - camX) * ck;
    camY += (targetCamY - camY) * ck;
    updateStory(dt);
    ctx!.clearRect(0, 0, width, height);
    ctx!.save();
    paint3DTunnelAndStars(elapsed);
    paint3DPeople(elapsed);
    ctx!.restore();
  }

  function tick(now: number) {
    frame = 0;
    if (disposed || !inView || document.hidden) return;
    const live = !motion.matches;
    const scrolling = Math.abs(scrollY - smoothScroll) > 0.4;
    const minInterval = scrolling ? 0 : mobile.matches ? 32 : 16;
    if (lastFrame && minInterval > 0 && now - lastFrame < minInterval) {
      if (live) frame = requestAnimationFrame(tick);
      return;
    }
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016;
    lastFrame = now;
    if (live) elapsed += dt;
    render(dt);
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
    const dpr = Math.min(devicePixelRatio || 1, mobile.matches ? 1.2 : 1.5);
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
    smoothScroll = scrollY;
    lastJourney = -1;
    render(0.016);
    atlas.classList.add(drawnClass);
    wake();
  }

  const onScroll = () => {
    if (!pinned || motion.matches) return;
    wake();
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!finePointer.matches || motion.matches) return;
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

  let lastResizeW = window.innerWidth || 1;
  let lastResizeH = window.innerHeight || 1;
  const onResize = () => {
    const nw = window.innerWidth || 1;
    const nh = window.innerHeight || 1;
    if ((mobile.matches || !finePointer.matches) && Math.abs(nw - lastResizeW) < 2 && Math.abs(nh - lastResizeH) < 160) {
      return;
    }
    lastResizeW = nw;
    lastResizeH = nh;
    resize();
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("resize", onResize);
  motion.addEventListener("change", resize);
  mobile.addEventListener("change", resize);
  resize();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", onResize);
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
