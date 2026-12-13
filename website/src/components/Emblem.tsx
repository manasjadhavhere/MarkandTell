import { PATH_JOIN, PATH_LEFT, PATH_RIGHT, PATH_TOP } from "@/features/constellation/geometry";

/** Bounds of the full mark in its own coordinate space. */
export const EMBLEM_BOUNDS = { width: 101.3, height: 79.2 } as const;

/**
 * Shared SVG definitions for the emblem. Rendered once in the root layout so
 * any component can reference `#mt-mark` and the dot pattern `#mt-points`.
 */
export function EmblemDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", overflow: "hidden" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <path id="mt-top" d={PATH_TOP} />
        <path id="mt-left" d={PATH_LEFT} />
        <path id="mt-right" d={PATH_RIGHT} />
        <path id="mt-join" d={PATH_JOIN} />
        <g id="mt-mark">
          {["top", "left", "right", "join"].map((part) => (
            <use key={part} href={`#mt-${part}`} />
          ))}
        </g>
        <pattern id="mt-points" patternUnits="userSpaceOnUse" width="1.65" height="1.65">
          <circle cx=".8" cy=".8" r=".57" fill="currentColor" />
        </pattern>
      </defs>
    </svg>
  );
}

/** Plain (solid) emblem, e.g. for the static hero fallback. */
export function EmblemSolid({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="-19.35 -17.4 140 114"
      aria-hidden="true"
      focusable="false"
    >
      <use href="#mt-mark" fill="currentColor" />
    </svg>
  );
}
