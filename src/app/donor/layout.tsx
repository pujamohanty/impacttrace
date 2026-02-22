import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { BarChart3, Heart, LogOut } from "lucide-react"

export default async function DonorLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            ImpactTrace
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/donor" className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
              <Heart className="h-4 w-4" />
              My Donations
            </Link>
            <span className="text-sm text-gray-400">{user.email}</span>
            <form action="/api/auth/signout" method="POST">
              <button type="submit" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600">
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8">
        {children}
      </main>
    </div>
  )
}
