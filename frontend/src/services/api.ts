import axios from 'axios';
import { 
  User, StudentProfile, Opportunity, RecommendationItem, 
  EligibilityResult, SkillGapAnalysis, AIExplanationResponse,
  ApplicationRecord, DashboardSummary, AnalyticsSummary, AdminMetrics 
} from '../types';

const API = axios.create({
  baseURL: '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('talentra_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: any) => API.post('/auth/register', data),
  login: (data: any) => API.post('/auth/login', data),
};

export const userAPI = {
  getCurrentUser: () => API.get<User>('/users/me'),
  updateProfile: (profile: Partial<StudentProfile>) => API.put<StudentProfile>('/users/me/profile', profile),
};

export const opportunityAPI = {
  getOpportunities: (params?: any) => API.get<{ total: number; page: number; size: number; total_pages: number; items: Opportunity[] }>('/opportunities', { params }),
  getById: (id: number) => API.get<Opportunity>(`/opportunities/${id}`),
  getEligibility: (id: number) => API.get<EligibilityResult>(`/opportunities/${id}/eligibility`),
  getSkillGap: (id: number) => API.get<SkillGapAnalysis>(`/opportunities/${id}/skill-gap`),
  getAIExplanation: (id: number) => API.get<AIExplanationResponse>(`/opportunities/${id}/ai-explanation`),
  save: (id: number) => API.post(`/opportunities/${id}/save`),
  unsave: (id: number) => API.delete(`/opportunities/${id}/save`),
  apply: (id: number, notes?: string) => API.post<ApplicationRecord>(`/opportunities/${id}/apply`, null, { params: { notes } }),
};

export const recommendationAPI = {
  getRecommendations: (params?: any) => API.get<RecommendationItem[]>('/recommendations', { params }),
  getMatchDetail: (id: number) => API.get<RecommendationItem>(`/recommendations/${id}/match`),
};

export const applicationAPI = {
  getSaved: () => API.get<Opportunity[]>('/saved'),
  getApplications: () => API.get<ApplicationRecord[]>('/applications'),
  updateStatus: (id: number, status: string, notes?: string) => API.put<ApplicationRecord>(`/applications/${id}/status`, { status, notes }),
};

export const interactionAPI = {
  logInteraction: (opportunity_id: number, action: string, extra_data?: any) => API.post('/interactions', { opportunity_id, action, extra_data }),
};

export const analyticsAPI = {
  getDashboard: () => API.get<DashboardSummary>('/dashboard'),
  getAnalytics: () => API.get<AnalyticsSummary>('/analytics'),
};

export const adminAPI = {
  getMetrics: () => API.get<AdminMetrics>('/admin/metrics'),
  createOpportunity: (data: any) => API.post<Opportunity>('/admin/opportunities', data),
  updateOpportunity: (id: number, data: any) => API.put<Opportunity>(`/admin/opportunities/${id}`, data),
  deleteOpportunity: (id: number) => API.delete(`/admin/opportunities/${id}`),
  toggleVerify: (id: number, status_value: string) => API.patch<Opportunity>(`/admin/opportunities/${id}/verify`, null, { params: { status_value } }),
};

export default API;
