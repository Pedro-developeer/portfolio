import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#f2f2f4',
}

export const metadata: Metadata = {
  title: 'Pedro Henrique Santos de Brito | Dev Mobile',
  description:
    'Portfólio de Pedro Henrique Santos de Brito, Dev Mobile especializado em Flutter, Dart, Design Systems, Server-Driven UI e soluções para iOS e Android.',
  openGraph: {
    title: 'Pedro Henrique Santos de Brito | Dev Mobile',
    description:
      'Conheça projetos, competências e experiências em desenvolvimento mobile com Flutter, Dart, iOS e Android.',
    type: 'website',
    locale: 'pt_BR',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='pt-BR' className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <body className='bg-[#f2f2f4] font-sans text-[#0e0e12] antialiased'>{children}</body>
    </html>
  )
}
