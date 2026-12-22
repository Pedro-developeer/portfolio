import type { Metadata, Viewport } from 'next'
import './globals.css'

export const viewport: Viewport = {
  themeColor: '#0c051c',
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Pedro Portfolio',
  description:
    'Portfólio gamificado em estética PlayStation 1 de Pedro Henrique Santos de Brito, Dev Mobile especializado em Flutter, Dart, Design Systems e Server-Driven UI. Decole da Terra até o topo da Lua.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
  openGraph: {
    title: 'Pedro Portfolio',
    description:
      'Embarque na missão espacial retrô PS1 de Pedro Henrique — da base na Terra até o topo da Lua.',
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
    <html lang='pt-BR' className='dark'>
      <head>
        <link rel='preconnect' href='https://fonts.googleapis.com' />
        <link rel='preconnect' href='https://fonts.gstatic.com' crossOrigin='anonymous' />
        <link
          href='https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Press+Start+2P&family=Silkscreen:wght@400;700&display=swap'
          rel='stylesheet'
        />
      </head>
      <body className='bg-[#0b0419] font-mono text-[#efe9ff] antialiased selection:bg-[#f28729] selection:text-[#0b0419]'>
        {children}
      </body>
    </html>
  )
}
