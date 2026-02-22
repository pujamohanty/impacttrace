import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { formatCurrency, formatDate, calculateProgress } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2, Clock, Circle, Users, Calendar, Building2 } from "lucide-react"
import { DonationForm } from "./donation-form"
import type { Milestone } from "@/types"

export default async function GivePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*, organizations(*), milestones(*, milestone_evidence(*))")
    .eq("slug", slug)
    .eq("status", "active")
    .single()

  if (!campaign) notFound()

  const { data: donations } = await supabase
    .from("donations")
    .select("amount")
    .eq("campaign_id", campaign.id)
    .eq("status", "completed")

  const totalRaised = (donations || []).reduce((sum, d) => sum + Number(d.amount), 0)
  const donorCount = (donations || []).length
  const progress = calculateProgress(totalRaised, campaign.goal_amount)

  const sortedMilestones = (campaign.milestones || []).sort(
    (a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="mx-auto max-w-6xl flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
            <span className="text-white text-xs font-bold">IT</span>
          </div>
          <span className="font-bold text-gray-900">ImpactTrace</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Left: Campaign info + milestones */}
          <div className="lg:col-span-3 space-y-6">
            {/* Cover image placeholder */}
            {campaign.cover_image_url ? (
              <img
                src={campaign.cover_image_url}
                alt={campaign.title}
                className="w-full h-64 object-cover rounded-xl"
              />
            ) : (
              <div className="w-full h-48 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-700 flex items-center justify-center">
                <p className="text-white font-bold text-2xl text-center px-8">{campaign.title}</p>
              </div>
            )}

            {/* Campaign header */}
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <Building2 className="h-4 w-4" />
                {campaign.organizations?.name}
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-3">{campaign.title}</h1>
              <p className="text-gray-600 leading-relaxed">{campaign.description}</p>
            </div>

            {/* Funding stats */}
            <Card>
              <CardContent className="p-5">
                <div className="flex justify-between items-end mb-3">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRaised)}</p>
                    <p className="text-sm text-gray-500">raised of {formatCurrency(campaign.goal_amount)} goal</p>
                  </div>
                  <p className="text-xl font-bold text-emerald-600">{progress}%</p>
                </div>
                <Progress value={progress} className="h-2.5 mb-3" />
                <div className="flex gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {donorCount} donors
                  </span>
                  {campaign.end_date && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Ends {formatDate(campaign.end_date)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Milestone timeline */}
            {sortedMilestones.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Project Milestones</h2>
                <div className="space-y-4">
                  {sortedMilestones.map((milestone: Milestone & { milestone_evidence: { type: string; url: string | null; narrative: string | null }[] }, index: number) => {
                    const photos = (milestone.milestone_evidence || []).filter((e) => e.type === "photo")
                    const narrative = (milestone.milestone_evidence || []).find((e) => e.type === "narrative")

                    return (
                      <div key={milestone.id} className="flex gap-4">
                        {/* Timeline connector */}
                        <div className="flex flex-col items-center">
                          <MilestoneIcon status={milestone.status} />
                          {index < sortedMilestones.length - 1 && (
                            <div className={`w-0.5 h-full mt-1 ${
                              milestone.status === "completed" ? "bg-emerald-300" : "bg-gray-200"
                            }`} />
                          )}
                        </div>

                        {/* Milestone content */}
                        <div className={`flex-1 pb-6 rounded-lg p-4 border ${
                          milestone.status === "completed"
                            ? "bg-emerald-50 border-emerald-200"
                            : "bg-white border-gray-200"
                        }`}>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{milestone.title}</h3>
                            <MilestoneBadge status={milestone.status} />
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{milestone.description}</p>

                          <div className="flex gap-4 text-xs text-gray-400 mb-3">
                            <span>{formatCurrency(milestone.allocated_amount)} budgeted</span>
                            <span>Target: {formatDate(milestone.target_date)}</span>
                            {milestone.completed_at && (
                              <span className="text-emerald-600 font-medium">
                                Completed {formatDate(milestone.completed_at)}
                              </span>
                            )}
                          </div>

                          {/* Evidence photos */}
                          {photos.length > 0 && (
                            <div className="grid grid-cols-3 gap-2 mb-3">
                              {photos.map((photo) => (
                                <img
                                  key={photo.url}
                                  src={photo.url!}
                                  alt="Evidence"
                                  className="w-full h-20 object-cover rounded-lg"
                                />
                              ))}
                            </div>
                          )}

                          {/* Narrative update */}
                          {narrative && (
                            <div className="bg-white rounded-lg border border-gray-200 p-3">
                              <p className="text-xs text-gray-400 mb-1">Update from the team</p>
                              <p className="text-sm text-gray-700">{narrative.narrative}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Donation form */}
          <div className="lg:col-span-2">
            <div className="sticky top-6">
              <DonationForm
                campaignId={campaign.id}
                campaignTitle={campaign.title}
                orgStripeAccountId={campaign.organizations?.stripe_account_id}
                stripeOnboardingComplete={campaign.organizations?.stripe_onboarding_complete}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function MilestoneIcon({ status }: { status: string }) {
  if (status === "completed") return <CheckCircle2 className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-3" />
  if (status === "in_progress") return <Clock className="h-6 w-6 text-blue-500 flex-shrink-0 mt-3" />
  return <Circle className="h-6 w-6 text-gray-300 flex-shrink-0 mt-3" />
}

function MilestoneBadge({ status }: { status: string }) {
  if (status === "completed") return <Badge variant="success">Completed</Badge>
  if (status === "in_progress") return <Badge variant="info">In progress</Badge>
  return <Badge variant="secondary">Upcoming</Badge>
}
