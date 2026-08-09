import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationAPI, opportunityAPI } from '../services/api';
import { Opportunity } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { Bookmark, Clock, MapPin, Trash2, ArrowRight } from 'lucide-react';

export const SavedPage: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchSaved();
  }, []);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const res = await applicationAPI.getSaved();
      setOpportunities(res.data);
    } catch (err) {
      console.error('Failed to load saved opportunities:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (oppId: number) => {
    try {
      await opportunityAPI.unsave(oppId);
      setOpportunities(prev => prev.filter(o => o.id !== oppId));
    } catch (err) {
      console.error('Failed to unsave:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Loading your saved opportunity board..." count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
          Saved Opportunities
        </h1>
        <p className="text-sm text-secondary-text">
          Manage hackathons, scholarships, and programs you've bookmarked for later application.
        </p>
      </div>

      {opportunities.length === 0 ? (
        <div className="bg-card border border-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-bg-secondary text-secondary-text flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-xl text-primary-text">
            Your opportunity board is still empty.
          </h3>
          <p className="text-xs text-secondary-text">
            Bookmark relevant hackathons, scholarships, or research programs to keep track of their closing deadlines.
          </p>
          <div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-brand text-surface font-bold text-xs"
            >
              <span>Discover Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.map((opp) => (
            <div
              key={opp.id}
              className="bg-card border border-border hover:border-secondary-brand rounded-2xl p-6 shadow-card transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary-brand">
                    {opp.category}
                  </span>
                  <button
                    onClick={() => handleUnsave(opp.id)}
                    className="p-1.5 rounded-lg text-muted hover:text-status-danger hover:bg-bg-secondary transition"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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

                <Link
                  to={`/opportunities/${opp.id}`}
                  className="block w-full py-2.5 rounded-xl bg-primary-brand text-surface text-xs font-bold hover:bg-primary-brand/90 transition text-center"
                >
                  View Details & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
