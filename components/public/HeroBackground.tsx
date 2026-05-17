'use client'

/**
 * HeroBackground — interactive animated background for the hero section.
 *
 * Layers:
 *   1. Grid pattern (with radial mask fade)
 *   2. Aurora orbs (CSS animated, drifts slowly)
 *   3. Cursor-following spotlight (radial gradient that tracks the cursor)
 *   4. Grid highlight (cells near cursor brighten in brand green)
 *
 * Listens on `window` so foreground content (which uses `pointer-events: auto`)
 * does not block updates. Smooth via lerp + rAF.
 */

import { useEffect, useRef } from 'react'

export default function HeroBackground() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let raf = 0
    let targetX = 50
    let targetY = 50
    let currentX = 50
    let currentY = 50

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    function tick() {
      currentX = lerp(currentX, targetX, 0.12)
      currentY = lerp(currentY, targetY, 0.12)
      el?.style.setProperty('--mx', `${currentX}%`)
      el?.style.setProperty('--my', `${currentY}%`)
      raf = requestAnimationFrame(tick)
    }

    function onPointerMove(e: PointerEvent) {
      if (!el) return
      const rect = el.getBoundingClientRect()
      // Only react when pointer is within the hero bounds
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      ) {
        targetX = 50
        targetY = 50
        return
      }
      targetX = ((e.clientX - rect.left) / rect.width) * 100
      targetY = ((e.clientY - rect.top) / rect.height) * 100
    }

    // Listen on window so foreground children (with pointer-events) don't block us
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="hero-bg pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{
        ['--mx' as string]: '50%',
        ['--my' as string]: '50%',
      }}
    >
      <div className="hero-grid absolute inset-0" />
      <div className="hero-spotlight absolute inset-0" />
      <div className="hero-grid-highlight absolute inset-0" />
      <div className="aurora-orb aurora-orb-1" />
      <div className="aurora-orb aurora-orb-2" />
      <div className="aurora-orb aurora-orb-3" />
    </div>
  )
}
