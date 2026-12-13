import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'Blockspace — Tetris',
  description: 'Klassik Tetris o‘yinini oq-qora uslubda o‘ynang.',
}
export const viewport: Viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="uz" className="bg-background"><body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>{children}</body></html>
}
