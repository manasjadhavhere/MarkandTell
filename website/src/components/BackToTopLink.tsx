"use client";

export function BackToTopLink({ className }: { className?: string }) {
  return (
    <a
      href="#main"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
    >
      Back to top <span aria-hidden="true">↑</span>
    </a>
  );
}
