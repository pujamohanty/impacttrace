import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createAdminClient } from "@/lib/supabase/server"

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!)
}

export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get("stripe-signature")!
  const stripe = getStripe()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = await createAdminClient()

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session

    const { campaignId, donorEmail, donorName, campaignSlug } = session.metadata || {}

    if (!campaignId || !donorEmail) {
      return NextResponse.json({ received: true })
    }

    const amount = (session.amount_total || 0) / 100

    // Upsert donor
    const { data: donor } = await supabase
      .from("donors")
      .upsert({ email: donorEmail, name: donorName || null }, { onConflict: "email" })
      .select()
      .single()

    // Create donation record
    await supabase.from("donations").insert({
      campaign_id: campaignId,
      donor_id: donor?.id || null,
      amount,
      currency: "usd",
      stripe_payment_intent_id: session.payment_intent as string,
      status: "completed",
      donor_email: donorEmail,
      donor_name: donorName || null,
    })

    // Update campaign raised_amount
    const { data: existing } = await supabase
      .from("campaigns")
      .select("raised_amount")
      .eq("id", campaignId)
      .single()

    if (existing) {
      await supabase
        .from("campaigns")
        .update({ raised_amount: Number(existing.raised_amount) + amount })
        .eq("id", campaignId)
    }

    console.log(`Donation of $${amount} recorded for campaign ${campaignId} from ${donorEmail}`)
  }

  return NextResponse.json({ received: true })
}
