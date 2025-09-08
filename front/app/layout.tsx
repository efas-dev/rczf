import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard de Ajuizamentos',
  description: 'Sistema de visualização de estatísticas de ajuizamentos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
