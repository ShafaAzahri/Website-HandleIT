/**
 * Portfolio grid page — /portfolio
 *
 * ISR with a 300-second revalidation window (Requirement 3.1, design table).
 * Fetches all published portfolio items server-side and passes them to the
 * client PortfolioFilter component for in-memory category filtering
 * (Requirements 3.2, 3.3, 3.4).
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import PortfolioFilter from '@/components/public/PortfolioFilter'
import type { PortfolioItem } from '@/lib/types'
import type { Metadata } from 'next'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Portfolio — HandleIT',
  description:
    'Browse HandleIT case studies across website development, IoT solutions, and more.',
}

export default async function PortfolioPage() {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  // Graceful fallback on query error — ISR will serve stale cache on next hit
  const items: PortfolioItem[] = error ? [] : (data ?? [])

  // Derive unique categories from the fetched items, preserving insertion order
  const categories: string[] = Array.from(
    new Set(items.map((item) => item.category))
  )

  return (
    <section className="py-16">
      <header className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
          Portfolio
        </h1>
        <p className="mt-3 text-zinc-400">
          A selection of projects we&apos;ve built for clients across industries.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="text-zinc-500">No portfolio items published yet.</p>
      ) : (
        <PortfolioFilter items={items} categories={categories} />
      )}
    </section>
  )
}
