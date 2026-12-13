"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { EmblemSolid } from "@/components/Emblem";
import { startScene } from "./scene";
import "./constellation.css";

/**
 * Unified 3D Constellation Portal Hero:
 * `.cn-top-hero` comes first in DOM & accessibility order with a transparent
 * backdrop. In `.cn-motion`, `.cn-stage` pulls up behind it via negative
 * margin so the 3D constellation starfield and 3D tunnel fill the entire first
 * viewport seamlessly with zero horizontal seam.
 */
export function ConstellationHero() {
  const trackRef = useRef<HTMLElement>(null);
  const topHeroRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const atlasRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statementRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const pauseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const topHero = topHeroRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const atlas = atlasRef.current;
    const canvas = canvasRef.current;
    const statement = statementRef.current;
    const pause = pauseRef.current;
    if (!track || !topHero || !stage || !scene || !atlas || !canvas || !statement || !pause) return;

    const labels = Array.from(scene.querySelectorAll<HTMLElement>("[data-discipline]"));
    const dispose = startScene({
      track,
      topHero,
      stage,
      scene,
      atlas,
      canvas,
      labels,
      statement,
      scrollCue: scrollCueRef.current,
      pause,
      drawnClass: "cn-drawn",
    });
    return () => dispose?.();
  }, []);

  return (
    <section ref={trackRef} className="cn-sequence" aria-labelledby="headline">
      <div ref={topHeroRef} className="cn-top-hero">
        <div className="cn-top-copy">
          <h1 id="headline">
            <em>Ideas</em> become <em>visible.</em>
          </h1>
          <p className="cn-lede">
            We bring strategy, storytelling and design together to give brands a distinctive voice.
          </p>
          <div className="cn-actions">
            <Link className="btn" href="/contact">
              Let’s make a mark <span className="btn-dot" aria-hidden="true" />
            </Link>
            <a className="link-under" href="#work">
              Explore our work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>

      <div ref={stageRef} className="cn-stage">
        <div ref={sceneRef} className="cn-scene">
          <div className="cn-art" aria-hidden="true">
            <canvas ref={canvasRef} />
          </div>

          <figure
            ref={atlasRef}
            className="cn-atlas"
            role="img"
            aria-label="Three people form the MarkandTell emblem. Strategy is at the top, storytelling at the lower left, and design at the lower right."
          >
            <EmblemSolid className="cn-fallback" />
            <div className="cn-discipline cn-discipline--top" aria-hidden="true" data-discipline>
              <span className="mono">01 / Strategy</span>
            </div>
            <div className="cn-discipline cn-discipline--left" aria-hidden="true" data-discipline>
              <span className="mono">02 / Storytelling</span>
            </div>
            <div className="cn-discipline cn-discipline--right" aria-hidden="true" data-discipline>
              <span className="mono">03 / Design</span>
            </div>
          </figure>

          <div ref={statementRef} className="cn-portal-statement" aria-hidden="true">
            <span>We Build.</span>
            <span>You Grow.</span>
            <em>They Notice.</em>
          </div>

          <div ref={scrollCueRef} className="cn-scroll-cue" aria-hidden="true">
            <span className="cn-scroll-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="cn-scroll-label">Scroll down</span>
          </div>
        </div>

        <button
          ref={pauseRef}
          type="button"
          className="cn-ambient"
          aria-label="Pause ambient motion"
          title="Pause ambient motion"
          aria-pressed="false"
          hidden
        />
      </div>
    </section>
  );
}
