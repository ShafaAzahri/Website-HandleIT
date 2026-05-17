import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { ServiceRecord, PortfolioItem, SiteSettings } from '@/lib/types'
import WhatsAppCTA from '@/components/public/WhatsAppCTA'
import AnimatedSection from '@/components/public/AnimatedSection'
import HeroBackground from '@/components/public/HeroBackground'
import AutoCarousel from '@/components/public/AutoCarousel'
import AnimatedCounter from '@/components/public/AnimatedCounter'
import PortfolioCarouselClient from '@/components/public/PortfolioCarouselClient'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'HandleIT — Solusi Teknologi untuk Bisnis Anda',
  description:
    'HandleIT membantu UMKM dan bisnis modern tumbuh dengan website profesional, solusi IoT, dan teknologi digital yang tepat sasaran.',
  openGraph: {
    title: 'HandleIT — Solusi Teknologi untuk Bisnis Anda',
    description:
      'HandleIT membantu UMKM dan bisnis modern tumbuh dengan website profesional, solusi IoT, dan teknologi digital yang tepat sasaran.',
    url: '/',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'HandleIT' }],
  },
}

const ACCENT = '#25D366'

// ─── Service card ─────────────────────────────────────────────────────────────

function ServiceImageCard({
  service,
  whatsappNumber,
}: {
  service: ServiceRecord
  whatsappNumber: string
}) {
  const isValidWa = /^\+?[1-9]\d{7,14}$/.test(whatsappNumber)
  const href = isValidWa
    ? buildWhatsAppUrl(
        whatsappNumber,
        `Halo HandleIT, saya tertarik dengan layanan ${service.name}`,
      )
    : '#contact'
  const price = new Intl.NumberFormat('id-ID').format(service.price_min)

  return (
    <a
      href={href}
      target={isValidWa ? '_blank' : undefined}
      rel={isValidWa ? 'noopener noreferrer' : undefined}
      className="group relative block w-full"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-[36px] bg-gradient-to-br from-[var(--accent-green)]/40 via-[var(--accent-emerald)]/30 to-[var(--accent-teal)]/40 shadow-xl">
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="text-center">
            <div className="mb-4 flex justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl font-black shadow-lg"
                style={{ color: ACCENT }}
              >
                {service.category.charAt(0).toUpperCase()}
              </div>
            </div>
            <p className="text-2xl font-bold text-white drop-shadow-md">
              {service.name}
            </p>
            <p className="mt-2 text-sm font-semibold text-white/90">
              mulai dari Rp {price}
            </p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[var(--border-color)] bg-[var(--background)] px-5 py-2 shadow-md transition-transform group-hover:-translate-y-1 group-hover:scale-105">
        <span className="whitespace-nowrap text-sm font-semibold text-[var(--text-color)]">
          {service.category}
        </span>
      </div>
    </a>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function LandingPage() {
  const supabase = await createServerSupabaseClient()

  const { data: featuredSvc } = await supabase
    .from('services')
    .select('*')
    .eq('is_published', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(12)

  let services: ServiceRecord[] = (featuredSvc ?? []) as ServiceRecord[]
  if (services.length < 12) {
    const { data: recent } = await supabase
      .from('services')
      .select('*')
      .eq('is_published', true)
      .eq('is_featured', false)
      .order('created_at', { ascending: false })
      .limit(12 - services.length)
    services = [...services, ...((recent ?? []) as ServiceRecord[])]
  }

  const { data: featuredPortfolio } = await supabase
    .from('portfolio_items')
    .select('*')
    .eq('is_published', true)
    .eq('is_featured', true)
    .order('created_at', { ascending: false })
    .limit(12)

  let portfolioItems: PortfolioItem[] =
    (featuredPortfolio ?? []) as PortfolioItem[]
  if (portfolioItems.length < 12) {
    const { data: recentPortfolio } = await supabase
      .from('portfolio_items')
      .select('*')
      .eq('is_published', true)
      .eq('is_featured', false)
      .order('created_at', { ascending: false })
      .limit(12 - portfolioItems.length)
    portfolioItems = [
      ...portfolioItems,
      ...((recentPortfolio ?? []) as PortfolioItem[]),
    ]
  }

  const { data: settingsData } = await supabase
    .from('site_settings')
    .select('*')
    .limit(1)
    .maybeSingle()
  const settings = (settingsData ?? null) as SiteSettings | null
  const whatsappNumber = settings?.whatsapp_number ?? ''
  const heroMessage =
    'Halo, saya ingin tahu lebih lanjut tentang layanan HandleIT'

  return (
    <>
      {/* ═══ HERO ════════════════════════════════════════════════════════ */}
      <section
        id="hero"
        className="relative -mt-16 flex min-h-screen w-full items-center justify-center overflow-hidden px-4 pt-24 pb-16"
      >
        <HeroBackground />
        <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-col items-center gap-8 text-center">
          <AnimatedSection className="flex flex-col items-center gap-8">
            <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--surface)]/80 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-[var(--muted)] backdrop-blur-sm">
              Solusi Teknologi Terdepan
            </span>
            <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-[var(--text-color)] sm:text-5xl md:text-6xl lg:text-7xl">
              <span>Handle</span>
              <span className="bg-gradient-to-r from-[var(--accent-green)] to-[var(--accent-emerald)] bg-clip-text text-transparent">
                IT
              </span>
              <span className="mt-2 block text-3xl font-normal text-[var(--muted)] sm:text-4xl md:text-5xl lg:text-6xl">
                untuk Bisnis Modern
              </span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl">
              Kami membantu UMKM dan bisnis modern tumbuh dengan website
              profesional, solusi IoT, dan teknologi digital yang tepat
              sasaran.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <WhatsAppCTA
                phoneNumber={whatsappNumber}
                message={heroMessage}
                variant="primary"
                label="Mulai Konsultasi Gratis"
              />
              <Link
                href="#why"
                className="group inline-flex items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--surface)] px-6 py-3 text-base font-medium text-[var(--text-color)] transition-all hover:bg-[var(--border-color)] hover:shadow-sm"
              >
                Pelajari Lebih
                <svg
                  className="h-4 w-4 transition-transform group-hover:translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 14l-7 7m0 0l-7-7m7 7V3"
                  />
                </svg>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══ WHY CHOOSE — bento layout, animated, beautiful ═══════════════ */}
      <section
        id="why"
        className="relative w-full overflow-hidden bg-[var(--surface)] px-4 py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1280px]">
          <AnimatedSection>
            <div className="mb-16 flex flex-col items-center gap-4 text-center">
              <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--background)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Why Choose Us
              </span>
              <h2 className="text-4xl font-bold tracking-tight text-[var(--text-color)] sm:text-5xl md:text-6xl">
                Why <span style={{ color: ACCENT }}>HandleIT?</span>
              </h2>
              <p className="max-w-2xl text-base text-[var(--muted)]">
                Tiga alasan kenapa bisnis Indonesia mempercayakan transformasi
                digital mereka kepada kami.
              </p>
            </div>
          </AnimatedSection>

          {/* Bento grid: 1 hero card (col-span-2) + 2 small cards on right */}
          <div className="grid gap-6 md:grid-cols-3 md:grid-rows-[auto_auto]">
            {/* Big card — Tim Engineer */}
            <AnimatedSection className="md:col-span-2 md:row-span-2" variant="slideUp">
              <div className="group relative h-full overflow-hidden rounded-[36px] border border-[var(--border-color)] bg-[var(--background)] p-10 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl">
                {/* Gradient blob (decoration) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-40 transition-all duration-700 group-hover:scale-125 group-hover:opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(37,211,102,0.5), transparent 70%)',
                    filter: 'blur(60px)',
                  }}
                />

                {/* Number indicator */}
                <span
                  className="absolute right-6 top-6 text-7xl font-black opacity-10 transition-all duration-500 group-hover:opacity-20 sm:text-8xl"
                  style={{ color: ACCENT }}
                  aria-hidden="true"
                >
                  01
                </span>

                <div className="relative flex h-full flex-col justify-between gap-6">
                  <div
                    className="flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                    style={{
                      background: `linear-gradient(135deg, ${ACCENT}, var(--accent-emerald))`,
                    }}
                  >
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-[var(--text-color)] sm:text-3xl">
                      Tim Engineer Berpengalaman
                    </h3>
                    <p className="max-w-xl text-base leading-relaxed text-[var(--muted)]">
                      Tim profesional kami berdedikasi memberikan keahlian
                      terbaik untuk setiap proyek — dari frontend, backend,
                      hingga IoT — demi kesuksesan bisnis Anda. Setiap engineer
                      mengantongi pengalaman pada stack production-grade.
                    </p>
                  </div>

                  {/* Mini stat */}
                  <div className="flex items-center gap-6 pt-4">
                    <div className="flex flex-col">
                      <span className="text-3xl font-bold text-[var(--text-color)]">
                        <AnimatedCounter target={50} />
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        Proyek Selesai
                      </span>
                    </div>
                    <div className="h-10 w-px bg-[var(--border-color)]" />
                    <div className="flex flex-col">
                      <span className="text-3xl font-bold text-[var(--text-color)]">
                        <AnimatedCounter target={30} />
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        Klien Puas
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Small card 1 — Solusi Berkualitas */}
            <AnimatedSection delay={150} variant="slideUp">
              <div className="group relative h-full overflow-hidden rounded-[36px] border border-[var(--border-color)] bg-[var(--background)] p-8 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-30 transition-all duration-700 group-hover:scale-125 group-hover:opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(59,130,246,0.5), transparent 70%)',
                    filter: 'blur(50px)',
                  }}
                />
                <span
                  className="absolute right-5 top-5 text-5xl font-black opacity-10"
                  style={{ color: 'var(--accent-blue)' }}
                  aria-hidden="true"
                >
                  02
                </span>
                <div className="relative flex h-full flex-col gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-blue)] to-[var(--accent-violet)] text-white shadow-md transition-transform duration-500 group-hover:scale-110">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-color)]">
                      Solusi Berkualitas
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      Standar tertinggi: kode bersih, performa optimal, desain
                      elegan untuk setiap solusi yang kami bangun.
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            {/* Small card 2 — Tools Terbaik */}
            <AnimatedSection delay={250} variant="slideUp">
              <div className="group relative h-full overflow-hidden rounded-[36px] border border-[var(--border-color)] bg-[var(--background)] p-8 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full opacity-30 transition-all duration-700 group-hover:scale-125 group-hover:opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(249,115,22,0.5), transparent 70%)',
                    filter: 'blur(50px)',
                  }}
                />
                <span
                  className="absolute right-5 top-5 text-5xl font-black opacity-10"
                  style={{ color: 'var(--accent-orange)' }}
                  aria-hidden="true"
                >
                  03
                </span>
                <div className="relative flex h-full flex-col gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent-orange)] to-[var(--accent-pink)] text-white shadow-md transition-transform duration-500 group-hover:scale-110">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--text-color)]">
                      Tools Terbaik
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      Stack modern — Next.js, Supabase, IoT platforms — untuk
                      skalabilitas dan keandalan jangka panjang.
                    </p>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ═══ SERVICES — zigzag carousel ══════════════════════════════════ */}
      <section
        id="services"
        className="relative w-full overflow-hidden bg-[var(--background)] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1280px] px-4">
          <AnimatedSection>
            <div className="mb-12 flex flex-col items-center gap-4 text-center">
              <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Layanan
              </span>
              <h2 className="text-4xl font-bold tracking-tight text-[var(--text-color)] sm:text-5xl md:text-6xl">
                Our <span style={{ color: ACCENT }}>Services</span>
              </h2>
              <p className="max-w-2xl text-base text-[var(--muted)]">
                Tim HandleIT siap memberikan solusi teknologi terbaik —
                dari website hingga IoT, semua dirancang khusus untuk
                pertumbuhan bisnis Anda.
              </p>
            </div>
          </AnimatedSection>
        </div>

        {services.length > 0 ? (
          <AnimatedSection>
            <AutoCarousel
              minItems={4}
              cardWidth={300}
              autoMs={4500}
              label="Daftar layanan HandleIT"
            >
              {services.map((service) => (
                <ServiceImageCard
                  key={service.id}
                  service={service}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </AutoCarousel>
          </AnimatedSection>
        ) : (
          <AnimatedSection>
            <div className="mx-auto max-w-md rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] p-8 text-center">
              <p className="text-[var(--muted)]">
                Layanan sedang disiapkan. Hubungi kami untuk info lebih lanjut.
              </p>
            </div>
          </AnimatedSection>
        )}
      </section>

      {/* ═══ PORTFOLIO — zigzag carousel ═════════════════════════════════ */}
      {portfolioItems.length > 0 && (
        <section
          id="portfolio"
          className="relative w-full overflow-hidden bg-[var(--surface)] py-20 md:py-28"
        >
          <div className="mx-auto max-w-[1280px] px-4">
            <AnimatedSection>
              <div className="mb-12 flex flex-col items-center gap-4 text-center">
                <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--background)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                  Portofolio
                </span>
                <h2 className="text-4xl font-bold tracking-tight text-[var(--text-color)] sm:text-5xl md:text-6xl">
                  Our <span style={{ color: ACCENT }}>Portfolio</span>
                </h2>
                <p className="max-w-2xl text-base text-[var(--muted)]">
                  Beberapa proyek terbaik yang telah kami kerjakan untuk klien
                  dari berbagai industri.
                </p>
              </div>
            </AnimatedSection>
          </div>

          <AnimatedSection>
            <PortfolioCarouselClient
              items={portfolioItems}
              whatsappNumber={whatsappNumber}
            />
          </AnimatedSection>
        </section>
      )}

      {/* ═══ CONTACT ═════════════════════════════════════════════════════ */}
      <section
        id="contact"
        className="relative w-full overflow-hidden bg-[var(--background)] px-4 py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1280px]">
          <AnimatedSection>
            <div className="mb-12 flex flex-col items-center gap-4 text-center">
              <span className="inline-block rounded-full border border-[var(--border-color)] bg-[var(--surface)] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Kontak
              </span>
              <h2 className="text-4xl font-bold tracking-tight text-[var(--text-color)] sm:text-5xl md:text-6xl">
                Hubungi <span style={{ color: ACCENT }}>Kami</span>
              </h2>
              <p className="max-w-2xl text-base text-[var(--muted)]">
                Konsultasikan kebutuhan teknologi bisnis Anda — gratis, tanpa
                komitmen.
              </p>
            </div>
          </AnimatedSection>

          <div className="mx-auto max-w-3xl">
            <AnimatedSection>
              <div className="mb-8 rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] p-10 text-center shadow-sm">
                <div className="mb-6 flex justify-center">
                  <div
                    className="rounded-2xl p-3 shadow-lg"
                    style={{ backgroundColor: ACCENT }}
                  >
                    <svg
                      className="h-8 w-8 text-white"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  </div>
                </div>
                <h3 className="mb-2 text-2xl font-bold text-[var(--text-color)]">
                  Chat Langsung via WhatsApp
                </h3>
                <p className="mb-6 text-sm text-[var(--muted)]">
                  Kami siap membantu setiap hari kerja, 08.00–17.00 WIB.
                </p>
                <WhatsAppCTA
                  phoneNumber={whatsappNumber}
                  message="Halo HandleIT, saya ingin berkonsultasi tentang kebutuhan teknologi bisnis saya"
                  variant="primary"
                  label="Mulai Chat WhatsApp"
                />
              </div>
            </AnimatedSection>

            <AnimatedSection>
              <div className="grid gap-4 sm:grid-cols-3">
                {settings?.contact_email && (
                  <a
                    href={`mailto:${settings.contact_email}?subject=${encodeURIComponent(
                      'Konsultasi HandleIT',
                    )}&body=${encodeURIComponent(
                      'Halo HandleIT,\n\nSaya ingin berkonsultasi tentang ',
                    )}`}
                    className="group flex flex-col items-center gap-3 rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md"
                      style={{ backgroundColor: ACCENT }}
                    >
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-color)]">Email</p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {settings.contact_email}
                      </p>
                    </div>
                  </a>
                )}

                {settings?.social_links?.instagram && (
                  <a
                    href={settings.social_links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center gap-3 rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E1306C] to-[#F56040] text-white shadow-md">
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-color)]">
                        Instagram
                      </p>
                      <p className="text-xs text-[var(--muted)]">Follow kami</p>
                    </div>
                  </a>
                )}

                {settings?.social_links?.tiktok && (
                  <a
                    href={settings.social_links.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center gap-3 rounded-3xl border border-[var(--border-color)] bg-[var(--surface)] p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a0a0b] text-white shadow-md">
                      <svg
                        className="h-6 w-6"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-color)]">TikTok</p>
                      <p className="text-xs text-[var(--muted)]">@handleit</p>
                    </div>
                  </a>
                )}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Floating WhatsApp */}
      <WhatsAppCTA
        phoneNumber={whatsappNumber}
        message={heroMessage}
        variant="floating"
        label="Chat via WhatsApp"
      />
    </>
  )
}
