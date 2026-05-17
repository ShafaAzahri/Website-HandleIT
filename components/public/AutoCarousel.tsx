'use client'

/**
 * AutoCarousel — infinite-loop, single-step carousel with zigzag layout.
 *
 * Implementation: items are rendered 3× in a row. The track starts pointing
 * to the first item of the middle copy. Each next/prev moves the track by
 * 1 step. When the track reaches the start or end copy, we silently jump
 * back to the equivalent position in the middle copy without animation,
 * giving the illusion of an infinite loop with no empty edges.
 */

import { useEffect, useMemo, useState, useRef, type ReactNode } from 'react'

interface AutoCarouselProps {
  children: ReactNode[]
  minItems?: number
  cardWidth?: number
  gap?: number
  autoMs?: number
  label?: string
}

export default function AutoCarousel({
  children,
  minItems = 4,
  cardWidth = 300,
  gap = 32,
  autoMs = 4500,
  label = 'Carousel',
}: AutoCarouselProps) {
  const N = children.length
  const enabled = N >= minItems

  // 3 copies of children: [start | middle | end]
  const tripled = useMemo(() => {
    if (!enabled) return children
    return [...children, ...children, ...children]
  }, [children, enabled])

  // Virtual index spans [0, 3N). Start in the middle copy.
  const [vIndex, setVIndex] = useState(N)
  const [animate, setAnimate] = useState(true)
  const [paused, setPaused] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)

  // Auto-advance
  useEffect(() => {
    if (!enabled || paused) return
    const id = window.setInterval(() => {
      setAnimate(true)
      setVIndex((v) => v + 1)
    }, autoMs)
    return () => window.clearInterval(id)
  }, [enabled, paused, autoMs])

  // After silent jump (animate=false), re-enable animation on next frame
  useEffect(() => {
    if (animate) return
    const id = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(id)
  }, [animate])

  function handleTransitionEnd(e: React.TransitionEvent<HTMLDivElement>) {
    if (e.propertyName !== 'transform') return
    if (!enabled) return

    // If we passed the middle copy on either side, silently snap back
    if (vIndex >= 2 * N) {
      setAnimate(false)
      setVIndex(N + (vIndex % N))
    } else if (vIndex < N) {
      setAnimate(false)
      setVIndex(N + (((vIndex % N) + N) % N))
    }
  }

  function next() {
    setAnimate(true)
    setVIndex((v) => v + 1)
  }

  function prev() {
    setAnimate(true)
    setVIndex((v) => v - 1)
  }

  function goTo(real: number) {
    setAnimate(true)
    setVIndex(N + real)
  }

  // Few items — static centered row
  if (!enabled) {
    return (
      <div
        role="region"
        aria-label={label}
        className="mx-auto flex max-w-[1280px] flex-wrap justify-center gap-6 px-4 py-8 sm:gap-8"
      >
        {children}
      </div>
    )
  }

  const realIndex = ((vIndex % N) + N) % N
  // Centre the active card horizontally
  const trackTransform = `translateX(calc(50% - ${cardWidth / 2}px - ${vIndex * (cardWidth + gap)}px))`

  return (
    <div
      role="region"
      aria-label={label}
      className="relative mx-auto max-w-[1280px] px-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Viewport */}
      <div className="relative overflow-hidden py-12">
        {/* Track */}
        <div
          ref={trackRef}
          className="flex"
          style={{
            gap: `${gap}px`,
            transform: trackTransform,
            transition: animate
              ? 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)'
              : 'none',
            willChange: 'transform',
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {tripled.map((child, i) => {
            const isActive = i === vIndex
            // Zigzag offset: even down, odd up (alternating)
            const zigzag = i % 2 === 0 ? '12px' : '-12px'
            return (
              <div
                key={i}
                aria-hidden={!isActive}
                style={{
                  width: `${cardWidth}px`,
                  flexShrink: 0,
                  transform: `translateY(${zigzag}) scale(${isActive ? 1 : 0.92})`,
                  opacity: isActive ? 1 : 0.5,
                  filter: isActive ? 'none' : 'blur(0.5px)',
                  transition:
                    'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 700ms cubic-bezier(0.16, 1, 0.3, 1), filter 700ms ease',
                }}
              >
                {child}
              </div>
            )
          })}
        </div>
      </div>

      {/* Prev button */}
      <button
        type="button"
        aria-label="Geser ke kiri"
        onClick={prev}
        className="absolute left-2 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--background)] text-[var(--text-color)] shadow-md transition-all hover:scale-110 hover:shadow-lg sm:flex"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* Next button */}
      <button
        type="button"
        aria-label="Geser ke kanan"
        onClick={next}
        className="absolute right-2 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--background)] text-[var(--text-color)] shadow-md transition-all hover:scale-110 hover:shadow-lg sm:flex"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>

      {/* Pagination dots */}
      <div
        className="mt-2 flex items-center justify-center gap-2"
        role="tablist"
        aria-label="Pagination"
      >
        {Array.from({ length: N }).map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === realIndex}
            aria-label={`Ke item ${i + 1}`}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${
              i === realIndex
                ? 'w-8 bg-[#25D366]'
                : 'w-2 bg-[var(--border-color)] hover:bg-[var(--muted)]'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
