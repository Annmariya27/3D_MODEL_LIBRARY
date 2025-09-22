import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import SiteNav from "@/components/site-nav"

export const metadata: Metadata = {
  title: "3D Model Library",
  description: "Upload, share, and explore 3D models with preview, likes, comments, and downloads.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="antialiased">
      <body className={`font-sans bg-background text-foreground ${GeistSans.variable} ${GeistMono.variable}`}>
        <SiteNav />
        <Suspense fallback={null}>{children}</Suspense>
        <Analytics />
        <Toaster />
      </body>
    </html>
  )
}
