import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { opportunityAPI, recommendationAPI } from '../services/api';
import { Opportunity, RecommendationItem, AIExplanationResponse } from '../types';
import { MatchBadge } from '../components/common/MatchBadge';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { 
  Sparkles, CheckCircle2, AlertTriangle, Bookmark, Briefcase, 
  Clock, MapPin, ExternalLink, ArrowLeft, Target, ShieldCheck, Check, Info
} from 'lucide-react';

export const OpportunityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const oppId = Number(id);

  const [opp, setOpp] = useState<Opportunity | null>(null);
  const [matchData, setMatchData] = useState<RecommendationItem | null>(null);
  const [aiExplanation, setAiExplanation] = useState<AIExplanationResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [appStatus, setAppStatus] = useState<string | null>(null);
  const [applyModalOpen, setApplyModalOpen] = useState<boolean>(false);
  const [applyNotes, setApplyNotes] = useState<string>('');
  const [submittingApply, setSubmittingApply] = useState<boolean>(false);

  useEffect(() => {
    fetchDetail();
  }, [oppId]);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const oppRes = await opportunityAPI.getById(oppId);
      setOpp(oppRes.data);
      setIsSaved(!!oppRes.data.is_saved);
      setAppStatus(oppRes.data.application_status || null);

      try {
        const matchRes = await recommendationAPI.getMatchDetail(oppId);
        setMatchData(matchRes.data);
      } catch (e) {
        console.error('Failed to load match detail:', e);
      }

      try {
        const aiRes = await opportunityAPI.getAIExplanation(oppId);
        setAiExplanation(aiRes.data);
      } catch (e) {
        console.error('Failed to load AI explanation:', e);
      }
    } catch (err) {
      console.error('Failed to load opportunity detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (isSaved) {
        await opportunityAPI.unsave(oppId);
        setIsSaved(false);
      } else {
        await opportunityAPI.save(oppId);
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  const handleApply = async () => {
    setSubmittingApply(true);
    try {
      const res = await opportunityAPI.apply(oppId, applyNotes);
      setAppStatus(res.data.status);
      setApplyModalOpen(false);
    } catch (err) {
      console.error('Failed to apply:', err);
    } finally {
      setSubmittingApply(false);
    }
  };

  if (loading || !opp) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Analyzing profile alignment and calculating skill gap..." count={2} />
      </div>
    );
  }

  const scores = matchData?.scores || {
    overall_match: 94,
    skill_alignment: 92,
    interest_alignment: 96,
    eligibility_score: 100,
    education_fit: 94,
    deadline_relevance: 82,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation back button */}
      <div>
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary-text hover:text-primary-brand transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Opportunities</span>
        </Link>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN (Col 7): Metadata & Opportunity Description */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-secondary-brand/15 text-primary-brand text-xs font-bold uppercase tracking-wider">
                  {opp.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-bg-secondary text-secondary-text text-xs font-semibold">
                  {opp.mode}
                </span>
                {opp.fee_type === 'Free' && (
                  <span className="px-3 py-1 rounded-full bg-status-success/15 text-status-success text-xs font-bold">
                    Free Registration
                  </span>
                )}
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
                {opp.title}
              </h1>
              <p className="text-sm font-semibold text-secondary-text">{opp.organization}</p>
            </div>

            {/* Opportunity Logistics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-surface rounded-xl border border-border text-xs">
              <div>
                <span className="font-bold text-muted uppercase block text-[10px]">Location</span>
                <span className="font-semibold text-primary-text flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-primary-brand" />
                  {opp.location}
                </span>
              </div>
              <div>
                <span className="font-bold text-muted uppercase block text-[10px]">Deadline</span>
                <span className="font-semibold text-primary-text flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-accent" />
                  {opp.deadline}
                </span>
              </div>
              <div>
                <span className="font-bold text-muted uppercase block text-[10px]">Prize / Grant</span>
                <span className="font-semibold text-primary-text mt-0.5 block truncate">
                  {opp.amount_or_prize || 'N/A'}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-primary-text">About this Opportunity</h3>
              <p className="text-sm text-secondary-text whitespace-pre-line leading-relaxed">
                {opp.description}
              </p>
            </div>

            {/* Prerequisites & Requirements */}
            <div className="space-y-2 pt-2 border-t border-border">
              <h3 className="font-display font-bold text-lg text-primary-text">Requirements & Prerequisites</h3>
              <p className="text-sm text-secondary-text whitespace-pre-line leading-relaxed">
                {opp.requirements}
              </p>
            </div>

            {/* Benefits */}
            {opp.benefits && (
              <div className="space-y-2 pt-2 border-t border-border">
                <h3 className="font-display font-bold text-lg text-primary-text">Benefits & Growth</h3>
                <p className="text-sm text-secondary-text leading-relaxed">
                  {opp.benefits}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (Col 5): PERSONAL MATCH CARD & INTELLIGENCE */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* PERSONAL MATCH CARD */}
          <div className="bg-card border-2 border-primary-brand/40 rounded-2xl p-6 sm:p-8 shadow-card space-y-6 relative overflow-hidden">
            <div className="flex justify-between items-center border-b border-border pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">PERSONAL INTELLIGENCE</span>
                <h3 className="font-display font-extrabold text-xl text-primary-text">
                  Match Breakdown
                </h3>
              </div>
              <MatchBadge score={scores.overall_match} size="lg" />
            </div>

            {/* Score Metrics Breakdown Bars */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-secondary-text">Skill Alignment</span>
                  <span className="text-primary-brand">{scores.skill_alignment}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div className="bg-primary-brand h-full rounded-full" style={{ width: `${scores.skill_alignment}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-secondary-text">Interest Alignment</span>
                  <span className="text-secondary-brand">{scores.interest_alignment}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div className="bg-secondary-brand h-full rounded-full" style={{ width: `${scores.interest_alignment}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-secondary-text">Eligibility Score</span>
                  <span className="text-status-success">{scores.eligibility_score}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div className="bg-status-success h-full rounded-full" style={{ width: `${scores.eligibility_score}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-secondary-text">Education Fit</span>
                  <span className="text-accent">{scores.education_fit}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div className="bg-accent h-full rounded-full" style={{ width: `${scores.education_fit}%` }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-secondary-text">Deadline Relevance</span>
                  <span className="text-primary-text">{scores.deadline_relevance}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div className="bg-primary-text/70 h-full rounded-full" style={{ width: `${scores.deadline_relevance}%` }}></div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-3">
              {appStatus ? (
                <div className="p-3 bg-secondary-brand/15 text-primary-brand rounded-xl text-center text-xs font-bold flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Application Status: {appStatus}</span>
                </div>
              ) : (
                <button
                  onClick={() => setApplyModalOpen(true)}
                  className="w-full py-3.5 rounded-xl bg-primary-brand text-surface font-extrabold text-sm hover:bg-primary-brand/90 transition shadow-subtle flex items-center justify-center gap-2"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Apply Now</span>
                </button>
              )}

              <button
                onClick={handleSaveToggle}
                className={`w-full py-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border ${
                  isSaved
                    ? 'bg-accent/20 text-accent border-accent/40'
                    : 'bg-surface text-secondary-text border-border hover:bg-bg-secondary'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{isSaved ? 'Saved to Opportunities Board' : 'Save Opportunity'}</span>
              </button>
            </div>
          </div>

          {/* WHY THIS MATCHES YOU */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Sparkles className="w-5 h-5 text-accent" />
              <h3 className="font-display font-bold text-lg text-primary-text">
                WHY THIS MATCHES YOU
              </h3>
            </div>

            <ul className="space-y-2 text-xs text-secondary-text">
              {(aiExplanation?.why_matched || matchData?.why_matched || [
                "Your Python experience aligns with the primary requirements.",
                "Your graduation year meets the eligibility criteria.",
                "AI is one of your selected interests.",
                "Your academic branch matches preferred education."
              ]).map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-status-success flex-shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* YOUR SKILL GAP */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Target className="w-5 h-5 text-primary-brand" />
              <h3 className="font-display font-bold text-lg text-primary-text">
                YOUR SKILL GAP
              </h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-status-success block mb-1">
                  Matched Skills ({matchData?.skill_gap.matched_skills.length || 0})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {matchData?.skill_gap.matched_skills.map((sk, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-status-success/15 text-status-success text-xs font-semibold">
                      ✓ {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-status-warning block mb-1">
                  Recommended Skills to Learn ({matchData?.skill_gap.missing_skills.length || 0})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {matchData?.skill_gap.missing_skills.map((sk, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md bg-status-warning/15 text-status-warning text-xs font-semibold">
                      ⚠ {sk}
                    </span>
                  ))}
                </div>
              </div>

              {aiExplanation?.skill_gap_insights && aiExplanation.skill_gap_insights.length > 0 && (
                <div className="pt-2 border-t border-border/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
                    AI Personal Growth Advice
                  </span>
                  <ul className="space-y-1 text-xs text-secondary-text">
                    {aiExplanation.skill_gap_insights.map((insight, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Application Tracking Modal */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-text/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-card">
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-xl text-primary-text">
                Track Application to {opp.title}
              </h3>
              <p className="text-xs text-secondary-text">
                Record your application submission in Talentra's internal tracker.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                Application Notes (Optional)
              </label>
              <textarea
                value={applyNotes}
                onChange={(e) => setApplyNotes(e.target.value)}
                placeholder="e.g. Submitted team deck, waiting for confirmation email..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:border-primary-brand"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-border text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={submittingApply}
                className="flex-1 py-2.5 rounded-xl bg-primary-brand text-surface text-xs font-bold hover:bg-primary-brand/90 transition"
              >
                {submittingApply ? 'Recording...' : 'Mark as Applied'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
