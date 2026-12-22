import type { Metadata, Viewport } from 'next'
import './globals.css'

export const viewport: Viewport = {
  themeColor: '#05070C',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Pedro Portfolio · Engenharia Mobile',
  description:
    'Portfólio de Pedro Henrique Santos de Brito — Engenheiro Mobile especializado em Flutter, Dart, Design Systems white-label, Server-Driven UI e prevenção a fraudes para o ecossistema Grupo XP.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'Pedro Portfolio · Engenharia Mobile',
    description:
      'Engenheiro Mobile escalando Design Systems white-label, Server-Driven UI e produtos próprios com mais de 50 mil downloads.',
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
    <html lang='pt-BR' className='dark scroll-smooth'>
      <head>
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
        <link
          href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap'
          rel='stylesheet'
        />
      </head>
      <body className='bg-[#05070C] font-sans text-[#F8FAFC] antialiased selection:bg-[#F59E0B]/30 selection:text-white'>
        {children}
      </body>
    </html>
  )
}
