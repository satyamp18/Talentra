import React, { useState, useEffect } from 'react';
import { adminAPI, opportunityAPI } from '../services/api';
import { AdminMetrics, Opportunity } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { 
  Shield, Plus, CheckCircle2, AlertOctagon, Trash2, Edit3, Layers, UserCheck, Briefcase
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState('Hackathons');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [mode, setMode] = useState('Online');
  const [skillsStr, setSkillsStr] = useState('Python, FastAPI, Docker');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [mRes, oRes] = await Promise.all([
        adminAPI.getMetrics(),
        opportunityAPI.getOpportunities({ size: 50 })
      ]);
      setMetrics(mRes.data);
      setOpportunities(oRes.data.items);
    } catch (err) {
      console.error('Failed to load admin metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const required_skills = skillsStr.split(',').map(s => s.trim()).filter(Boolean);
      await adminAPI.createOpportunity({
        title,
        organization,
        category,
        description,
        requirements,
        deadline,
        mode,
        required_skills,
        status: 'VERIFIED',
        is_demo: false
      });
      setCreateModalOpen(false);
      fetchAdminData();
    } catch (err) {
      console.error('Failed to create opportunity:', err);
    }
  };

  const handleToggleVerify = async (oppId: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'VERIFIED' ? 'EXPIRED' : 'VERIFIED';
    try {
      await adminAPI.toggleVerify(oppId, nextStatus);
      fetchAdminData();
    } catch (err) {
      console.error('Failed to toggle verification:', err);
    }
  };

  const handleDelete = async (oppId: number) => {
    if (!window.confirm('Are you sure you want to delete this opportunity?')) return;
    try {
      await adminAPI.deleteOpportunity(oppId);
      fetchAdminData();
    } catch (err) {
      console.error('Failed to delete opportunity:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Loading admin metrics & opportunity verification queue..." count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold mb-2">
            <Shield className="w-4 h-4" />
            <span>ADMINISTRATION CONTROL</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
            Talentra Management Panel
          </h1>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-primary-brand text-surface font-bold text-xs hover:bg-primary-brand/90 transition shadow-subtle flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Opportunity</span>
        </button>
      </div>

      {/* Admin Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-card border border-border p-5 rounded-2xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">TOTAL OPPS</span>
          <span className="text-3xl font-display font-extrabold text-primary-brand">{metrics?.total_opportunities || 0}</span>
        </div>
        <div className="bg-card border border-border p-5 rounded-2xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">ACTIVE VERIFIED</span>
          <span className="text-3xl font-display font-extrabold text-status-success">{metrics?.active_opportunities || 0}</span>
        </div>
        <div className="bg-card border border-border p-5 rounded-2xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">TOTAL USERS</span>
          <span className="text-3xl font-display font-extrabold text-primary-text">{metrics?.total_users || 0}</span>
        </div>
        <div className="bg-card border border-border p-5 rounded-2xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">APPLICATIONS</span>
          <span className="text-3xl font-display font-extrabold text-secondary-brand">{metrics?.total_applications || 0}</span>
        </div>
        <div className="bg-card border border-border p-5 rounded-2xl">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">INTERACTIONS</span>
          <span className="text-3xl font-display font-extrabold text-accent">{metrics?.total_interactions || 0}</span>
        </div>
      </div>

      {/* Opportunity Management Table */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
        <h3 className="font-display font-bold text-xl text-primary-text">
          Opportunity Verification & Management Queue
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted uppercase font-bold text-[10px]">
                <th className="pb-3">Title & Organization</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Mode</th>
                <th className="pb-3">Deadline</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {opportunities.map((opp) => (
                <tr key={opp.id} className="hover:bg-surface/60 transition">
                  <td className="py-3 font-semibold text-primary-text max-w-xs truncate">
                    <div>{opp.title}</div>
                    <div className="text-[10px] font-normal text-secondary-text">{opp.organization}</div>
                  </td>
                  <td className="py-3 text-secondary-text font-medium">{opp.category}</td>
                  <td className="py-3 text-secondary-text font-medium">{opp.mode}</td>
                  <td className="py-3 text-secondary-text font-medium">{opp.deadline}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      opp.status === 'VERIFIED'
                        ? 'bg-status-success/15 text-status-success'
                        : 'bg-status-danger/15 text-status-danger'
                    }`}>
                      {opp.status}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2">
                    <button
                      onClick={() => handleToggleVerify(opp.id, opp.status)}
                      className="px-2.5 py-1 rounded-lg border border-border text-[11px] font-bold text-primary-brand hover:bg-bg-secondary"
                    >
                      Toggle Status
                    </button>
                    <button
                      onClick={() => handleDelete(opp.id)}
                      className="p-1 rounded-lg text-muted hover:text-status-danger"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Post Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-primary-text/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-lg w-full space-y-4 shadow-card">
            <h3 className="font-display font-extrabold text-xl">Create Opportunity Listing</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted mb-1">Title</label>
                <input
                  type="text" required value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted mb-1">Organization</label>
                <input
                  type="text" required value={organization} onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-muted mb-1">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs">
                    <option value="Hackathons">Hackathons</option>
                    <option value="Scholarships">Scholarships</option>
                    <option value="Coding Contests">Coding Contests</option>
                    <option value="Research Programs">Research Programs</option>
                    <option value="Fellowships">Fellowships</option>
                    <option value="Certifications">Certifications</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-muted mb-1">Deadline</label>
                  <input type="text" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted mb-1">Description</label>
                <textarea rows={2} required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted mb-1">Requirements</label>
                <textarea rows={2} required value={requirements} onChange={(e) => setRequirements(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs" />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-muted mb-1">Required Skills (Comma separated)</label>
                <input type="text" value={skillsStr} onChange={(e) => setSkillsStr(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-border bg-surface text-xs" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setCreateModalOpen(false)} className="flex-1 py-2 border rounded-xl text-xs font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-primary-brand text-surface rounded-xl text-xs font-bold">Save & Publish</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
