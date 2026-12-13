import type { ProjectStudy } from "@/content/projects";

/** The three identity studies, drawn from the shared emblem definitions. */
export function StudyArt({ id, label }: { id: ProjectStudy["id"]; label: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="-19 -16 140 111" fill="currentColor">
      {id === "points" && (
        <>
          <use href="#mt-mark" fill="url(#mt-points)" transform="translate(-5,-2)" />
          <use href="#mt-mark" fill="url(#mt-points)" transform="translate(7,3)" />
        </>
      )}
      {id === "currents" && (
        <>
          <use href="#mt-top" fill="url(#mt-points)" y="-4" />
          <use href="#mt-left" fill="url(#mt-points)" x="-6" />
          <use href="#mt-right" fill="url(#mt-points)" x="6" />
        </>
      )}
      {id === "constellation" && <use href="#mt-mark" fill="url(#mt-points)" />}
    </svg>
  );
}

export function studyLabel(study: ProjectStudy) {
  return `${study.title} in the identity study`;
}
