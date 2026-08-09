import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../services/api';
import { AnalyticsSummary } from '../types';
import { SkeletonLoader } from '../components/common/SkeletonLoader';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { BarChart2, PieChart as PieIcon, Activity, Target } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const COLORS = ['#315C4A', '#718D68', '#C9963E', '#4F7D5A', '#C58A32', '#B65C5C'];

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getAnalytics();
      setData(res.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SkeletonLoader message="Generating opportunity intelligence charts..." count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
          Opportunity Analytics & Personal Insights
        </h1>
        <p className="text-sm text-secondary-text">
          Visual metrics tracking category distribution, interaction trends, and skill coverage.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CHART 1: Category Distribution */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <PieIcon className="w-5 h-5 text-primary-brand" />
            <h3 className="font-display font-bold text-lg text-primary-text">
              Opportunity Category Breakdown
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.category_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="count"
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {data.category_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Interaction Trends */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Activity className="w-5 h-5 text-accent" />
            <h3 className="font-display font-bold text-lg text-primary-text">
              Student Interaction Signals
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.interaction_trends}>
                <XAxis dataKey="action" stroke="#676A63" fontSize={12} />
                <YAxis stroke="#676A63" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#315C4A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 3: Skill Coverage Radar */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Target className="w-5 h-5 text-secondary-brand" />
            <h3 className="font-display font-bold text-lg text-primary-text">
              Skill Alignment Coverage Radar
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius={80} data={data.skill_match_rates}>
                <PolarGrid stroke="#DDDAD1" />
                <PolarAngleAxis dataKey="subject" stroke="#20231F" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar name="Coverage Score" dataKey="A" stroke="#315C4A" fill="#718D68" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 4: Application Funnel */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <BarChart2 className="w-5 h-5 text-primary-brand" />
            <h3 className="font-display font-bold text-lg text-primary-text">
              Application Pipeline Funnel
            </h3>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.application_statuses} layout="vertical">
                <XAxis type="number" stroke="#676A63" fontSize={12} />
                <YAxis dataKey="status" type="category" stroke="#676A63" fontSize={12} width={100} />
                <Tooltip />
                <Bar dataKey="count" fill="#C9963E" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
