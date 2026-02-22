"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { slugify } from "@/lib/utils"
import { Plus, Trash2, AlertCircle, ArrowLeft, GripVertical } from "lucide-react"

interface MilestoneInput {
  title: string
  description: string
  allocated_amount: string
  target_date: string
}

export default function NewCampaignPage() {
  const router = useRouter()
  const supabase = createClient()

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [goalAmount, setGoalAmount] = useState("")
  const [endDate, setEndDate] = useState("")
  const [milestones, setMilestones] = useState<MilestoneInput[]>([
    { title: "", description: "", allocated_amount: "", target_date: "" },
  ])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  function addMilestone() {
    setMilestones([...milestones, { title: "", description: "", allocated_amount: "", target_date: "" }])
  }

  function removeMilestone(index: number) {
    setMilestones(milestones.filter((_, i) => i !== index))
  }

  function updateMilestone(index: number, field: keyof MilestoneInput, value: string) {
    const updated = [...milestones]
    updated[index][field] = value
    setMilestones(updated)
  }

  async function handleSubmit(e: React.FormEvent, status: "draft" | "active") {
    e.preventDefault()
    setLoading(true)
    setError("")

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push("/login"); return }

    const { data: org } = await supabase
      .from("organizations")
      .select("id")
      .eq("user_id", user.id)
      .single()

    if (!org) { setError("Organization not found."); setLoading(false); return }

    const slug = slugify(title) + "-" + Date.now().toString(36)

    const { data: campaign, error: campaignError } = await supabase
      .from("campaigns")
      .insert({
        org_id: org.id,
        slug,
        title,
        description,
        goal_amount: parseFloat(goalAmount),
        end_date: endDate || null,
        status,
      })
      .select()
      .single()

    if (campaignError) {
      setError("Failed to create campaign: " + campaignError.message)
      setLoading(false)
      return
    }

    const validMilestones = milestones.filter((m) => m.title.trim())
    if (validMilestones.length > 0) {
      const { error: milestonesError } = await supabase.from("milestones").insert(
        validMilestones.map((m, i) => ({
          campaign_id: campaign.id,
          title: m.title,
          description: m.description,
          allocated_amount: parseFloat(m.allocated_amount) || 0,
          target_date: m.target_date,
          order_index: i,
        }))
      )
      if (milestonesError) {
        setError("Campaign created but milestones failed: " + milestonesError.message)
        setLoading(false)
        return
      }
    }

    router.push(`/dashboard/campaigns/${campaign.id}`)
    router.refresh()
  }

  const totalAllocated = milestones.reduce((sum, m) => sum + (parseFloat(m.allocated_amount) || 0), 0)
  const goal = parseFloat(goalAmount) || 0

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Campaign</h1>
          <p className="text-gray-500 mt-0.5">Set up your fundraising campaign with milestones</p>
        </div>
      </div>

      <form className="space-y-6">
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Campaign Details */}
        <Card>
          <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
            <CardDescription>Tell donors about your project</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Campaign title *</Label>
              <Input
                id="title"
                placeholder="Build a new school library in Nairobi"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe what you're building, why it matters, and who will benefit..."
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="goal">Fundraising goal (USD) *</Label>
                <Input
                  id="goal"
                  type="number"
                  min="100"
                  step="100"
                  placeholder="50000"
                  value={goalAmount}
                  onChange={(e) => setGoalAmount(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endDate">Campaign end date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Milestones */}
        <Card>
          <CardHeader>
            <CardTitle>Project Milestones</CardTitle>
            <CardDescription>
              Break your project into concrete stages. Donors will be notified when each milestone is completed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {milestones.map((milestone, index) => (
              <div key={index} className="relative rounded-lg border border-gray-200 p-4 bg-gray-50">
                <div className="flex items-center gap-2 mb-3">
                  <GripVertical className="h-4 w-4 text-gray-300" />
                  <span className="text-sm font-medium text-gray-700">Milestone {index + 1}</span>
                  {milestones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMilestone(index)}
                      className="ml-auto text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="grid gap-3">
                  <Input
                    placeholder="Milestone title (e.g. Foundation complete)"
                    value={milestone.title}
                    onChange={(e) => updateMilestone(index, "title", e.target.value)}
                  />
                  <Textarea
                    placeholder="What will be accomplished at this stage?"
                    rows={2}
                    value={milestone.description}
                    onChange={(e) => updateMilestone(index, "description", e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs text-gray-500 mb-1 block">Budget allocated (USD)</Label>
                      <Input
                        type="number"
                        min="0"
                        placeholder="15000"
                        value={milestone.allocated_amount}
                        onChange={(e) => updateMilestone(index, "allocated_amount", e.target.value)}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 mb-1 block">Target completion date</Label>
                      <Input
                        type="date"
                        value={milestone.target_date}
                        onChange={(e) => updateMilestone(index, "target_date", e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addMilestone}
              className="w-full rounded-lg border-2 border-dashed border-gray-300 p-3 text-sm text-gray-500 hover:border-emerald-400 hover:text-emerald-600 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add another milestone
            </button>

            {goal > 0 && (
              <div className={`text-sm p-3 rounded-lg ${totalAllocated > goal ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}>
                Total allocated: <strong>${totalAllocated.toLocaleString()}</strong> of ${goal.toLocaleString()} goal
                {totalAllocated > goal && " — exceeds goal amount!"}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={(e) => handleSubmit(e, "draft")}
            disabled={loading || !title || !description || !goalAmount}
          >
            Save as draft
          </Button>
          <Button
            type="button"
            onClick={(e) => handleSubmit(e, "active")}
            disabled={loading || !title || !description || !goalAmount}
          >
            {loading ? "Creating..." : "Publish campaign"}
          </Button>
        </div>
      </form>
    </div>
  )
}
