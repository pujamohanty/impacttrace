import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createClient } from "@/lib/supabase/server"

export async function POST() {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: org } = await supabase
      .from("organizations")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (!org) return NextResponse.json({ error: "Organization not found" }, { status: 404 })

    let accountId = org.stripe_account_id

    // Create Stripe Connect account if not exists
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "express",
        email: user.email,
        metadata: { orgId: org.id },
      })
      accountId = account.id

      await supabase
        .from("organizations")
        .update({ stripe_account_id: accountId })
        .eq("id", org.id)
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${appUrl}/dashboard/settings`,
      return_url: `${appUrl}/api/stripe/connect/return?orgId=${org.id}`,
      type: "account_onboarding",
    })

    return NextResponse.json({ url: accountLink.url })
  } catch (error) {
    console.error("Stripe connect error:", error)
    return NextResponse.json({ error: "Failed to create Stripe connection" }, { status: 500 })
  }
}
