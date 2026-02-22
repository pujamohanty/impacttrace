import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, calculateProgress, formatDate } from "@/lib/utils"
import { Plus, ExternalLink } from "lucide-react"

export default async function CampaignsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: org } = await supabase
    .from("organizations")
    .select("id")
    .eq("user_id", user.id)
    .single()

  if (!org) redirect("/donor")

  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("*, milestones(*)")
    .eq("org_id", org.id)
    .order("created_at", { ascending: false })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-gray-500 mt-1">Manage your fundraising campaigns and milestones</p>
        </div>
        <Link href="/dashboard/campaigns/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </Link>
      </div>

      {!campaigns || campaigns.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-gray-500 mb-4">No campaigns yet.</p>
          <Link href="/dashboard/campaigns/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create your first campaign
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {campaigns.map((campaign) => {
            const progress = calculateProgress(campaign.raised_amount, campaign.goal_amount)
            const completedMilestones = (campaign.milestones || []).filter(
              (m: { status: string }) => m.status === "completed"
            ).length

            return (
              <Card key={campaign.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-gray-900 truncate">{campaign.title}</h3>
                        <StatusBadge status={campaign.status} />
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-4">{campaign.description}</p>

                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-4">
                        <Stat label="Goal" value={formatCurrency(campaign.goal_amount)} />
                        <Stat label="Raised" value={formatCurrency(campaign.raised_amount)} />
                        <Stat label="Milestones" value={`${completedMilestones}/${(campaign.milestones || []).length}`} />
                        <Stat label="Created" value={formatDate(campaign.created_at)} />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Funding progress</span>
                          <span>{progress}%</span>
                        </div>
                        <Progress value={progress} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link href={`/dashboard/campaigns/${campaign.id}`}>
                        <Button variant="outline" size="sm">Manage</Button>
                      </Link>
                      {campaign.status === "active" && (
                        <Link href={`/give/${campaign.slug}`} target="_blank">
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-3.5 w-3.5 mr-1" />
                            View page
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "success" | "info" | "secondary" | "warning"> = {
    active: "success",
    draft: "secondary",
    completed: "info",
    paused: "warning",
  }
  return <Badge variant={variants[status] || "secondary"}>{status}</Badge>
}
