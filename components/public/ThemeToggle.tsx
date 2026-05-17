'use client'

import { useEffect, useState } from 'react'

type Theme = 'dark' | 'light'

/**
 * ThemeToggle — switches between light and dark mode without a full page
 * reload and persists the choice to localStorage.
 *
 * The inline script in app/layout.tsx already applies the stored theme before
 * first paint, so this component only needs to keep React state in sync with
 * the DOM attribute that was set by that script.
 */
export default function ThemeToggle() {
  // Initialise to undefined so we avoid a hydration mismatch: the server
  // renders nothing (or a neutral placeholder) and the client fills in the
  // real value after mount.
  const [theme, setTheme] = useState<Theme | undefined>(undefined)

  // On mount, read the data-theme attribute that the inline script already set.
  useEffect(() => {
    const current =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light'
    setTheme(current)
  }, [])

  function toggle() {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // localStorage may be unavailable in private-browsing edge cases.
    }
    setTheme(next)
  }

  // Render nothing until we know the real theme (avoids hydration mismatch).
  if (theme === undefined) return null

  const isLight = theme === 'light'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      className="inline-flex items-center justify-center rounded-md p-2 text-[var(--muted)] transition-colors hover:text-[var(--text-color)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-color)]"
    >
      {isLight ? (
        /* Moon icon — shown in light mode to indicate "switch to dark" */
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        /* Sun icon — shown in dark mode to indicate "switch to light" */
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
    </button>
  )
}
