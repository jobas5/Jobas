import defaultTheme from "tailwindcss/defaultTheme"

const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        bg: v("bg"),
        fg: v("fg"),
        muted: v("muted"),
        line: v("line"),
        surface: v("surface"),
        accent: v("accent"),
      },
      fontFamily: {
        sans: ["'Inter Tight Variable'", ...defaultTheme.fontFamily.sans],
        serif: ["'Instrument Serif'", ...defaultTheme.fontFamily.serif],
        mono: ["'JetBrains Mono Variable'", ...defaultTheme.fontFamily.mono],
      },
      fontSize: {
        "display": ["clamp(4.5rem, 16vw, 17rem)", { lineHeight: "0.82", letterSpacing: "-0.045em" }],
        "huge": ["clamp(3.25rem, 9vw, 9rem)", { lineHeight: "0.9", letterSpacing: "-0.035em" }],
        "statement": ["clamp(1.9rem, 4.2vw, 4rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
      },
      transitionTimingFunction: {
        "expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: "full",
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
}
