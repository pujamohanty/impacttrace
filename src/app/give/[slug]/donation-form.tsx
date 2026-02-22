"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils"
import { Heart, Lock, AlertCircle } from "lucide-react"

const PRESET_AMOUNTS = [25, 50, 100, 250, 500]

interface Props {
  campaignId: string
  campaignTitle: string
  orgStripeAccountId: string | null
  stripeOnboardingComplete: boolean
}

export function DonationForm({ campaignId, campaignTitle, orgStripeAccountId, stripeOnboardingComplete }: Props) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50)
  const [customAmount, setCustomAmount] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const finalAmount = customAmount ? parseFloat(customAmount) : (selectedAmount || 0)

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault()
    if (finalAmount < 1) { setError("Minimum donation is $1"); return }
    if (!email) { setError("Email is required to track your donation"); return }

    setLoading(true)
    setError("")

    const res = await fetch("/api/donations/create-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campaignId,
        amount: Math.round(finalAmount * 100), // cents
        donorEmail: email,
        donorName: name,
        stripeAccountId: orgStripeAccountId,
      }),
    })

    const data = await res.json()

    if (data.error) {
      setError(data.error)
      setLoading(false)
      return
    }

    if (data.url) {
      window.location.href = data.url
    }
  }

  if (!stripeOnboardingComplete) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="h-8 w-8 text-amber-500 mx-auto mb-3" />
          <p className="text-gray-600 text-sm">
            This organization hasn&apos;t finished setting up their payment account yet.
            Donations will be available soon.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-2 border-emerald-100">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Make a donation</CardTitle>
        <p className="text-sm text-gray-500">
          You&apos;ll receive milestone updates by email so you can see exactly how your donation is used.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleDonate} className="space-y-5">
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Amount selection */}
          <div>
            <Label className="mb-2 block">Choose an amount</Label>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {PRESET_AMOUNTS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => { setSelectedAmount(amount); setCustomAmount("") }}
                  className={`rounded-lg border-2 py-2.5 text-sm font-semibold transition-colors ${
                    selectedAmount === amount && !customAmount
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-gray-200 text-gray-700 hover:border-emerald-300"
                  }`}
                >
                  {formatCurrency(amount)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setSelectedAmount(null); setCustomAmount("") }}
                className={`col-span-3 rounded-lg border-2 py-2.5 text-sm font-medium transition-colors ${
                  customAmount
                    ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                    : "border-dashed border-gray-300 text-gray-500 hover:border-gray-400"
                }`}
              >
                Custom amount
              </button>
            </div>
            {(customAmount !== "" || (!selectedAmount && !customAmount)) && (
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Enter amount"
                  className="pl-7"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value)
                    setSelectedAmount(null)
                  }}
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Donor details */}
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                placeholder="Jane Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email address *</Label>
              <Input
                id="email"
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <p className="text-xs text-gray-400">
                We&apos;ll email you when milestones are completed so you can see your impact.
              </p>
            </div>
          </div>

          {/* Summary */}
          {finalAmount > 0 && (
            <div className="rounded-lg bg-gray-50 p-3 text-sm">
              <div className="flex justify-between text-gray-600 mb-1">
                <span>Donation</span>
                <span>{formatCurrency(finalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-400 text-xs mb-2">
                <span>Platform fee (2%)</span>
                <span>{formatCurrency(finalAmount * 0.02)}</span>
              </div>
              <div className="flex justify-between font-semibold text-gray-900 border-t pt-2">
                <span>Total charged</span>
                <span>{formatCurrency(finalAmount * 1.02)}</span>
              </div>
            </div>
          )}

          <Button
            type="submit"
            size="xl"
            className="w-full"
            disabled={loading || finalAmount < 1}
          >
            <Heart className="h-5 w-5 mr-2" />
            {loading ? "Redirecting to payment..." : `Donate ${finalAmount > 0 ? formatCurrency(finalAmount) : ""}`}
          </Button>

          <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400">
            <Lock className="h-3.5 w-3.5" />
            Secure payment powered by Stripe
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
