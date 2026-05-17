import type { Metadata } from 'next'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { ServiceRecord, SiteSettings } from '@/lib/types'
import WhatsAppCTA from '@/components/public/WhatsAppCTA'
import AnimatedSection from '@/components/public/AnimatedSection'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Layanan',
  description:
    'Jelajahi layanan HandleIT: pengembangan website, solusi IoT, dan teknologi digital dengan harga terjangkau untuk UMKM dan bisnis modern.',
  openGraph: {
    title: 'Layanan HandleIT',
    description:
      'Jelajahi layanan HandleIT: pengembangan website, solusi IoT, dan teknologi digital dengan harga terjangkau untuk UMKM dan bisnis modern.',
    url: '/services',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Layanan HandleIT' }],
  },
}

export default async function ServicesPage() {
  const supabase = await createServerSupabaseClient()

  const [{ data: servicesData }, { data: settingsData }] = await Promise.all([
    supabase.from('services').select('*').eq('is_published', true)
      .order('is_featured', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('site_settings').select('*').limit(1).maybeSingle(),
  ])

  const services: ServiceRecord[] = (servicesData ?? []) as ServiceRecord[]
  const settings = (settingsData ?? null) as SiteSettings | null
  const whatsappNumber = settings?.whatsapp_number ?? ''

  return (
    <div className="py-16 sm:py-24">
      {/* Page header */}
      <AnimatedSection>
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Layanan Kami
          </h1>
          <p className="mt-4 text-lg text-[var(--color-muted,#A1A1AA)]">
            Solusi teknologi untuk bisnis dan kebutuhan digital Anda
          </p>
        </div>
      </AnimatedSection>

      {/* Services list or empty state */}
      {services.length === 0 ? (
        // Requirement 2.6 — placeholder when no published services exist
        <AnimatedSection delay={100}>
          <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--color-border,#27272A)] bg-[var(--color-surface,#141416)] px-8 py-20 text-center">
            <p className="text-xl font-semibold">Layanan segera hadir</p>
            <p className="mt-2 text-sm text-[var(--color-muted,#A1A1AA)]">
              Kami sedang mempersiapkan layanan terbaik untuk Anda. Hubungi kami
              untuk informasi lebih lanjut.
            </p>
            <div className="mt-6">
              <WhatsAppCTA
                phoneNumber={whatsappNumber}
                message="Halo, saya ingin mengetahui layanan yang tersedia di HandleIT"
                variant="primary"
                label="Hubungi Kami"
              />
            </div>
          </div>
        </AnimatedSection>
      ) : (
        // Requirements 2.1, 2.2, 2.3, 2.4, 2.5 — render each service card
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <AnimatedSection key={service.id} delay={index * 80}>
              <ServiceCard
                service={service}
                whatsappNumber={whatsappNumber}
              />
            </AnimatedSection>
          ))}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Service card sub-component
// ---------------------------------------------------------------------------

interface ServiceCardProps {
  service: ServiceRecord
  whatsappNumber: string
}

function ServiceCard({ service, whatsappNumber }: ServiceCardProps) {
  // Requirement 2.3 — Pricing_Range format: "mulai dari Rp {amount}"
  const pricingRange = `mulai dari Rp ${service.price_min.toLocaleString('id-ID')}`

  // Requirement 2.4 — per-service WhatsApp message with service name
  const whatsappMessage = `Halo, saya tertarik dengan layanan ${service.name}`

  return (
    <article className="flex flex-col rounded-xl border border-[var(--color-border,#27272A)] bg-[var(--color-surface,#141416)] p-6 transition-colors hover:border-[var(--color-muted,#A1A1AA)]">
      {/* Category badge — Requirement 2.2 */}
      <span className="mb-3 inline-flex w-fit items-center rounded-full border border-[var(--color-border,#27272A)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-muted,#A1A1AA)]">
        {service.category}
      </span>

      {/* Service name — Requirement 2.2 */}
      <h2 className="text-xl font-semibold leading-snug">{service.name}</h2>

      {/* Description — Requirement 2.2 */}
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--color-muted,#A1A1AA)]">
        {service.description}
      </p>

      {/* Pricing range — Requirements 2.2, 2.3 */}
      <p className="mt-4 text-base font-semibold">{pricingRange}</p>

      {/* Per-service WhatsApp CTA — Requirements 2.4, 2.5 */}
      <div className="mt-5">
        <WhatsAppCTA
          phoneNumber={whatsappNumber}
          message={whatsappMessage}
          variant="primary"
          label={`Tanya tentang ${service.name}`}
        />
      </div>
    </article>
  )
}
