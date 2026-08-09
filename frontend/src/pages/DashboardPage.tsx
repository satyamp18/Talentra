import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, opportunityAPI } from '../services/api';
import { DashboardSummary, RecommendationItem } from '../types';
import { MatchBadge } from '../components/common/MatchBadge';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { 
  Sparkles, Bookmark, Calendar, CheckCircle2, AlertTriangle, 
  ArrowRight, Brain, Clock, ChevronRight, Layers, Target
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await analyticsAPI.getDashboard();
        setData(res.data);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleSaveToggle = async (oppId: number, isSaved?: boolean) => {
    try {
      if (isSaved) {
        await opportunityAPI.unsave(oppId);
      } else {
        await opportunityAPI.save(oppId);
      }
      // Refresh dashboard state
      const res = await analyticsAPI.getDashboard();
      setData(res.data);
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Analyzing your profile and ranking opportunities with XGBoost ML..." count={3} />
      </div>
    );
  }

  const firstName = user?.full_name?.split(' ')[0] || 'Student';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
            Good morning, {firstName}.
          </h1>
          <p className="text-base text-secondary-text mt-1">
            Here are the opportunities worth your attention today.
          </p>
        </div>
        <div>
          <Link
            to="/opportunities"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-brand text-surface font-semibold text-sm hover:bg-primary-brand/90 transition shadow-subtle"
          >
            <span>Explore All Opportunities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Top 4 Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-card border border-border p-5 rounded-2xl space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">PROFILE STRENGTH</span>
          <div className="text-3xl font-display font-extrabold text-primary-brand">
            {data?.profile_strength || 10}%
          </div>
          <p className="text-xs text-secondary-text">
            {data?.profile_strength && data.profile_strength >= 80 ? '✓ Fully Optimized' : 'Add skills to boost accuracy'}
          </p>
        </div>

        <div className="bg-card border border-border p-5 rounded-2xl space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">ML RECOMMENDATIONS</span>
          <div className="text-3xl font-display font-extrabold text-primary-text">
            {data?.recommendations_count || 0}
          </div>
          <p className="text-xs text-secondary-text">Ranked for your criteria</p>
        </div>

        <div className="bg-card border border-border p-5 rounded-2xl space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">SAVED BOARD</span>
          <div className="text-3xl font-display font-extrabold text-accent">
            {data?.saved_count || 0}
          </div>
          <p className="text-xs text-secondary-text">Tracked opportunities</p>
        </div>

        <div className="bg-card border border-border p-5 rounded-2xl space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">APPLICATIONS</span>
          <div className="text-3xl font-display font-extrabold text-secondary-brand">
            {data?.applications_count || 0}
          </div>
          <p className="text-xs text-secondary-text">Active journey entries</p>
        </div>
      </div>

      {/* Personalized Insight Alert */}
      {data?.personalized_insight && (
        <div className="bg-surface border border-secondary-brand/40 p-4 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-secondary-brand/20 text-primary-brand">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-brand">PERSONALIZED INSIGHT</span>
              <p className="text-sm font-medium text-primary-text">{data.personalized_insight}</p>
            </div>
          </div>
          <Link to="/analytics" className="text-xs font-bold text-primary-brand hover:underline flex-shrink-0">
            View Analytics →
          </Link>
        </div>
      )}

      {/* Main Content Grid: Top Matches Left, Skill Gap & Deadlines Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* TOP MATCHES (Col 8) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <h2 className="font-display font-extrabold text-2xl text-primary-text">
                TOP MATCHES FOR YOU
              </h2>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted">XGBoost ML Rank</span>
          </div>

          {!data?.top_matches || data.top_matches.length === 0 ? (
            <div className="bg-card border border-border p-8 rounded-2xl text-center space-y-4">
              <p className="text-sm text-secondary-text">No recommendations calculated yet.</p>
              <Link
                to="/onboarding"
                className="inline-block px-5 py-2.5 rounded-xl bg-primary-brand text-surface text-xs font-bold"
              >
                Complete Profile Setup
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {data.top_matches.map((item: RecommendationItem) => (
                <div
                  key={item.opportunity.id}
                  className="bg-card border border-border hover:border-secondary-brand rounded-2xl p-6 shadow-card transition space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-secondary-brand">
                        {item.opportunity.category}
                      </span>
                      <h3 className="font-display font-bold text-xl text-primary-text hover:text-primary-brand transition-colors">
                        <Link to={`/opportunities/${item.opportunity.id}`}>
                          {item.opportunity.title}
                        </Link>
                      </h3>
                      <p className="text-xs text-secondary-text">{item.opportunity.organization}</p>
                    </div>
                    <MatchBadge score={item.match_score} size="lg" />
                  </div>

                  {/* Skills required badges */}
                  <div className="flex flex-wrap gap-2">
                    {item.opportunity.required_skills?.map((sk, i) => (
                      <span
                        key={i}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                          item.skill_gap.matched_skills.includes(sk)
                            ? 'bg-secondary-brand/20 text-primary-brand border border-secondary-brand/30'
                            : 'bg-bg-secondary text-secondary-text'
                        }`}
                      >
                        {item.skill_gap.matched_skills.includes(sk) ? '✓ ' : ''}{sk}
                      </span>
                    ))}
                  </div>

                  {/* Match highlights */}
                  <div className="space-y-1.5 pt-2 border-t border-border/80 text-xs">
                    {item.eligibility.eligible && (
                      <div className="flex items-center gap-2 text-status-success font-semibold">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                        <span>Eligible (Degree & Graduation Criteria Satisfied)</span>
                      </div>
                    )}
                    {item.skill_gap.skill_alignment_score > 0 && (
                      <div className="flex items-center gap-2 text-primary-brand font-semibold">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                        <span>Strong skill alignment ({item.skill_gap.skill_alignment_score}% Coverage)</span>
                      </div>
                    )}
                    {item.skill_gap.missing_skills.length > 0 && (
                      <div className="flex items-center gap-2 text-status-warning font-semibold">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>Skill Gap: {item.skill_gap.missing_skills.join(', ')} recommended</span>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-xs text-muted flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Deadline: {item.opportunity.deadline}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSaveToggle(item.opportunity.id, item.opportunity.is_saved)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                          item.opportunity.is_saved
                            ? 'bg-accent/20 text-accent border-accent/40'
                            : 'bg-surface text-secondary-text border-border hover:bg-bg-secondary'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{item.opportunity.is_saved ? 'Saved' : 'Save'}</span>
                      </button>

                      <Link
                        to={`/opportunities/${item.opportunity.id}`}
                        className="px-4 py-2 rounded-xl bg-primary-brand text-surface text-xs font-bold hover:bg-primary-brand/90 transition flex items-center gap-1"
                      >
                        <span>View Opportunity</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (Col 4): SKILL GAP INSIGHTS & DEADLINES */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SKILL GAP INSIGHTS CARD */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Target className="w-5 h-5 text-accent" />
              <h3 className="font-display font-bold text-lg text-primary-text">
                SKILL GAP INSIGHTS
              </h3>
            </div>

            <p className="text-xs text-secondary-text">
              Skills requested by your top matching opportunities that are missing from your profile:
            </p>

            <div className="space-y-3">
              {data?.skill_gap_insights?.map((item, idx) => (
                <div key={idx} className="p-3 bg-surface border border-border rounded-xl space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-primary-text">{item.skill}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-accent/15 text-accent rounded-full">
                      {item.level}
                    </span>
                  </div>
                  <p className="text-xs text-secondary-text">{item.impact}</p>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <Link to="/onboarding" className="text-xs font-bold text-primary-brand hover:underline">
                + Add missing skills to profile
              </Link>
            </div>
          </div>

          {/* UPCOMING DEADLINES */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Calendar className="w-5 h-5 text-primary-brand" />
              <h3 className="font-display font-bold text-lg text-primary-text">
                UPCOMING DEADLINES
              </h3>
            </div>

            <div className="space-y-3">
              {data?.upcoming_deadlines?.map((opp) => (
                <Link
                  key={opp.id}
                  to={`/opportunities/${opp.id}`}
                  className="block p-3 bg-surface border border-border hover:border-secondary-brand rounded-xl space-y-1 transition group"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-brand">
                    {opp.category}
                  </span>
                  <h4 className="font-bold text-sm text-primary-text group-hover:text-primary-brand transition-colors">
                    {opp.title}
                  </h4>
                  <p className="text-xs text-muted">Closes: {opp.deadline}</p>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
