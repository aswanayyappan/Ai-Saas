-- Strategux AI - Database Initialization
-- Creates all required tables for the platform

-- ─── Users ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'founder' CHECK (role IN ('founder', 'investor', 'admin')),
  tier VARCHAR(20) NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium')),
  full_name VARCHAR(255),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ─── Startups ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  founder_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  industry VARCHAR(100),
  stage VARCHAR(50) CHECK (stage IN ('idea', 'mvp', 'seed', 'series_a', 'series_b', 'growth', 'ipo')),
  valuation NUMERIC(15, 2),
  funding_raised NUMERIC(15, 2) DEFAULT 0,
  team_size INTEGER DEFAULT 1,
  website VARCHAR(500),
  pitch_deck_url TEXT,
  business_plan TEXT,
  financial_data JSONB DEFAULT '{}',
  market_data JSONB DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_startups_founder ON startups(founder_id);
CREATE INDEX IF NOT EXISTS idx_startups_industry ON startups(industry);
CREATE INDEX IF NOT EXISTS idx_startups_stage ON startups(stage);

-- ─── Investors ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS investors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  risk_profile VARCHAR(50) CHECK (risk_profile IN ('conservative', 'moderate', 'aggressive', 'very_aggressive')),
  industries TEXT[] DEFAULT '{}',
  capital_min NUMERIC(15, 2),
  capital_max NUMERIC(15, 2),
  investment_thesis TEXT,
  portfolio_size INTEGER DEFAULT 0,
  preferred_stages TEXT[] DEFAULT '{}',
  location VARCHAR(255),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_investors_user ON investors(user_id);
CREATE INDEX IF NOT EXISTS idx_investors_risk ON investors(risk_profile);

-- ─── AI Jobs ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'done', 'failed')),
  payload JSONB DEFAULT '{}',
  result JSONB,
  error TEXT,
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_status_created ON ai_jobs(status, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_user ON ai_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_jobs_type ON ai_jobs(type);

-- ─── Founder Scores ──────────────────────────────────
CREATE TABLE IF NOT EXISTS founder_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  overall_score NUMERIC(5, 2),
  skill_gaps JSONB DEFAULT '[]',
  team_score NUMERIC(5, 2),
  hiring_recs JSONB DEFAULT '[]',
  strengths JSONB DEFAULT '[]',
  weaknesses JSONB DEFAULT '[]',
  analysis_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_founder_scores_startup ON founder_scores(startup_id);

-- ─── Investor Matches ────────────────────────────────
CREATE TABLE IF NOT EXISTS investor_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  match_score NUMERIC(5, 2) NOT NULL,
  match_reasons JSONB DEFAULT '[]',
  compatibility JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(startup_id, investor_id)
);
CREATE INDEX IF NOT EXISTS idx_investor_matches_startup ON investor_matches(startup_id);
CREATE INDEX IF NOT EXISTS idx_investor_matches_score ON investor_matches(match_score DESC);

-- ─── Portfolio Entries ───────────────────────────────
CREATE TABLE IF NOT EXISTS portfolio_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  invested_amount NUMERIC(15, 2) NOT NULL,
  equity_percentage NUMERIC(5, 2),
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_valuation NUMERIC(15, 2),
  roi_percentage NUMERIC(10, 2),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'exited', 'written_off')),
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(investor_id, startup_id)
);
CREATE INDEX IF NOT EXISTS idx_portfolio_investor ON portfolio_entries(investor_id);

-- ─── Why Invest Docs ─────────────────────────────────
CREATE TABLE IF NOT EXISTS why_invest_docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES startups(id) ON DELETE CASCADE,
  points JSONB DEFAULT '[]',
  summary TEXT,
  risk_factors JSONB DEFAULT '[]',
  generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  version INTEGER DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_why_invest_startup ON why_invest_docs(startup_id);

-- ─── Notifications ───────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  data JSONB DEFAULT '{}',
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, read) WHERE read = false;

-- ─── Usage Tracking (for rate limits) ────────────────
CREATE TABLE IF NOT EXISTS usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature VARCHAR(100) NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_usage_user_feature ON usage_tracking(user_id, feature, used_at);

-- ─── Updated_at trigger function ─────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_startups_updated_at BEFORE UPDATE ON startups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_investors_updated_at BEFORE UPDATE ON investors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_portfolio_updated_at BEFORE UPDATE ON portfolio_entries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
