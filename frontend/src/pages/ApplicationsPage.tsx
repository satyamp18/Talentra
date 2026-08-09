import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationAPI } from '../services/api';
import { ApplicationRecord, ApplicationStatus } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { Briefcase, Clock, CheckCircle2, ChevronRight, Edit3, ArrowRight } from 'lucide-react';

export const ApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const statuses: ApplicationStatus[] = [
    'Saved', 'Applied', 'Under Review', 'Selected', 'Rejected', 'Completed'
  ];

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await applicationAPI.getApplications();
      setApplications(res.data);
    } catch (err) {
      console.error('Failed to load applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId: number, newStatus: ApplicationStatus) => {
    setUpdatingId(appId);
    try {
      await applicationAPI.updateStatus(appId, newStatus);
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus } : a));
    } catch (err) {
      console.error('Failed to update application status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Loading your internal application journey board..." count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
          Application Tracker
        </h1>
        <p className="text-sm text-secondary-text">
          Track the status of your hackathon entries, scholarship grants, and research applications.
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-card border border-border rounded-3xl p-12 text-center space-y-4 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-bg-secondary text-secondary-text flex items-center justify-center mx-auto">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-xl text-primary-text">
            Your application journey starts here.
          </h3>
          <p className="text-xs text-secondary-text">
            Apply to matched opportunities to record them in your active application pipeline.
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
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-card border border-border rounded-2xl p-6 shadow-card flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-secondary-brand/15 text-primary-brand">
                    {app.opportunity.category}
                  </span>
                  <span className="text-xs text-muted">Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                </div>

                <h3 className="font-display font-bold text-xl text-primary-text hover:text-primary-brand transition-colors">
                  <Link to={`/opportunities/${app.opportunity.id}`}>
                    {app.opportunity.title}
                  </Link>
                </h3>
                <p className="text-xs text-secondary-text">{app.opportunity.organization}</p>
                {app.notes && (
                  <p className="text-xs italic text-secondary-text/80 bg-surface p-2 rounded-lg border border-border/60">
                    "{app.notes}"
                  </p>
                )}
              </div>

              {/* Status selector */}
              <div className="flex items-center gap-3 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-border">
                <span className="text-xs font-bold text-muted uppercase">Status:</span>
                <select
                  value={app.status}
                  onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                  disabled={updatingId === app.id}
                  className="px-4 py-2 rounded-xl border border-border bg-surface text-xs font-bold text-primary-text focus:outline-none focus:border-primary-brand"
                >
                  {statuses.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>

                <Link
                  to={`/opportunities/${app.opportunity.id}`}
                  className="p-2 rounded-xl border border-border bg-surface text-secondary-text hover:text-primary-brand"
                  title="View opportunity"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
