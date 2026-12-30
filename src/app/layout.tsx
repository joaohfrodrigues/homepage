import type { Metadata, Viewport } from 'next'
import { Anybody, Hanken_Grotesk, Pixelify_Sans } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from '@/lib/site-config'

// The plain pages: Anybody for the big headings (its width axis is part of the look), Hanken Grotesk for the rest.
const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-display' })
const text = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-text' })
const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel' })
// Pixelify's digits are hard to read (5 passes for S), so the pixel stack
// takes 0-9 from VT323 instead. The file is subset to the ten digits, and the
// unicode-range lets every other character fall through to Pixelify. No
// fallback face: one without the range would claim all the other characters.
const pixelDigits = localFont({
  src: '../../public/fonts/VT323-digits.woff2',
  variable: '--font-pixel-digits',
  adjustFontFallback: false,
  declarations: [
    { prop: 'unicode-range', value: 'U+0030-0039' },
    // VT323 draws small for its em; this lines its digits up with Pixelify's.
    { prop: 'size-adjust', value: '130%' },
  ],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'João Rodrigues',
    template: '%s | João Rodrigues',
  },
  description:
    'João Rodrigues, senior data engineer in Lisbon: experience, projects, writing and photography.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE_NAME,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    images: [DEFAULT_OG_IMAGE],
  },
}

// viewport-fit=cover lets the page opt into edge-to-edge rendering so
// env(safe-area-inset-*) resolves to real values instead of 0 — needed for
// the Keystatic safe-area padding in globals.css.
export const viewport: Viewport = {
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${pixel.variable} ${pixelDigits.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">{children}</body>
    </html>
  )
}
