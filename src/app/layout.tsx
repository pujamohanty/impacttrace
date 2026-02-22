import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ImpactTrace — See Where Your Donation Goes",
  description:
    "ImpactTrace lets donors track exactly how their donations are used through milestone-based transparency. Built for education and infrastructure nonprofits.",
  keywords: ["donation tracking", "nonprofit transparency", "donor portal", "impact reporting"],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased bg-white text-gray-900`}>
        {children}
      </body>
    </html>
  )
}
