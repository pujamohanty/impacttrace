import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createAdminClient } from "@/lib/supabase/server"

export async function GET(req: Request) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  const url = new URL(req.url)
  const orgId = url.searchParams.get("orgId")

  if (orgId) {
    const supabase = await createAdminClient()
    const { data: org } = await supabase
      .from("organizations")
      .select("stripe_account_id")
      .eq("id", orgId)
      .single()

    if (org?.stripe_account_id) {
      const account = await stripe.accounts.retrieve(org.stripe_account_id)
      if (account.details_submitted) {
        await supabase
          .from("organizations")
          .update({ stripe_onboarding_complete: true })
          .eq("id", orgId)
      }
    }
  }

  return NextResponse.redirect(new URL("/dashboard/settings", req.url))
}
