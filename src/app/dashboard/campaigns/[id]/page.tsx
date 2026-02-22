import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, formatDate, calculateProgress } from "@/lib/utils"
import { ArrowLeft, ExternalLink, Users, DollarSign } from "lucide-react"
import { MilestoneManager } from "./milestone-manager"
import { CampaignStatusToggle } from "./campaign-status-toggle"

export default async function CampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: org } = await supabase
    .from("organizations")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!org) redirect("/donor")

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*, milestones(*, milestone_evidence(*))")
    .eq("id", id)
    .eq("org_id", org.id)
    .single()

  if (!campaign) notFound()

  const { data: donations } = await supabase
    .from("donations")
    .select("amount, donor_name, donor_email, created_at, status")
    .eq("campaign_id", id)
    .eq("status", "completed")
    .order("created_at", { ascending: false })

  const totalRaised = (donations || []).reduce((sum, d) => sum + Number(d.amount), 0)
  const progress = calculateProgress(totalRaised, campaign.goal_amount)

  // Sort milestones by order_index
  const sortedMilestones = (campaign.milestones || []).sort(
    (a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index
  )

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/campaigns" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 truncate">{campaign.title}</h1>
            <StatusBadge status={campaign.status} />
          </div>
          <p className="text-gray-500 mt-0.5 text-sm">Created {formatDate(campaign.created_at)}</p>
        </div>
        <div className="flex gap-2">
          {campaign.status === "active" && (
            <Link href={`/give/${campaign.slug}`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-1" />
                View donation page
              </Button>
            </Link>
          )}
          <CampaignStatusToggle campaignId={campaign.id} currentStatus={campaign.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Funding progress */}
          <Card>
            <CardHeader>
              <CardTitle>Funding Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalRaised)}</p>
                  <p className="text-gray-500 text-sm">raised of {formatCurrency(campaign.goal_amount)} goal</p>
                </div>
                <p className="text-2xl font-bold text-emerald-600">{progress}%</p>
              </div>
              <Progress value={progress} className="h-3" />
              <div className="flex gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {(donations || []).length} donors
                </span>
                {campaign.end_date && (
                  <span>Ends {formatDate(campaign.end_date)}</span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Milestones */}
          <MilestoneManager
            campaignId={campaign.id}
            milestones={sortedMilestones}
            orgId={org.id}
          />
        </div>

        {/* Right: sidebar */}
        <div className="space-y-6">
          {/* Campaign info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Campaign Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Description</p>
                <p className="text-gray-800 mt-1">{campaign.description}</p>
              </div>
              <div>
                <p className="text-gray-500">Donation page URL</p>
                <p className="text-emerald-600 text-xs mt-1 break-all">
                  {process.env.NEXT_PUBLIC_APP_URL || "your-domain.com"}/give/{campaign.slug}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Recent donations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Recent Donations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!donations || donations.length === 0 ? (
                <p className="text-sm text-gray-500">No donations yet.</p>
              ) : (
                <div className="space-y-3">
                  {donations.slice(0, 8).map((d, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{d.donor_name || "Anonymous"}</p>
                        <p className="text-xs text-gray-400">{formatDate(d.created_at)}</p>
                      </div>
                      <span className="font-semibold text-emerald-700 ml-2">
                        {formatCurrency(Number(d.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "success" | "info" | "secondary" | "warning"> = {
    active: "success", draft: "secondary", completed: "info", paused: "warning",
  }
  return <Badge variant={variants[status] || "secondary"}>{status}</Badge>
}
