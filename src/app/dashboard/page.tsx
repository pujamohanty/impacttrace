import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { formatCurrency, calculateProgress } from "@/lib/utils"
import { Plus, DollarSign, Target, Users, TrendingUp } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: org } = await supabase
    .from("organizations")
    .select("*")
    .eq("user_id", user.id)
    .single()

  if (!org) redirect("/donor")

  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("*, milestones(*)")
    .eq("org_id", org.id)
    .order("created_at", { ascending: false })

  const { data: donations } = await supabase
    .from("donations")
    .select("amount, status")
    .in("campaign_id", (campaigns || []).map((c) => c.id))
    .eq("status", "completed")

  const totalRaised = (donations || []).reduce((sum, d) => sum + Number(d.amount), 0)
  const activeCampaigns = (campaigns || []).filter((c) => c.status === "active").length
  const totalDonors = (donations || []).length

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
          <p className="text-gray-500 mt-1">Welcome back, {org.name}</p>
        </div>
        <Link href="/dashboard/campaigns/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <StatCard
          title="Total Raised"
          value={formatCurrency(totalRaised)}
          icon={<DollarSign className="h-5 w-5 text-emerald-600" />}
        />
        <StatCard
          title="Active Campaigns"
          value={activeCampaigns.toString()}
          icon={<Target className="h-5 w-5 text-blue-600" />}
        />
        <StatCard
          title="Total Donations"
          value={totalDonors.toString()}
          icon={<Users className="h-5 w-5 text-purple-600" />}
        />
      </div>

      {/* Campaigns */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Your Campaigns</h2>
          <Link href="/dashboard/campaigns">
            <Button variant="ghost" size="sm">View all</Button>
          </Link>
        </div>

        {!campaigns || campaigns.length === 0 ? (
          <Card className="p-12 text-center">
            <TrendingUp className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">No campaigns yet. Create your first one to start accepting donations.</p>
            <Link href="/dashboard/campaigns/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.slice(0, 6).map((campaign) => (
              <Link key={campaign.id} href={`/dashboard/campaigns/${campaign.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">{campaign.title}</CardTitle>
                      <StatusBadge status={campaign.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-gray-500">Raised</span>
                        <span className="font-medium">
                          {formatCurrency(campaign.raised_amount)} of {formatCurrency(campaign.goal_amount)}
                        </span>
                      </div>
                      <Progress value={calculateProgress(campaign.raised_amount, campaign.goal_amount)} />
                      <p className="text-xs text-gray-400 mt-1">
                        {calculateProgress(campaign.raised_amount, campaign.goal_amount)}% funded
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{(campaign.milestones || []).length} milestones</span>
                      <span>
                        {(campaign.milestones || []).filter((m: { status: string }) => m.status === "completed").length} completed
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          </div>
          <div className="rounded-full bg-gray-50 p-3">{icon}</div>
        </div>
      </CardContent>
    </Card>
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
