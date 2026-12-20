// astro.config.mjs
import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import tailwind from "@astrojs/tailwind"
import solidJs from "@astrojs/solid-js"

export default defineConfig({
  site: "https://jobas.pages.dev",
  // "Projects" was renamed to "Lab": keep old links working
  redirects: {
    "/projects": "/lab",
    "/projects/[...slug]": "/lab/[...slug]",
  },
  vite: {
    // Pre-bundle the motion libraries so the lazily imported 3D hero never
    // hits a stale dependency cache in dev ("504 Outdated Optimize Dep").
    optimizeDeps: {
      include: ["three", "gsap", "gsap/ScrollTrigger", "gsap/SplitText", "animejs", "lenis"],
    },
  },
  integrations: [
    mdx(),
    sitemap(),
    solidJs(),
    tailwind({ applyBaseStyles: false }),
  ],
})