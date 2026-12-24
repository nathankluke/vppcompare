// =============================================================================
// Theme Toggle
// =============================================================================
// Switches between light and dark mode by putting the class "dark" on <html>.
// The colors themselves are in globals.css. The choice is kept in the visitor's
// own browser (localStorage), not in a cookie, and is never sent anywhere.
// =============================================================================

'use client'

import { useSyncExternalStore } from 'react'
import { THEME_KEY } from '@/lib/theme'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributeFilter: ['class'] })
  return () => observer.disconnect()
}
const isDarkNow = () => document.documentElement.classList.contains('dark')

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, isDarkNow, () => false)

  const toggle = () => {
    document.documentElement.classList.toggle('dark', !isDark)
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'light' : 'dark')
    } catch {
      // Storage can be blocked. The switch still works for this visit.
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      onClick={toggle}
      className="relative w-14 h-7 shrink-0 rounded-full bg-blue-900 border border-blue-600 cursor-pointer
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      {/* Uses dark: classes, not isDark, so it's right before React has loaded */}
      <span
        className="absolute top-0.5 left-0.5 flex items-center justify-center w-[22px] h-[22px] rounded-full
                   bg-pure-white transition-transform duration-200 dark:translate-x-7"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5"
          fill="none"
          stroke="#1e3a8a"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path className="hidden dark:block" d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" fill="#1e3a8a" />
          <g className="dark:hidden">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
          </g>
        </svg>
      </span>
    </button>
  )
}
