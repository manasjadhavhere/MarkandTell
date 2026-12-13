/** Shared motion preferences for the homepage portal scene and section effects. */

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
export const MOBILE_QUERY = "(max-width:760px)";

/** Root classes the homepage stylesheet & header key off. */
export const ROOT_MOTION = "cn-motion";
export const ROOT_ANIMATED = "cn-animated";
export const ROOT_HIDE_NAV = "cn-hide-nav";

/**
 * The sticky, scroll-driven portal needs enough height to breathe and
 * must never run for visitors who asked for reduced motion.
 */
export function computePinned(viewportHeight: number, reduced: boolean, mobile: boolean) {
  return !reduced && viewportHeight >= (mobile ? 520 : 500);
}

export function setRootState(pinned: boolean) {
  const root = document.documentElement;
  root.classList.toggle(ROOT_MOTION, pinned);
  root.classList.toggle(ROOT_ANIMATED, pinned);
  if (!pinned) root.classList.remove(ROOT_HIDE_NAV);
}

export function setHideNav(hidden: boolean) {
  document.documentElement.classList.toggle(ROOT_HIDE_NAV, hidden);
}

export function isAnimated() {
  return document.documentElement.classList.contains(ROOT_ANIMATED);
}
