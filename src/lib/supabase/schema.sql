-- ImpactTrace Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations (nonprofits)
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  website TEXT,
  ein TEXT,
  logo_url TEXT,
  stripe_account_id TEXT,
  stripe_onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  goal_amount DECIMAL(12,2) NOT NULL,
  raised_amount DECIMAL(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'usd',
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'paused')),
  cover_image_url TEXT,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Milestones
CREATE TABLE IF NOT EXISTS milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  allocated_amount DECIMAL(12,2) NOT NULL,
  target_date DATE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  completed_at TIMESTAMPTZ,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Milestone Evidence (photos, documents, narratives)
CREATE TABLE IF NOT EXISTS milestone_evidence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  milestone_id UUID REFERENCES milestones(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('photo', 'document', 'narrative')),
  url TEXT,
  narrative TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Donors
CREATE TABLE IF NOT EXISTS donors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  name TEXT,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(email)
);

-- Donations
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  donor_id UUID REFERENCES donors(id) ON DELETE SET NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency TEXT DEFAULT 'usd',
  stripe_payment_intent_id TEXT UNIQUE,
  stripe_charge_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded')),
  donor_email TEXT NOT NULL,
  donor_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_campaigns_org_id ON campaigns(org_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_slug ON campaigns(slug);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_milestones_campaign_id ON milestones(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_campaign_id ON donations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_donor_id ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donations_status ON donations(status);
CREATE INDEX IF NOT EXISTS idx_donors_email ON donors(email);
CREATE INDEX IF NOT EXISTS idx_donors_user_id ON donors(user_id);
CREATE INDEX IF NOT EXISTS idx_organizations_user_id ON organizations(user_id);

-- Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestone_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;

-- Organizations policies
CREATE POLICY "Public orgs are viewable by everyone"
  ON organizations FOR SELECT USING (true);

CREATE POLICY "Users can insert their own org"
  ON organizations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own org"
  ON organizations FOR UPDATE USING (auth.uid() = user_id);

-- Campaigns policies
CREATE POLICY "Active campaigns viewable by everyone"
  ON campaigns FOR SELECT USING (status = 'active' OR org_id IN (
    SELECT id FROM organizations WHERE user_id = auth.uid()
  ));

CREATE POLICY "Org owners can insert campaigns"
  ON campaigns FOR INSERT WITH CHECK (org_id IN (
    SELECT id FROM organizations WHERE user_id = auth.uid()
  ));

CREATE POLICY "Org owners can update their campaigns"
  ON campaigns FOR UPDATE USING (org_id IN (
    SELECT id FROM organizations WHERE user_id = auth.uid()
  ));

-- Milestones policies
CREATE POLICY "Milestones viewable by everyone"
  ON milestones FOR SELECT USING (true);

CREATE POLICY "Org owners can manage milestones"
  ON milestones FOR ALL USING (campaign_id IN (
    SELECT c.id FROM campaigns c
    JOIN organizations o ON c.org_id = o.id
    WHERE o.user_id = auth.uid()
  ));

-- Milestone evidence policies
CREATE POLICY "Evidence viewable by everyone"
  ON milestone_evidence FOR SELECT USING (true);

CREATE POLICY "Org owners can manage evidence"
  ON milestone_evidence FOR ALL USING (milestone_id IN (
    SELECT m.id FROM milestones m
    JOIN campaigns c ON m.campaign_id = c.id
    JOIN organizations o ON c.org_id = o.id
    WHERE o.user_id = auth.uid()
  ));

-- Donors policies
CREATE POLICY "Donors can view their own record"
  ON donors FOR SELECT USING (
    user_id = auth.uid() OR email = (
      SELECT email FROM auth.users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert a donor record"
  ON donors FOR INSERT WITH CHECK (true);

CREATE POLICY "Donors can update their own record"
  ON donors FOR UPDATE USING (
    user_id = auth.uid()
  );

-- Donations policies
CREATE POLICY "Donors can view their own donations"
  ON donations FOR SELECT USING (
    donor_email = (SELECT email FROM auth.users WHERE id = auth.uid())
    OR campaign_id IN (
      SELECT c.id FROM campaigns c
      JOIN organizations o ON c.org_id = o.id
      WHERE o.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert a donation"
  ON donations FOR INSERT WITH CHECK (true);

CREATE POLICY "Service role can update donations"
  ON donations FOR UPDATE USING (true);

-- Storage bucket for evidence uploads (run this too)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('evidence', 'evidence', true);
-- CREATE POLICY "Anyone can view evidence" ON storage.objects FOR SELECT USING (bucket_id = 'evidence');
-- CREATE POLICY "Authenticated users can upload evidence" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'evidence' AND auth.role() = 'authenticated');
