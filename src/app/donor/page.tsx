import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, formatDate, calculateProgress } from "@/lib/utils"
import { Heart, CheckCircle2, Clock, Circle, DollarSign } from "lucide-react"
import type { Milestone } from "@/types"

export default async function DonorPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // Get donations by this user's email
  const { data: donations } = await supabase
    .from("donations")
    .select(`
      *,
      campaigns(
        *,
        organizations(*),
        milestones(*, milestone_evidence(*))
      )
    `)
    .eq("donor_email", user.email!)
    .eq("status", "completed")
    .order("created_at", { ascending: false })

  const totalGiven = (donations || []).reduce((sum, d) => sum + Number(d.amount), 0)
  const uniqueCampaigns = new Set((donations || []).map((d) => d.campaign_id)).size

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Donations</h1>
        <p className="text-gray-500 mt-1">Track exactly how your donations are being used</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5 flex items-center gap-3">
            <div className="rounded-full bg-emerald-50 p-2">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total given</p>
              <p className="font-bold text-gray-900">{formatCurrency(totalGiven)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-3">
            <div className="rounded-full bg-blue-50 p-2">
              <Heart className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Projects supported</p>
              <p className="font-bold text-gray-900">{uniqueCampaigns}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-3">
            <div className="rounded-full bg-purple-50 p-2">
              <CheckCircle2 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Donations</p>
              <p className="font-bold text-gray-900">{(donations || []).length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Donation list */}
      {!donations || donations.length === 0 ? (
        <Card className="p-12 text-center">
          <Heart className="h-10 w-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-2">No donations yet.</p>
          <p className="text-sm text-gray-400">
            When you donate to a campaign, you&apos;ll be able to track its progress here.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Group by unique campaigns */}
          {Array.from(new Map(donations.map((d) => [d.campaign_id, d])).values()).map((donation) => {
            const campaign = donation.campaigns
            if (!campaign) return null

            const myDonations = donations.filter((d) => d.campaign_id === donation.campaign_id)
            const myTotal = myDonations.reduce((sum, d) => sum + Number(d.amount), 0)
            const progress = calculateProgress(campaign.raised_amount, campaign.goal_amount)

            const sortedMilestones = (campaign.milestones || []).sort(
              (a: Milestone, b: Milestone) => a.order_index - b.order_index
            )
            const completedCount = sortedMilestones.filter((m: Milestone) => m.status === "completed").length

            return (
              <Card key={donation.campaign_id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">{campaign.organizations?.name}</p>
                      <CardTitle className="text-lg">{campaign.title}</CardTitle>
                      <p className="text-sm text-emerald-700 font-medium mt-1">
                        Your contribution: {formatCurrency(myTotal)}
                        {myDonations.length > 1 && ` across ${myDonations.length} donations`}
                      </p>
                    </div>
                    <CampaignStatusBadge status={campaign.status} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Funding progress */}
                  <div>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-500">Campaign funding</span>
                      <span className="font-medium">
                        {formatCurrency(campaign.raised_amount)} of {formatCurrency(campaign.goal_amount)}
                      </span>
                    </div>
                    <Progress value={progress} />
                    <p className="text-xs text-gray-400 mt-1">{progress}% funded</p>
                  </div>

                  {/* Milestone timeline */}
                  {sortedMilestones.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-semibold text-gray-700">Project Milestones</h3>
                        <span className="text-xs text-gray-500">
                          {completedCount}/{sortedMilestones.length} complete
                        </span>
                      </div>

                      <div className="space-y-3">
                        {sortedMilestones.map((milestone: Milestone & { milestone_evidence: { type: string; url: string | null; narrative: string | null }[] }, index: number) => {
                          const evidence = milestone.milestone_evidence || []
                          const photos = evidence.filter((e) => e.type === "photo")
                          const narrative = evidence.find((e) => e.type === "narrative")

                          return (
                            <div key={milestone.id} className="flex gap-3">
                              <div className="flex flex-col items-center mt-0.5">
                                <MilestoneIcon status={milestone.status} />
                                {index < sortedMilestones.length - 1 && (
                                  <div className={`w-0.5 flex-1 mt-1 min-h-4 ${
                                    milestone.status === "completed" ? "bg-emerald-200" : "bg-gray-100"
                                  }`} />
                                )}
                              </div>
                              <div className={`flex-1 pb-3 rounded-lg px-3 py-2.5 ${
                                milestone.status === "completed"
                                  ? "bg-emerald-50 border border-emerald-100"
                                  : "bg-gray-50 border border-gray-100"
                              }`}>
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <p className="text-sm font-medium text-gray-900">{milestone.title}</p>
                                  <MilestoneBadge status={milestone.status} />
                                </div>
                                <p className="text-xs text-gray-500 mb-1.5">{milestone.description}</p>
                                <div className="flex gap-3 text-xs text-gray-400">
                                  <span>{formatCurrency(milestone.allocated_amount)} budgeted</span>
                                  <span>Due: {formatDate(milestone.target_date)}</span>
                                  {milestone.completed_at && (
                                    <span className="text-emerald-600 font-medium">
                                      Completed {formatDate(milestone.completed_at)}
                                    </span>
                                  )}
                                </div>

                                {/* Evidence photos */}
                                {photos.length > 0 && (
                                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                                    {photos.slice(0, 4).map((p) => (
                                      <img
                                        key={p.url}
                                        src={p.url!}
                                        alt="Project evidence"
                                        className="w-full h-16 object-cover rounded"
                                      />
                                    ))}
                                  </div>
                                )}

                                {/* Narrative */}
                                {narrative && (
                                  <div className="mt-2 text-xs bg-white rounded p-2 border border-gray-200 text-gray-600">
                                    <span className="text-gray-400 font-medium">Update: </span>
                                    {narrative.narrative}
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* View campaign link */}
                  {campaign.status === "active" && (
                    <Link
                      href={`/give/${campaign.slug}`}
                      className="text-sm text-emerald-600 hover:underline"
                    >
                      View campaign page →
                    </Link>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MilestoneIcon({ status }: { status: string }) {
  if (status === "completed") return <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
  if (status === "in_progress") return <Clock className="h-5 w-5 text-blue-500 flex-shrink-0" />
  return <Circle className="h-5 w-5 text-gray-300 flex-shrink-0" />
}

function MilestoneBadge({ status }: { status: string }) {
  if (status === "completed") return <Badge variant="success" className="text-xs py-0">Done</Badge>
  if (status === "in_progress") return <Badge variant="info" className="text-xs py-0">In progress</Badge>
  return <Badge variant="secondary" className="text-xs py-0">Upcoming</Badge>
}

function CampaignStatusBadge({ status }: { status: string }) {
  const variants: Record<string, "success" | "info" | "secondary" | "warning"> = {
    active: "success", draft: "secondary", completed: "info", paused: "warning",
  }
  return <Badge variant={variants[status] || "secondary"}>{status}</Badge>
}
