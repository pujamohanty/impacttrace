import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Heart, BarChart3 } from "lucide-react"

export default function DonationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ campaign?: string; slug?: string }>
}) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <div className="absolute -top-1 -right-1 h-7 w-7 rounded-full bg-red-100 flex items-center justify-center">
              <Heart className="h-4 w-4 text-red-500 fill-red-500" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-3">Thank you for your donation!</h1>
        <p className="text-gray-600 mb-6 leading-relaxed">
          Your generosity makes a real difference. You&apos;ll receive email updates whenever a project milestone is completed — so you can see exactly how your donation is being used.
        </p>

        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 mb-6 text-left">
          <div className="flex items-start gap-3">
            <BarChart3 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-900 text-sm">How ImpactTrace works</p>
              <p className="text-emerald-700 text-sm mt-1">
                The organization will upload photo evidence and updates as each project milestone is reached. You&apos;ll be notified by email at every step.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link href="/signup">
            <Button className="w-full">
              Create an account to track your donations
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" className="w-full">
              Return to ImpactTrace
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
