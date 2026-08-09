import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { opportunityAPI, recommendationAPI } from '../services/api';
import { Opportunity, RecommendationItem } from '../types';
import { MatchBadge } from '../components/common/MatchBadge';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { 
  Search, Filter, Bookmark, Clock, MapPin, 
  ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, Sparkles
} from 'lucide-react';

export const DiscoverPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedMode, setSelectedMode] = useState(searchParams.get('mode') || '');
  const [selectedFee, setSelectedFee] = useState(searchParams.get('fee') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'recommended');
  const [page, setPage] = useState(1);

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [recommendationsMap, setRecommendationsMap] = useState<Record<number, RecommendationItem>>({});
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const categories = [
    'Hackathons', 'Scholarships', 'Coding Contests',
    'Research Programs', 'Fellowships', 'Certifications'
  ];

  useEffect(() => {
    fetchData();
  }, [selectedCategory, selectedMode, selectedFee, sortBy, page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (sortBy === 'recommended') {
        // Fetch recommendations ranked by ML
        const recRes = await recommendationAPI.getRecommendations({ category: selectedCategory || undefined });
        const items = recRes.data.map(r => {
          const opp = r.opportunity;
          return opp;
        });
        setOpportunities(items);
        setTotalCount(recRes.data.length);
        setTotalPages(1);

        const recMap: Record<number, RecommendationItem> = {};
        recRes.data.forEach(r => {
          recMap[r.opportunity.id] = r;
        });
        setRecommendationsMap(recMap);
      } else {
        const res = await opportunityAPI.getOpportunities({
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
          mode: selectedMode || undefined,
          fee_type: selectedFee || undefined,
          page,
          size: 9
        });
        setOpportunities(res.data.items);
        setTotalPages(res.data.total_pages);
        setTotalCount(res.data.total);
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const handleSaveToggle = async (e: React.MouseEvent, oppId: number, isSaved?: boolean) => {
    e.preventDefault();
    try {
      if (isSaved) {
        await opportunityAPI.unsave(oppId);
      } else {
        await opportunityAPI.save(oppId);
      }
      // Update local state
      setOpportunities(prev => prev.map(o => o.id === oppId ? { ...o, is_saved: !isSaved } : o));
    } catch (err) {
      console.error('Failed to toggle save:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Header */}
      <div className="space-y-4">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
          Discover Opportunities
        </h1>
        <p className="text-sm text-secondary-text">
          Filter verified hackathons, scholarships, coding contests, research programs, fellowships, and certifications.
        </p>

        {/* Search Bar & Filters Form */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-3 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search opportunities, required skills, organizations..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm focus:outline-none focus:border-primary-brand"
            />
          </div>

          <div className="flex gap-2 flex-wrap sm:flex-nowrap">
            <select
              value={selectedMode}
              onChange={(e) => { setSelectedMode(e.target.value); setPage(1); }}
              className="px-3 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-primary-text"
            >
              <option value="">All Modes</option>
              <option value="Online">Online</option>
              <option value="Hybrid">Hybrid</option>
              <option value="In-Person">In-Person</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="px-3 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold text-primary-text"
            >
              <option value="recommended">Sort by: ML Match Score</option>
              <option value="recent">Sort by: Recently Added</option>
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary-brand text-surface font-bold text-xs hover:bg-primary-brand/90 transition shadow-subtle"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => { setSelectedCategory(''); setPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
            selectedCategory === ''
              ? 'bg-primary-brand text-surface border-primary-brand'
              : 'bg-card text-secondary-text border-border hover:border-secondary-brand'
          }`}
        >
          All Categories ({totalCount})
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                active
                  ? 'bg-primary-brand text-surface border-primary-brand'
                  : 'bg-card text-secondary-text border-border hover:border-secondary-brand'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Opportunities Grid */}
      {loading ? (
        <SkeletonLoader message="Fetching opportunities..." count={6} />
      ) : opportunities.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center space-y-4">
          <p className="text-base text-secondary-text">No opportunities match your filter criteria.</p>
          <button
            onClick={() => { setSelectedCategory(''); setSelectedMode(''); setSearchQuery(''); setPage(1); }}
            className="px-4 py-2 bg-primary-brand text-surface rounded-xl text-xs font-bold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => {
            const rec = recommendationsMap[opp.id];
            const matchScore = rec ? rec.match_score : 85.0;

            return (
              <div
                key={opp.id}
                className="bg-card border border-border hover:border-secondary-brand rounded-2xl p-6 shadow-card transition space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-secondary-brand">
                      {opp.category}
                    </span>
                    <MatchBadge score={matchScore} size="md" />
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-primary-text hover:text-primary-brand transition-colors">
                      <Link to={`/opportunities/${opp.id}`}>
                        {opp.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-secondary-text">{opp.organization}</p>
                  </div>

                  <p className="text-xs text-secondary-text line-clamp-2">
                    {opp.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {opp.required_skills?.slice(0, 4).map((sk, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-md bg-bg-secondary text-[11px] font-semibold text-primary-text">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-border space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{opp.mode}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{opp.deadline}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={(e) => handleSaveToggle(e, opp.id, opp.is_saved)}
                      className={`p-2 rounded-xl transition border ${
                        opp.is_saved
                          ? 'bg-accent/20 text-accent border-accent/40'
                          : 'bg-surface text-secondary-text border-border hover:bg-bg-secondary'
                      }`}
                      title={opp.is_saved ? 'Unsave' : 'Save'}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>

                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="flex-1 py-2 rounded-xl bg-primary-brand text-surface text-xs font-bold hover:bg-primary-brand/90 transition text-center"
                    >
                      View Opportunity
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="p-2 rounded-xl border border-border bg-card text-secondary-text disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-secondary-text">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="p-2 rounded-xl border border-border bg-card text-secondary-text disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
