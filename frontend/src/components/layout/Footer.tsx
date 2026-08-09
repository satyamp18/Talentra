import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-bg-secondary border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-brand text-surface flex items-center justify-center font-display font-extrabold text-lg">
                T
              </div>
              <span className="font-display font-extrabold text-xl tracking-tight text-primary-text">
                TALENTRA
              </span>
            </div>
            <p className="text-sm text-secondary-text max-w-sm">
              "Turn your potential into opportunities." Talentra uses machine learning and AI intelligence to match college students with high-value hackathons, scholarships, coding contests, research programs, fellowships, and certifications.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
              Supported Categories
            </h4>
            <ul className="space-y-2 text-sm text-secondary-text">
              <li>Hackathons</li>
              <li>Scholarships</li>
              <li>Coding Contests</li>
              <li>Research Programs</li>
              <li>Fellowships</li>
              <li>Certifications</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">
              Platform Architecture
            </h4>
            <ul className="space-y-2 text-sm text-secondary-text">
              <li>Eligibility Engine</li>
              <li>Hybrid ML Ranking</li>
              <li>Skill Gap Analysis</li>
              <li>Gemini AI Explanations</li>
              <li>Interaction Feedback Loop</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center text-xs text-muted gap-4">
          <p>© {new Date().getFullYear()} Talentra Intelligence Platform. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Academic Ethics</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
