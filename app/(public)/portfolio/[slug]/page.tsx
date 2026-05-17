import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/admin'
import type { PortfolioItem, SiteSettings } from '@/lib/types'
import AnimatedSection from '@/components/public/AnimatedSection'
import WhatsAppCTA from '@/components/public/WhatsAppCTA'

export const revalidate = 300

const ACCENT = '#25D366'

export async function generateStaticParams() {
  // Use service-role client — generateStaticParams runs at build time
  // without an HTTP request, so cookies() is unavailable.
  const supabase = createServiceRoleClient()
  const { data } = await supabase
    .from('portfolio_items')
    .select('slug')
    .eq('is_published', true)
  return (data ?? []).map((row) => ({ slug: row.slug as string }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createServerSupabaseClient()
  const { data } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()
  const item = (data ?? null) as PortfolioItem | null

  if (!item) {
    return {
      title: 'Portofolio Tidak Ditemukan',
      description: 'Halaman portofolio yang Anda cari tidak tersedia.',
    }
  }
  const coverImage = item.images[0] ?? '/og-image.png'
  return {
    title: item.title,
    description: `${item.problem.slice(0, 155)}…`,
    openGraph: {
      title: item.title,
      description: `${item.problem.slice(0, 155)}…`,
      url: `/portfolio/${item.slug}`,
      type: 'article',
      images: [{ url: coverImage, width: 1200, height: 630, alt: item.title }],
    },
  }
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createServerSupabaseClient()
  const { data } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()
  const item = (data ?? null) as PortfolioItem | null

  if (!item) notFound()

  // Site settings for WhatsApp number
  const { data: settingsData } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .maybeSingle()
  const settings = (settingsData ?? null) as SiteSettings | null
  const whatsappNumber = settings?.whatsapp_number ?? ''

  // Related projects (same category, different slug)
  const { data: relatedData } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('is_published', true)
    .eq('category', item.category)
    .neq('slug', slug)
    .limit(3)
  const related = (relatedData ?? []) as PortfolioItem[]

  return (
    <>
      {/* ── Hero with cover image ────────────────────────────────────── */}
      <section className="relative w-full overflow-hidden">
        {item.images[0] && (
          <div className="relative aspect-[16/9] w-full max-h-[70vh] overflow-hidden">
            <Image
              src={item.images[0]}
              alt={item.title}
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            {/* Gradient overlay for text contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

            {/* Title overlay at bottom */}
            <div className="absolute bottom-0 left-0 right-0">
              <div className="mx-auto max-w-[1280px] px-4 pb-12 pt-32 sm:px-8">
                <Link
                  href="/#portfolio"
                  className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-white/80 transition-colors hover:text-white"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                  Kembali ke Portofolio
                </Link>

                <span
                  className="mb-3 inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white shadow-md"
                  style={{ backgroundColor: ACCENT }}
                >
                  {item.category}
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-lg sm:text-4xl md:text-5xl lg:text-6xl">
                  {item.title}
                </h1>

                {item.live_url && (
                  <a
                    href={item.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2 text-sm font-semibold text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/20"
                  >
                    Lihat Proyek Live
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── Case study sections ──────────────────────────────────────── */}
      <section className="w-full bg-[var(--surface)] py-20 md:py-28">
        <div className="mx-auto max-w-[1280px] px-4">
          <div className="grid gap-8 md:grid-cols-3">
            <AnimatedSection delay={0}>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--background)] p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-30 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:opacity-50"
                  style={{ backgroundColor: ACCENT }}
                  aria-hidden="true"
                />
                <span
                  className="absolute right-5 top-5 text-5xl font-black opacity-10"
                  style={{ color: ACCENT }}
                  aria-hidden="true"
                >
                  01
                </span>
                <div className="relative">
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--accent-emerald)]">
                    Masalah
                  </h2>
                  <p className="text-base leading-relaxed text-[var(--text-color)]">
                    {item.problem}
                  </p>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={100}>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--background)] p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-30 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:opacity-50"
                  style={{ backgroundColor: 'var(--accent-blue)' }}
                  aria-hidden="true"
                />
                <span
                  className="absolute right-5 top-5 text-5xl font-black opacity-10"
                  style={{ color: 'var(--accent-blue)' }}
                  aria-hidden="true"
                >
                  02
                </span>
                <div className="relative">
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--accent-blue)]">
                    Solusi
                  </h2>
                  <p className="text-base leading-relaxed text-[var(--text-color)]">
                    {item.solution}
                  </p>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={200}>
              <div className="group relative h-full overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--background)] p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-30 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:opacity-50"
                  style={{ backgroundColor: 'var(--accent-violet)' }}
                  aria-hidden="true"
                />
                <span
                  className="absolute right-5 top-5 text-5xl font-black opacity-10"
                  style={{ color: 'var(--accent-violet)' }}
                  aria-hidden="true"
                >
                  03
                </span>
                <div className="relative">
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-[var(--accent-violet)]">
                    Hasil
                  </h2>
                  <p className="text-base leading-relaxed text-[var(--text-color)]">
                    {item.result}
                  </p>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ── Gallery ──────────────────────────────────────────────────── */}
      {item.images.length > 1 && (
        <section className="w-full bg-[var(--background)] py-20 md:py-28">
          <div className="mx-auto max-w-[1280px] px-4">
            <AnimatedSection>
              <div className="mb-10 flex flex-col items-center gap-3 text-center">
                <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                  Galeri
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-[var(--text-color)] sm:text-4xl">
                  Lebih Banyak <span style={{ color: ACCENT }}>Visual</span>
                </h2>
              </div>
            </AnimatedSection>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {item.images.slice(1).map((src, i) => (
                <AnimatedSection key={i} delay={i * 80}>
                  <div className="group relative aspect-video overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                    <Image
                      src={src}
                      alt={`${item.title} — gambar ${i + 2}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Related projects ─────────────────────────────────────────── */}
      {related.length > 0 && (
        <section className="w-full bg-[var(--surface)] py-20 md:py-28">
          <div className="mx-auto max-w-[1280px] px-4">
            <AnimatedSection>
              <div className="mb-10 flex flex-col items-center gap-3 text-center">
                <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--background)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                  Proyek Terkait
                </span>
                <h2 className="text-3xl font-bold tracking-tight text-[var(--text-color)] sm:text-4xl">
                  Lihat Proyek <span style={{ color: ACCENT }}>Lainnya</span>
                </h2>
              </div>
            </AnimatedSection>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rel, i) => (
                <AnimatedSection key={rel.id} delay={i * 80}>
                  <Link
                    href={`/portfolio/${rel.slug}`}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--background)] shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                  >
                    {rel.images[0] && (
                      <Image
                        src={rel.images[0]}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <span className="mb-1 inline-block rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-[#0a0a0b]">
                        {rel.category}
                      </span>
                      <p className="text-base font-bold text-white drop-shadow-md">
                        {rel.title}
                      </p>
                    </div>
                  </Link>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="w-full bg-[var(--background)] px-4 py-20 md:py-28">
        <AnimatedSection>
          <div
            className="mx-auto max-w-3xl rounded-[36px] border border-[var(--border-color)] p-10 text-center shadow-sm sm:p-12"
            style={{
              background: `linear-gradient(135deg, ${ACCENT}15, var(--accent-emerald)10, transparent)`,
            }}
          >
            <h2 className="text-3xl font-bold tracking-tight text-[var(--text-color)] sm:text-4xl">
              Tertarik dengan proyek serupa?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[var(--muted)]">
              Konsultasikan kebutuhan Anda — gratis, tanpa komitmen. Tim kami
              siap membantu mewujudkan visi digital bisnis Anda.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <WhatsAppCTA
                phoneNumber={whatsappNumber}
                message={`Halo HandleIT, saya tertarik untuk proyek serupa "${item.title}"`}
                variant="primary"
                label="Mulai Konsultasi"
              />
              <Link
                href="/#portfolio"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold text-[var(--text-color)] transition-all hover:scale-105 hover:shadow-md"
              >
                Lihat Portofolio Lain
              </Link>
            </div>
          </div>
        </AnimatedSection>
      </section>
    </>
  )
}
