"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

interface Props {
  campaignId: string
  currentStatus: string
}

export function CampaignStatusToggle({ campaignId, currentStatus }: Props) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function toggleStatus() {
    setLoading(true)
    const newStatus = currentStatus === "active" ? "paused" : "active"
    await supabase.from("campaigns").update({ status: newStatus }).eq("id", campaignId)
    setLoading(false)
    router.refresh()
  }

  if (currentStatus === "completed") return null

  return (
    <Button
      variant={currentStatus === "active" ? "outline" : "default"}
      size="sm"
      onClick={toggleStatus}
      disabled={loading}
    >
      {loading ? "..." : currentStatus === "active" ? "Pause campaign" : "Activate campaign"}
    </Button>
  )
}
