/**
 * Global motion layer: smooth scroll (Lenis), scroll-driven reveals (GSAP),
 * micro-interactions (anime.js), custom cursor, header behaviour, drawer.
 */
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import Lenis from "lenis"
import { animate, stagger } from "animejs"
import { onReady, prefersReducedMotion } from "./ready"

gsap.registerPlugin(ScrollTrigger, SplitText)

const reduced = prefersReducedMotion()
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel) as unknown as T[])

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                       */
/* ------------------------------------------------------------------ */
let lenis: Lenis | null = null
if (!reduced) {
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
  window.__lenis = lenis
  lenis.on("scroll", ScrollTrigger.update)
  gsap.ticker.add((time) => lenis?.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  if (!window.__siteReady) {
    lenis.stop()
    onReady(() => lenis?.start())
  }
}

function scrollTo(target: number | HTMLElement) {
  if (lenis) lenis.scrollTo(target, { duration: 1.6 })
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" })
  else target.scrollIntoView({ behavior: "smooth" })
}

/* ------------------------------------------------------------------ */
/* Header: glass on scroll, hide on scroll down                        */
/* ------------------------------------------------------------------ */
function initHeader() {
  const header = document.getElementById("header")
  if (!header) return
  let last = window.scrollY
  let hidden = false
  const onScroll = () => {
    const y = window.scrollY
    header.classList.toggle("scrolled", y > 24)
    const drawerOpen = document.documentElement.classList.contains("drawer-open")
    const shouldHide = !drawerOpen && y > 320 && y > last + 2
    const shouldShow = drawerOpen || y < last - 2 || y <= 320
    if (shouldHide && !hidden) {
      hidden = true
      gsap.to(header, { yPercent: -140, duration: 0.7, ease: "expo.out" })
    } else if (shouldShow && hidden) {
      hidden = false
      gsap.to(header, { yPercent: 0, duration: 0.7, ease: "expo.out" })
    }
    last = y
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  onScroll()
}

/* ------------------------------------------------------------------ */
/* Nav indicator pill (anime.js)                                       */
/* ------------------------------------------------------------------ */
function initNavIndicator() {
  const nav = document.querySelector<HTMLElement>("[data-nav]")
  const pill = nav?.querySelector<HTMLElement>("[data-nav-pill]")
  if (!nav || !pill) return
  const links = $$<HTMLAnchorElement>("a", nav)
  const active = links.find((a) => a.dataset.active === "true")

  const moveTo = (el: HTMLElement | undefined, instant = false) => {
    if (!el) {
      animate(pill, { opacity: 0, duration: 300, ease: "outQuad" })
      return
    }
    const params = { x: el.offsetLeft, width: el.offsetWidth, opacity: 1 }
    animate(pill, { ...params, duration: instant ? 0 : 700, ease: "outExpo" })
  }

  moveTo(active, true)
  links.forEach((a) => a.addEventListener("pointerenter", () => moveTo(a)))
  nav.addEventListener("pointerleave", () => moveTo(active))
}

/* ------------------------------------------------------------------ */
/* Drawer (mobile menu)                                                */
/* ------------------------------------------------------------------ */
function initDrawer() {
  const btn = document.getElementById("header-drawer-button")
  const drawer = document.getElementById("drawer")
  if (!btn || !drawer) return
  let open = false

  const set = (next: boolean) => {
    open = next
    document.documentElement.classList.toggle("drawer-open", open)
    btn.classList.toggle("open", open)
    btn.setAttribute("aria-expanded", String(open))
    const items = $$("[data-drawer-item]", drawer)
    if (open) {
      lenis?.stop()
      drawer.style.visibility = "visible"
      animate(drawer, { clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"], duration: reduced ? 0 : 900, ease: "inOutExpo" })
      animate(items, {
        y: ["110%", "0%"],
        opacity: [0, 1],
        duration: reduced ? 0 : 1100,
        delay: stagger(55, { start: 280 }),
        ease: "outExpo",
      })
    } else {
      lenis?.start()
      animate(drawer, {
        clipPath: ["inset(0% 0% 0% 0%)", "inset(0% 0% 100% 0%)"],
        duration: reduced ? 0 : 700,
        ease: "inOutExpo",
        onComplete: () => {
          if (!open) drawer.style.visibility = "hidden"
        },
      })
    }
  }

  btn.addEventListener("click", () => set(!open))
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) set(false)
  })
}

/* ------------------------------------------------------------------ */
/* Custom cursor                                                       */
/* ------------------------------------------------------------------ */
function initCursor() {
  const cursor = document.querySelector<HTMLElement>(".cursor")
  if (!cursor || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
  const ring = cursor.querySelector<HTMLElement>(".cursor-ring")!
  const dot = cursor.querySelector<HTMLElement>(".cursor-dot")!
  const label = cursor.querySelector<HTMLElement>(".cursor-label")!

  const rx = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3" })
  const ry = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3" })
  const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" })
  const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" })

  cursor.classList.add("is-hidden")
  window.addEventListener("pointermove", (e) => {
    cursor.classList.remove("is-hidden")
    rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY)
  })
  document.documentElement.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"))

  document.addEventListener("pointerover", (e) => {
    const target = e.target as Element | null
    const labelled = target?.closest<HTMLElement>("[data-cursor]")
    const interactive = target?.closest("a, button, input, label, [role='button']")
    if (labelled?.dataset.cursor) {
      label.textContent = labelled.dataset.cursor
      cursor.classList.add("has-label")
      cursor.classList.remove("is-hover")
    } else {
      cursor.classList.remove("has-label")
      cursor.classList.toggle("is-hover", !!interactive)
    }
  })
}

/* ------------------------------------------------------------------ */
/* Magnetic elements                                                   */
/* ------------------------------------------------------------------ */
function initMagnetic() {
  if (reduced || !window.matchMedia("(hover: hover)").matches) return
  $$("[data-magnetic]").forEach((el) => {
    const strength = Number(el.dataset.magnetic || 0.35)
    const xTo = gsap.quickTo(el, "x", { duration: 1, ease: "elastic.out(1, 0.35)" })
    const yTo = gsap.quickTo(el, "y", { duration: 1, ease: "elastic.out(1, 0.35)" })
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * strength)
      yTo((e.clientY - (r.top + r.height / 2)) * strength)
    })
    el.addEventListener("pointerleave", () => { xTo(0); yTo(0) })
  })
}

/* ------------------------------------------------------------------ */
/* Scroll reveals                                                      */
/* ------------------------------------------------------------------ */
function initReveals() {
  const els = $$("[data-reveal]")
  if (reduced) {
    gsap.set(els, { opacity: 1 })
    return
  }
  ScrollTrigger.batch(els, {
    start: "top 92%",
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.09, overwrite: true }),
  })
}

function initSplits() {
  $$("[data-split]").forEach((el) => {
    gsap.set(el, { visibility: "visible" })
    if (reduced || el.closest("[data-hero]")) return
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 115,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        }),
    })
  })
}

function initScrubWords() {
  if (reduced) return
  $$("[data-scrub-words]").forEach((el) => {
    const split = SplitText.create(el, { type: "words" })
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 50%", scrub: 0.6 },
      },
    )
  })
}

function initClipImages() {
  if (reduced) return
  $$("[data-clip]").forEach((el) => {
    const img = el.querySelector("img")
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true } })
    tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" })
    if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.2)
  })
}

function initParallax() {
  if (reduced) return
  $$("[data-speed]").forEach((el) => {
    const speed = Number(el.dataset.speed || 0.2)
    gsap.fromTo(
      el,
      { yPercent: speed * 50 },
      { yPercent: -speed * 50, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
    )
  })
}

/* Infinite marquee whose speed and direction follow scroll velocity */
function initMarquees() {
  $$("[data-marquee]").forEach((el) => {
    const track = el.querySelector<HTMLElement>(".marquee")
    if (!track) return
    const base = el.dataset.reverse === "true" ? -1 : 1
    const tween = gsap.fromTo(
      track,
      { xPercent: base > 0 ? 0 : -50 },
      { xPercent: base > 0 ? -50 : 0, repeat: -1, duration: Number(el.dataset.duration || 40), ease: "none" },
    )
    if (reduced) {
      tween.pause()
      return
    }
    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 6)
        gsap.to(tween, { timeScale: boost * self.direction, duration: 0.2, overwrite: true })
        gsap.to(tween, { timeScale: self.direction, duration: 1.2, delay: 0.2, ease: "power2.out" })
      },
    })
  })
}

/* Number counters (anime.js) */
function initCounters() {
  $$("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count || 0)
    const pad = Number(el.dataset.pad || 2)
    const render = (v: number) => (el.textContent = String(Math.round(v)).padStart(pad, "0"))
    if (reduced) return render(target)
    render(0)
    ScrollTrigger.create({
      trigger: el,
      start: "top 92%",
      once: true,
      onEnter: () => {
        const obj = { v: 0 }
        animate(obj, { v: target, duration: 1600, ease: "outExpo", onUpdate: () => render(obj.v) })
      },
    })
  })
}

/* Giant footer wordmark: letters rise as the footer scrolls in */
function initFooterMark() {
  const mark = document.querySelector<HTMLElement>("[data-footer-mark] span")
  if (!mark || reduced) return
  const split = SplitText.create(mark, { type: "chars" })
  gsap.fromTo(
    split.chars,
    { yPercent: 100 },
    {
      yPercent: 0,
      ease: "none",
      stagger: 0.06,
      scrollTrigger: { trigger: mark.parentElement, start: "top bottom", end: "bottom bottom", scrub: 0.8 },
    },
  )
}

/* Reading progress */
function initProgress() {
  const bar = document.querySelector<HTMLElement>("[data-progress]")
  if (!bar) return
  gsap.fromTo(
    bar,
    { scaleX: 0 },
    { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
  )
}

/* Local time */
function initClock() {
  const els = $$("[data-clock]")
  if (!els.length) return
  const fmt = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })
  const tick = () => {
    const t = fmt.format(new Date())
    els.forEach((el) => (el.textContent = t))
  }
  tick()
  setInterval(tick, 1000)
}

/* Links: back-to-top + in-page anchors via Lenis */
function initScrollLinks() {
  $$("[data-scroll-top]").forEach((el) =>
    el.addEventListener("click", (e) => {
      e.preventDefault()
      scrollTo(0)
    }),
  )
  $$<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    const id = a.getAttribute("href")!.slice(1)
    const target = id ? document.getElementById(id) : null
    if (!target) return
    a.addEventListener("click", (e) => {
      e.preventDefault()
      scrollTo(target)
    })
  })
}

/* Theme toggle icon spin (anime.js) */
function initThemeButtons() {
  $$("#header-theme-button, #drawer-theme-button").forEach((btn) =>
    btn.addEventListener("click", () => {
      animate(btn.querySelectorAll("svg"), { rotate: [-90, 0], scale: [0.6, 1], duration: 700, ease: "outBack" })
    }),
  )
}

/* ------------------------------------------------------------------ */
initHeader()
initNavIndicator()
initDrawer()
initCursor()
initMagnetic()
initClock()
initScrollLinks()
initThemeButtons()

document.fonts.ready.then(() => {
  onReady(() => {
    initSplits()
    initReveals()
    initScrubWords()
    initClipImages()
    initParallax()
    initMarquees()
    initCounters()
    initProgress()
    initFooterMark()
    ScrollTrigger.refresh()
  })
})
