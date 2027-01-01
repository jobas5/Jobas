import type { Site, Page, Links, Socials } from "@types"

// Global
export const SITE: Site = {
  TITLE: "Jobas",
  DESCRIPTION: "Welcome to Jobas Personal Website, a portfolio and blog designed and wrote by me.",
  AUTHOR: "Jobas",
  DOMAIN: "https://jobas.ai.id",
}

// Personal details used across the redesigned layout
export const PROFILE = {
  NAME: "Joni Bastian",
  ROLE: "IT R&D — AI",
  COMPANY: "PT Shimano Batam",
  COMPANY_URL: "https://www.shimano.com/en/company/locations/sbm_id.html",
  LOCATION: "Batam, Indonesia",
  TIMEZONE: "Asia/Jakarta",
  MEDIUM: "https://medium.com/@jobass0309",
}

// Books Page
export const BOOKS: Page = {
  TITLE: "Books",
  DESCRIPTION: "Recent books I have read.",
}

// Blog Page
export const BLOG: Page = {
  TITLE: "Blog",
  DESCRIPTION: "Writing on topics I am passionate about.",
}

// Lab Page (technical writing, builds and experiments)
export const LAB: Page = {
  TITLE: "Lab",
  DESCRIPTION: "Technical writing, things I build, experiments and milestones from the tech side of my work.",
}

// Album Page
export const ALBUM: Page = {
  TITLE: "Album",
  DESCRIPTION: "Moments I want to keep: the sea, the hills, the classrooms and the people.",
}

// Search Page
export const SEARCH: Page = {
  TITLE: "Search",
  DESCRIPTION: "Search every essay, book note and lab entry by keyword.",
}

// Links
export const LINKS: Links = [
  {
    TEXT: "Home",
    HREF: "/",
  },
  {
    TEXT: "Books",
    HREF: "/books",
  },
  {
    TEXT: "Blog",
    HREF: "/blog",
  },
  {
    TEXT: "Lab",
    HREF: "/lab",
  },
  {
    TEXT: "Album",
    HREF: "/album",
  },
]

// Socials
export const SOCIALS: Socials = [
  {
    NAME: "Email",
    ICON: "email",
    TEXT: "jonibastian01@gmail.com",
    HREF: "mailto:jonibastian01@gmail.com",
  },
  {
    NAME: "Github",
    ICON: "github",
    TEXT: "Joni Bastian",
    HREF: "https://github.com/jobas5"
  },
  {
    NAME: "LinkedIn",
    ICON: "linkedin",
    TEXT: "Joni Bastian",
    HREF: "https://www.linkedin.com/in/jonibastian/",
  },
  {
    NAME: "Twitter",
    ICON: "twitter-x",
    TEXT: "Joni Bastian",
    HREF: "https://twitter.com/jobass_03",
  },
]

