export type UserRole = 'STUDENT' | 'ADMIN';

export type OpportunityCategory = 
  | 'Hackathons'
  | 'Scholarships'
  | 'Coding Contests'
  | 'Research Programs'
  | 'Fellowships'
  | 'Certifications';

export type OpportunityMode = 'Online' | 'Hybrid' | 'In-Person';
export type OpportunityFeeType = 'Free' | 'Paid';
export type ApplicationStatus = 'Saved' | 'Applied' | 'Under Review' | 'Selected' | 'Rejected' | 'Completed';

export interface SkillItem {
  name: string;
  level: string;
}

export interface StudentProfile {
  id?: number;
  college?: string;
  degree?: string;
  branch?: string;
  graduation_year?: number;
  cgpa?: number;
  country?: string;
  city?: string;
  skills: SkillItem[];
  interests: string[];
  category_preferences: string[];
  goals: string[];
  profile_strength: number;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  profile?: StudentProfile;
}

export interface Opportunity {
  id: number;
  title: string;
  organization: string;
  category: OpportunityCategory;
  description: string;
  requirements: string;
  benefits?: string;
  mode: OpportunityMode;
  location: string;
  deadline: string;
  fee_type: OpportunityFeeType;
  amount_or_prize?: string;
  status: string;
  is_demo: boolean;
  url?: string;
  min_cgpa: number;
  allowed_degrees: string[];
  allowed_branches: string[];
  allowed_grad_years: number[];
  required_skills: string[];
  is_saved?: boolean;
  application_status?: ApplicationStatus | null;
}

export interface EligibilityResult {
  eligible: boolean;
  status: string;
  score: number;
  reasons: string[];
  missing_criteria: string[];
}

export interface SkillGapItem {
  skill: string;
  status: 'MATCHED' | 'MISSING';
  proficiency_needed?: string;
}

export interface SkillGapAnalysis {
  skill_alignment_score: number;
  matched_skills: string[];
  missing_skills: string[];
  detailed_gap: SkillGapItem[];
}

export interface MatchScoreBreakdown {
  overall_match: number;
  skill_alignment: number;
  interest_alignment: number;
  eligibility_score: number;
  education_fit: number;
  deadline_relevance: number;
}

export interface RecommendationItem {
  opportunity: Opportunity;
  match_score: number;
  scores: MatchScoreBreakdown;
  eligibility: EligibilityResult;
  skill_gap: SkillGapAnalysis;
  why_matched: string[];
}

export interface AIExplanationResponse {
  why_matched: string[];
  skill_gap_insights: string[];
  cached: boolean;
}

export interface ApplicationRecord {
  id: number;
  user_id: number;
  opportunity_id: number;
  status: ApplicationStatus;
  notes?: string;
  applied_at: string;
  updated_at: string;
  opportunity: Opportunity;
}

export interface DashboardSummary {
  profile_strength: number;
  recommendations_count: number;
  saved_count: number;
  applications_count: number;
  top_matches: RecommendationItem[];
  skill_gap_insights: Array<{ skill: string; level: string; impact: string }>;
  upcoming_deadlines: Opportunity[];
  personalized_insight: string;
}

export interface AnalyticsSummary {
  category_distribution: Array<{ name: string; count: number }>;
  application_statuses: Array<{ status: string; count: number }>;
  interaction_trends: Array<{ action: string; count: number }>;
  skill_match_rates: Array<{ subject: string; A: number; fullMark: number }>;
}

export interface AdminMetrics {
  total_opportunities: number;
  active_opportunities: number;
  total_users: number;
  total_applications: number;
  total_interactions: number;
  category_counts: Record<string, number>;
}
