"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency, formatDate } from "@/lib/utils"
import { CheckCircle2, Clock, Circle, Upload, ChevronDown, ChevronUp, Plus, Image } from "lucide-react"
import type { Milestone, MilestoneEvidence } from "@/types"

interface Props {
  campaignId: string
  milestones: (Milestone & { milestone_evidence: MilestoneEvidence[] })[]
  orgId: string
}

export function MilestoneManager({ campaignId, milestones, orgId }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [narrative, setNarrative] = useState<Record<string, string>>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [activeUploadMilestone, setActiveUploadMilestone] = useState<string | null>(null)

  async function markComplete(milestoneId: string) {
    setSavingId(milestoneId)
    await supabase
      .from("milestones")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", milestoneId)

    // Save narrative if provided
    if (narrative[milestoneId]) {
      await supabase.from("milestone_evidence").insert({
        milestone_id: milestoneId,
        type: "narrative",
        narrative: narrative[milestoneId],
      })
    }

    // Notify donors via API
    await fetch("/api/milestones/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ milestoneId, campaignId }),
    })

    setSavingId(null)
    router.refresh()
  }

  async function handlePhotoUpload(milestoneId: string, file: File) {
    setUploadingId(milestoneId)
    const ext = file.name.split(".").pop()
    const path = `${orgId}/${milestoneId}/${Date.now()}.${ext}`

    const { data, error } = await supabase.storage
      .from("evidence")
      .upload(path, file, { upsert: true })

    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from("evidence").getPublicUrl(data.path)
      await supabase.from("milestone_evidence").insert({
        milestone_id: milestoneId,
        type: "photo",
        url: publicUrl,
      })
      router.refresh()
    }
    setUploadingId(null)
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Project Milestones</CardTitle>
        <span className="text-sm text-gray-500">
          {milestones.filter((m) => m.status === "completed").length}/{milestones.length} complete
        </span>
      </CardHeader>
      <CardContent className="space-y-3">
        {milestones.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No milestones defined yet.</p>
        )}

        {milestones.map((milestone, index) => {
          const isExpanded = expandedId === milestone.id
          const evidence = milestone.milestone_evidence || []
          const photos = evidence.filter((e) => e.type === "photo")
          const narrativeEvidence = evidence.find((e) => e.type === "narrative")

          return (
            <div
              key={milestone.id}
              className={`rounded-lg border transition-colors ${
                milestone.status === "completed"
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              {/* Header row */}
              <button
                className="w-full flex items-center gap-3 p-4 text-left"
                onClick={() => setExpandedId(isExpanded ? null : milestone.id)}
              >
                <MilestoneIcon status={milestone.status} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-medium">#{index + 1}</span>
                    <p className="font-medium text-gray-900 truncate">{milestone.title}</p>
                    <MilestoneBadge status={milestone.status} />
                  </div>
                  <div className="flex gap-3 mt-0.5 text-xs text-gray-500">
                    <span>{formatCurrency(milestone.allocated_amount)} allocated</span>
                    <span>Target: {formatDate(milestone.target_date)}</span>
                    {photos.length > 0 && <span>{photos.length} photo(s)</span>}
                  </div>
                </div>
                {isExpanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-100 pt-4 space-y-4">
                  <p className="text-sm text-gray-600">{milestone.description}</p>

                  {/* Photos */}
                  {photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {photos.map((photo) => (
                        <img
                          key={photo.id}
                          src={photo.url!}
                          alt="Evidence"
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                      ))}
                    </div>
                  )}

                  {/* Narrative */}
                  {narrativeEvidence && (
                    <div className="rounded-lg bg-white border border-gray-200 p-3">
                      <p className="text-xs text-gray-400 mb-1">Update from organization</p>
                      <p className="text-sm text-gray-700">{narrativeEvidence.narrative}</p>
                    </div>
                  )}

                  {/* Completion date */}
                  {milestone.completed_at && (
                    <p className="text-xs text-emerald-700 font-medium">
                      Completed on {formatDate(milestone.completed_at)}
                    </p>
                  )}

                  {/* Actions for incomplete milestones */}
                  {milestone.status !== "completed" && (
                    <div className="space-y-3 border-t pt-3">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                        Mark this milestone complete
                      </p>

                      {/* Photo upload */}
                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={activeUploadMilestone === milestone.id ? fileInputRef : undefined}
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (file) await handlePhotoUpload(milestone.id, file)
                          }}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveUploadMilestone(milestone.id)
                            fileInputRef.current?.click()
                          }}
                          disabled={uploadingId === milestone.id}
                        >
                          <Image className="h-4 w-4 mr-1" />
                          {uploadingId === milestone.id ? "Uploading..." : "Upload photo evidence"}
                        </Button>
                      </div>

                      {/* Narrative */}
                      <div>
                        <Textarea
                          placeholder="Write a short update for donors — what was accomplished?"
                          rows={3}
                          value={narrative[milestone.id] || ""}
                          onChange={(e) =>
                            setNarrative({ ...narrative, [milestone.id]: e.target.value })
                          }
                        />
                      </div>

                      <Button
                        size="sm"
                        onClick={() => markComplete(milestone.id)}
                        disabled={savingId === milestone.id}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        {savingId === milestone.id ? "Saving..." : "Mark complete & notify donors"}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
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
  return null
}
