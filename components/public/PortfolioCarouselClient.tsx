'use client'

/**
 * PortfolioCarouselClient — wraps AutoCarousel with click-to-open modal.
 *
 * Receives the portfolio items + WhatsApp number as props from the server
 * landing page. Each card click opens the PortfolioModal (Netflix-style).
 */

import { useState } from 'react'
import Image from 'next/image'
import type { PortfolioItem } from '@/lib/types'
import AutoCarousel from '@/components/public/AutoCarousel'
import PortfolioModal from '@/components/public/PortfolioModal'

interface Props {
  items: PortfolioItem[]
  whatsappNumber: string
}

export default function PortfolioCarouselClient({
  items,
  whatsappNumber,
}: Props) {
  const [selected, setSelected] = useState<PortfolioItem | null>(null)

  return (
    <>
      <AutoCarousel
        minItems={4}
        cardWidth={300}
        autoMs={5000}
        label="Daftar portofolio HandleIT"
      >
        {items.map((item) => (
          <PortfolioCard
            key={item.id}
            item={item}
            onClick={() => setSelected(item)}
          />
        ))}
      </AutoCarousel>

      <PortfolioModal
        item={selected}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelected(null)}
      />
    </>
  )
}

function PortfolioCard({
  item,
  onClick,
}: {
  item: PortfolioItem
  onClick: () => void
}) {
  const cover = item.images[0] ?? null
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[36px] text-left shadow-xl"
    >
      {cover ? (
        <Image
          src={cover}
          alt={item.title}
          fill
          sizes="320px"
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
      ) : (
        <div className="h-full w-full bg-gradient-to-br from-[var(--accent-violet)]/30 to-[var(--accent-blue)]/30" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 backdrop-blur-md transition-all group-hover:-translate-y-1">
        <p className="text-sm font-bold text-[#0a0a0b]">{item.title}</p>
        <p className="mt-0.5 text-xs text-[#52525B] line-clamp-1">
          {item.category}
        </p>
      </div>
    </button>
  )
}
