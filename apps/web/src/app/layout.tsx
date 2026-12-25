import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Crate', template: '%s · Crate' },
  description: 'A record collection. A demo built with Next.js, NestJS and PostgreSQL.',
  // Anyone can add text to this demo, so it stays out of search engines.
  robots: { index: false },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
