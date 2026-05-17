import Nav from '@/components/public/Nav'
import Footer from '@/components/public/Footer'

/**
 * Public layout — full-width wrapper.
 *
 * Main is full-width so sections can have full-bleed backgrounds (hero
 * animations, alternating surface colors). Inner content width is
 * controlled per-section via a `max-w-[1280px]` container.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  )
}
