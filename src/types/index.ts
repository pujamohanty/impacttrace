export type UserRole = "nonprofit" | "donor"

export interface Organization {
  id: string
  name: string
  description: string | null
  website: string | null
  ein: string | null
  stripe_account_id: string | null
  stripe_onboarding_complete: boolean
  logo_url: string | null
  created_at: string
  user_id: string
}

export interface Campaign {
  id: string
  slug: string
  org_id: string
  title: string
  description: string
  goal_amount: number
  raised_amount: number
  currency: string
  status: "draft" | "active" | "completed" | "paused"
  cover_image_url: string | null
  start_date: string | null
  end_date: string | null
  created_at: string
  organization?: Organization
  milestones?: Milestone[]
  _count?: { donations: number }
}

export interface Milestone {
  id: string
  campaign_id: string
  title: string
  description: string
  allocated_amount: number
  target_date: string
  status: "pending" | "in_progress" | "completed"
  completed_at: string | null
  order_index: number
  created_at: string
  evidence?: MilestoneEvidence[]
}

export interface MilestoneEvidence {
  id: string
  milestone_id: string
  type: "photo" | "document" | "narrative"
  url: string | null
  narrative: string | null
  uploaded_at: string
}

export interface Donor {
  id: string
  email: string
  name: string | null
  user_id: string | null
  created_at: string
}

export interface Donation {
  id: string
  campaign_id: string
  donor_id: string | null
  amount: number
  currency: string
  stripe_payment_intent_id: string | null
  status: "pending" | "completed" | "refunded"
  donor_email: string
  donor_name: string | null
  created_at: string
  campaign?: Campaign
}
