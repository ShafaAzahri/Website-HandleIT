'use client'

/**
 * PortfolioFilter — client-side category filter for the portfolio grid.
 *
 * Accepts the full list of published portfolio items and the unique category
 * list derived server-side. Filtering is purely in-memory (no network round
 * trip), so the UI update happens well within the 300 ms requirement
 * (Requirement 3.3).
 *
 * "All" button sets activeCategory to null, which shows every item
 * (Requirement 3.4).
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4
 */

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { PortfolioItem } from '@/lib/types'

interface PortfolioFilterProps {
  items: PortfolioItem[]
  categories: string[]
}

export default function PortfolioFilter({ items, categories }: PortfolioFilterProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered =
    activeCategory === null
      ? items
      : items.filter((item) => item.category === activeCategory)

  return (
    <div>
      {/* Category filter controls — Requirement 3.2 */}
      <div
        role="group"
        aria-label="Filter portfolio by category"
        className="mb-8 flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => setActiveCategory(null)}
          aria-pressed={activeCategory === null}
          className={[
            'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
            activeCategory === null
              ? 'border-transparent bg-white text-black dark:bg-white dark:text-black'
              : 'border-zinc-700 bg-transparent text-zinc-400 hover:border-zinc-400 hover:text-zinc-200',
          ].join(' ')}
        >
          All
        </button>

        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}
            className={[
              'rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
              activeCategory === category
                ? 'border-transparent bg-white text-black dark:bg-white dark:text-black'
                : 'border-zinc-700 bg-transparent text-zinc-400 hover:border-zinc-400 hover:text-zinc-200',
            ].join(' ')}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Portfolio grid — Requirement 3.1 */}
      {filtered.length === 0 ? (
        <p className="text-center text-zinc-500">
          No portfolio items in this category yet.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.id}>
              <Link
                href={`/portfolio/${item.slug}`}
                className="group block overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 transition-colors hover:border-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400"
              >
                {/* Thumbnail — first image in the array */}
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-800">
                  {item.images.length > 0 ? (
                    <Image
                      src={item.images[0]}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    /* Placeholder when no image is available */
                    <div
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center text-zinc-600"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="48"
                        height="48"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Card body */}
                <div className="p-4">
                  <span className="mb-1 inline-block rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
                    {item.category}
                  </span>
                  <h2 className="mt-1 text-base font-semibold text-zinc-100 group-hover:text-white">
                    {item.title}
                  </h2>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
