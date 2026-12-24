/** Where the visitor's browser remembers their choice: "dark" or "light". */
export const THEME_KEY = 'theme'

/** Runs before the page is drawn, so dark mode doesn't flash white first. */
export const themeScript = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.classList.add('dark')}catch(e){}`
