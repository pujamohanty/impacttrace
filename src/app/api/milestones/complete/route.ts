import { NextResponse } from "next/server"
import { createClient, createAdminClient } from "@/lib/supabase/server"
import { Resend } from "resend"

export async function POST(req: Request) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const { milestoneId, campaignId } = await req.json()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const adminSupabase = await createAdminClient()

    // Get milestone and campaign details
    const { data: milestone } = await adminSupabase
      .from("milestones")
      .select("*, campaigns(*, organizations(*))")
      .eq("id", milestoneId)
      .single()

    if (!milestone) return NextResponse.json({ error: "Milestone not found" }, { status: 404 })

    // Get all donors for this campaign
    const { data: donations } = await adminSupabase
      .from("donations")
      .select("donor_email, donor_name")
      .eq("campaign_id", campaignId)
      .eq("status", "completed")

    if (!donations || donations.length === 0) {
      return NextResponse.json({ sent: 0 })
    }

    const uniqueDonors = [...new Map(donations.map((d) => [d.donor_email, d])).values()]
    const campaign = milestone.campaigns
    const org = campaign?.organizations

    // Send emails to all donors
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    let sentCount = 0

    for (const donor of uniqueDonors) {
      try {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL || "noreply@impacttrace.app",
          to: donor.donor_email,
          subject: `Milestone completed: ${milestone.title} — ${campaign?.title}`,
          html: buildMilestoneEmail({
            donorName: donor.donor_name || "Donor",
            milestoneTitle: milestone.title,
            campaignTitle: campaign?.title || "",
            orgName: org?.name || "",
            milestoneDescription: milestone.title,
            campaignUrl: `${appUrl}/give/${campaign?.slug}`,
            donorPortalUrl: `${appUrl}/donor`,
          }),
        })
        sentCount++
      } catch (emailError) {
        console.error(`Failed to send email to ${donor.donor_email}:`, emailError)
      }
    }

    return NextResponse.json({ sent: sentCount })
  } catch (error) {
    console.error("Milestone complete error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function buildMilestoneEmail({
  donorName,
  milestoneTitle,
  campaignTitle,
  orgName,
  campaignUrl,
  donorPortalUrl,
}: {
  donorName: string
  milestoneTitle: string
  campaignTitle: string
  orgName: string
  milestoneDescription: string
  campaignUrl: string
  donorPortalUrl: string
}) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #111;">
  <div style="background: #059669; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
    <h1 style="color: white; margin: 0; font-size: 22px;">Milestone Completed!</h1>
    <p style="color: #a7f3d0; margin: 8px 0 0;">Your donation is making a real difference</p>
  </div>

  <p style="font-size: 16px;">Hi ${donorName},</p>

  <p>Great news — <strong>${orgName}</strong> has just completed a milestone on the campaign you supported:</p>

  <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 20px 0;">
    <p style="margin: 0 0 4px; font-size: 12px; color: #059669; text-transform: uppercase; letter-spacing: 0.05em;">Campaign</p>
    <p style="margin: 0 0 12px; font-size: 16px; font-weight: bold; color: #111;">${campaignTitle}</p>
    <p style="margin: 0 0 4px; font-size: 12px; color: #059669; text-transform: uppercase; letter-spacing: 0.05em;">Milestone Completed</p>
    <p style="margin: 0; font-size: 16px; font-weight: bold; color: #111;">✓ ${milestoneTitle}</p>
  </div>

  <p style="color: #555; font-size: 15px;">
    Because you donated to this campaign, you can see the evidence, photos, and updates from the team directly on the campaign page.
  </p>

  <div style="text-align: center; margin: 28px 0;">
    <a href="${campaignUrl}" style="background: #059669; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px;">
      View Progress Update
    </a>
  </div>

  <p style="color: #555; font-size: 14px;">
    You can also view all your donations and track progress in your
    <a href="${donorPortalUrl}" style="color: #059669;">donor portal</a>.
  </p>

  <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
  <p style="color: #9ca3af; font-size: 12px; text-align: center;">
    ImpactTrace — Transparent giving for education &amp; infrastructure<br>
    You received this because you donated to this campaign.
  </p>
</body>
</html>
  `
}
