import './globals.css'
import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'

export const metadata = {
  title: 'SIBAD - Starter',
  description: 'CMS Pendataan Bantuan Sosial - Starter'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <Header />
        <main className="max-w-4xl mx-auto p-4">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
