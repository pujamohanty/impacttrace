"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { CheckCircle2, AlertCircle } from "lucide-react"
import type { Organization } from "@/types"

export default function SettingsPage() {
  const supabase = createClient()
  const [org, setOrg] = useState<Organization | null>(null)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [website, setWebsite] = useState("")
  const [ein, setEin] = useState("")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from("organizations").select("*").eq("user_id", user.id).single()
      if (data) {
        setOrg(data)
        setName(data.name || "")
        setDescription(data.description || "")
        setWebsite(data.website || "")
        setEin(data.ein || "")
      }
    }
    load()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!org) return
    setSaving(true)
    setMessage(null)

    const { error } = await supabase
      .from("organizations")
      .update({ name, description, website, ein })
      .eq("id", org.id)

    if (error) {
      setMessage({ type: "error", text: error.message })
    } else {
      setMessage({ type: "success", text: "Settings saved successfully." })
    }
    setSaving(false)
  }

  async function connectStripe() {
    const res = await fetch("/api/stripe/connect", { method: "POST" })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Settings</h1>
      <p className="text-gray-500 mb-8">Manage your organization profile and payment settings</p>

      <div className="space-y-6">
        {/* Organization profile */}
        <Card>
          <CardHeader>
            <CardTitle>Organization Profile</CardTitle>
            <CardDescription>This information is shown to donors on your campaign pages</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              {message && (
                <div className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                  message.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                    : "bg-red-50 border border-red-200 text-red-700"
                }`}>
                  {message.type === "success"
                    ? <CheckCircle2 className="h-4 w-4" />
                    : <AlertCircle className="h-4 w-4" />
                  }
                  {message.text}
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Organization name *</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  placeholder="Tell donors about your mission..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Website</Label>
                  <Input
                    type="url"
                    placeholder="https://yourorg.org"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>EIN (Tax ID)</Label>
                  <Input
                    placeholder="12-3456789"
                    value={ein}
                    onChange={(e) => setEin(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Stripe Connect */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Account</CardTitle>
            <CardDescription>Connect your Stripe account to receive donations directly</CardDescription>
          </CardHeader>
          <CardContent>
            {org?.stripe_onboarding_complete ? (
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">Stripe account connected. You can receive donations.</span>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  Connect your Stripe account to receive donations directly. ImpactTrace charges a 2% platform fee per donation.
                </p>
                <Button onClick={connectStripe} variant="outline">
                  Connect Stripe Account
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
