import { NextResponse } from "next/server"
import Stripe from "stripe"
import { createAdminClient } from "@/lib/supabase/server"

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!)
}

export async function POST(req: Request) {
  try {
    const { campaignId, amount, donorEmail, donorName, stripeAccountId } = await req.json()

    if (!campaignId || !amount || !donorEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const stripe = getStripe()
    const supabase = await createAdminClient()

    // Get campaign and org details
    const { data: campaign } = await supabase
      .from("campaigns")
      .select("*, organizations(*)")
      .eq("id", campaignId)
      .single()

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    const platformFee = Math.round(amount * parseFloat(process.env.STRIPE_PLATFORM_FEE_PERCENT || "0.02"))

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: donorEmail,
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: amount,
            product_data: {
              name: `Donation to: ${campaign.title}`,
              description: `${campaign.organizations?.name} — ImpactTrace`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        campaignId,
        donorEmail,
        donorName: donorName || "",
        campaignSlug: campaign.slug,
      },
      success_url: `${appUrl}/give/${campaign.slug}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/give/${campaign.slug}`,
    }

    // Use Stripe Connect if the org has a connected account
    if (stripeAccountId && campaign.organizations?.stripe_onboarding_complete) {
      sessionParams.payment_intent_data = {
        application_fee_amount: platformFee,
        transfer_data: { destination: stripeAccountId },
      }
    }

    const session = await stripe.checkout.sessions.create(sessionParams)

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("Checkout error:", error)
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 })
  }
}
