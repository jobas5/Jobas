// Only holds a choice made with the toggle. The old "theme" key is ignored because it
// was saved for every visitor, whether they had chosen a theme or not.
const THEME_KEY = "jobas:theme"

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#0a0a0a" : "#f3f1ec")
}

function changeTheme() {
  const theme = document.documentElement.classList.contains("dark") ? "light" : "dark"

  const css = document.createElement("style")

  css.appendChild(
    document.createTextNode(
      `* {
           -webkit-transition: none !important;
           -moz-transition: none !important;
           -o-transition: none !important;
           -ms-transition: none !important;
           transition: none !important;
        }`,
    ),
  )
  document.head.appendChild(css)

  applyTheme(theme)

  window.getComputedStyle(css).opacity
  document.head.removeChild(css)
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch (e) {}
}

function preloadTheme() {
  // Dark unless the visitor picked light with the toggle
  let theme = "dark"
  try {
    if (localStorage.getItem(THEME_KEY) === "light") theme = "light"
  } catch (e) {}

  applyTheme(theme)
}

window.onload = () => {
  function initializeThemeButtons() {
    const headerThemeButton = document.getElementById("header-theme-button")
    const drawerThemeButton = document.getElementById("drawer-theme-button")
    headerThemeButton?.addEventListener("click", changeTheme)
    drawerThemeButton?.addEventListener("click", changeTheme)
  } 
  
  document.addEventListener("astro:after-swap", initializeThemeButtons)
  initializeThemeButtons()
}

document.addEventListener("astro:after-swap", preloadTheme)

preloadTheme()
