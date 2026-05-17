import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://handleit.id'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HandleIT — Solusi Teknologi untuk Bisnis Anda",
    template: "%s | HandleIT",
  },
  description:
    "HandleIT menyediakan layanan pengembangan website, solusi IoT, dan teknologi digital untuk UMKM dan bisnis modern.",
  openGraph: {
    siteName: 'HandleIT',
    locale: 'id_ID',
    type: 'website',
  },
};

/**
 * Inline script injected before first paint to resolve the active theme
 * without a flash of incorrect mode.
 *
 * Logic:
 *  1. Read `theme` from localStorage.
 *  2. If absent, default to "light".
 *  3. Set `data-theme` on <html> so CSS custom properties resolve correctly.
 */
const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (_) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`.trim();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      // data-theme will be overwritten client-side by the inline script before
      // first paint; the server-side default is "light".
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Prevent theme flash — must run before any CSS paint (Requirement 7.7) */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script
          // biome-ignore lint: inline script needed for theme flash prevention
          dangerouslySetInnerHTML={{ __html: themeScript }}
          suppressHydrationWarning
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--text-color)]">
        {children}
      </body>
    </html>
  );
}
