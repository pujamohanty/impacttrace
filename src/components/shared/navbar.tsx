"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { BarChart3, LogOut, Menu, X } from "lucide-react"
import { useState } from "react"

interface NavbarProps {
  user?: { email?: string } | null
  role?: "nonprofit" | "donor" | null
}

export function Navbar({ user, role }: NavbarProps) {
  const router = useRouter()
  const supabase = createClient()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            ImpactTrace
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {!user ? (
              <>
                <Link href="/#how-it-works" className="text-sm text-gray-600 hover:text-gray-900">
                  How it works
                </Link>
                <Link href="/#pricing" className="text-sm text-gray-600 hover:text-gray-900">
                  Pricing
                </Link>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            ) : (
              <>
                {role === "nonprofit" ? (
                  <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                ) : (
                  <Link href="/donor" className="text-sm text-gray-600 hover:text-gray-900">
                    My Donations
                  </Link>
                )}
                <span className="text-sm text-gray-500">{user.email}</span>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4 mr-1" />
                  Sign out
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3">
          {!user ? (
            <>
              <Link href="/login" className="block text-sm text-gray-700">Log in</Link>
              <Link href="/signup" className="block">
                <Button className="w-full" size="sm">Get started</Button>
              </Link>
            </>
          ) : (
            <>
              <Link href={role === "nonprofit" ? "/dashboard" : "/donor"} className="block text-sm text-gray-700">
                {role === "nonprofit" ? "Dashboard" : "My Donations"}
              </Link>
              <button onClick={handleSignOut} className="block text-sm text-red-600">
                Sign out
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
