import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Camel Weight Manager',
  description: 'Weight management system with camel caravan theme',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
