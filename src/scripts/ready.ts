import type Lenis from "lenis"

declare global {
  interface Window {
    __siteReady?: boolean
    __lenis?: Lenis
  }
}

/** Called once the intro loader has finished (or immediately when it is skipped). */
export function markReady() {
  if (window.__siteReady) return
  window.__siteReady = true
  document.dispatchEvent(new CustomEvent("site:ready"))
}

/** Runs `cb` after the intro loader has finished. */
export function onReady(cb: () => void) {
  if (window.__siteReady) cb()
  else document.addEventListener("site:ready", cb, { once: true })
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
