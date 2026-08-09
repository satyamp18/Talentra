import React from 'react';
import { Link } from 'react-router-dom';
import { MatchBadge } from '../components/common/MatchBadge';
import { 
  Sparkles, ShieldCheck, Target, ArrowRight, BrainCircuit, 
  CheckCircle2, AlertTriangle, Layers, Code2, Award, BookOpen, Globe, UserCheck
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const categories = [
    { name: 'Hackathons', tagline: 'Build. Compete. Create.', count: '45+ Active', icon: '🏆' },
    { name: 'Scholarships', tagline: 'Invest in your education.', count: '30+ Grants', icon: '🎓' },
    { name: 'Coding Contests', tagline: 'Challenge your problem-solving.', count: '25+ Competitions', icon: '💻' },
    { name: 'Research Programs', tagline: 'Explore beyond the classroom.', count: '18+ Initiatives', icon: '🔬' },
    { name: 'Fellowships', tagline: 'Learn, lead, and grow.', count: '20+ Global', icon: '🌐' },
    { name: 'Certifications', tagline: 'Build verified skills.', count: '35+ Sponsored', icon: '📜' },
  ];

  return (
    <div className="space-y-24 pb-16">
      {/* Hero Section */}
      <section className="pt-12 md:pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-brand/15 text-primary-brand text-xs font-bold tracking-wider uppercase border border-secondary-brand/30">
              <Sparkles className="w-4 h-4 text-accent" />
              <span>AI-POWERED OPPORTUNITY INTELLIGENCE</span>
            </div>

            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-primary-text leading-[1.1] tracking-tight">
              Turn your potential <br />
              <span className="text-primary-brand">into opportunities.</span>
            </h1>

            <p className="text-lg text-secondary-text max-w-2xl font-normal leading-relaxed">
              Talentra uses machine learning to connect students with hackathons, scholarships, coding contests, research programs, fellowships, and certifications that actually fit their profile.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-primary-brand text-surface font-semibold text-base hover:bg-primary-brand/90 transition shadow-subtle group"
              >
                <span>Discover Opportunities</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl border border-border bg-card text-primary-text font-semibold text-base hover:bg-bg-secondary transition"
              >
                How Talentra Works
              </a>
            </div>

            <div className="pt-6 border-t border-border/80 flex items-center gap-8 text-xs font-medium text-muted">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary-brand" />
                <span>Eligibility Engine</span>
              </div>
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-accent" />
                <span>XGBoost ML Ranking</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-secondary-brand" />
                <span>Skill Gap Intelligence</span>
              </div>
            </div>
          </div>

          {/* Hero Product Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative">
              {/* Glow accent */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary-brand to-accent rounded-2xl blur-lg opacity-20"></div>

              {/* Realistic Match Card */}
              <div className="relative bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-card space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-secondary-brand">
                      Hackathon
                    </span>
                    <h3 className="font-display font-bold text-xl text-primary-text mt-1">
                      AI Innovation Hackathon
                    </h3>
                    <p className="text-xs text-secondary-text">Organized by OpenAI & Microsoft</p>
                  </div>
                  <MatchBadge score={94} size="lg" />
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-md bg-bg-secondary text-xs font-semibold text-primary-text">
                    Python
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-bg-secondary text-xs font-semibold text-primary-text">
                    Machine Learning
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-bg-secondary text-xs font-semibold text-primary-text">
                    Backend
                  </span>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-border">
                  <div className="flex items-center gap-2 text-sm text-[#4F7D5A] font-medium">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Eligible (Degree & Graduation Year Match)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#4F7D5A] font-medium">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>Strong skill alignment (92% Coverage)</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[#C58A32] font-medium">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>Docker recommended for submission</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Closes in 4 days</span>
                  <Link
                    to="/opportunities/1"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-brand text-surface text-xs font-bold hover:bg-primary-brand/90 transition"
                  >
                    <span>View Opportunity</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="bg-bg-secondary/70 border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
              The Opportunity Discovery Problem
            </h2>
            <p className="text-base text-secondary-text">
              Students have access to thousands of opportunities across scattered websites, but miss out because they lack clear intelligence on profile alignment, eligibility, and skill priority.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-card border border-border p-6 rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-status-danger/15 text-status-danger flex items-center justify-center font-bold">
                ?
              </div>
              <h3 className="font-bold text-lg text-primary-text">Scattered Listings</h3>
              <p className="text-sm text-secondary-text">
                Opportunities are buried across dozens of portals with inconsistent criteria, deadlines, and requirements.
              </p>
            </div>

            <div className="bg-card border border-border p-6 rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-status-warning/15 text-status-warning flex items-center justify-center font-bold">
                !
              </div>
              <h3 className="font-bold text-lg text-primary-text">Eligibility Ambiguity</h3>
              <p className="text-sm text-secondary-text">
                Students spend hours preparing applications only to discover they fail degree, branch, or CGPA minimums.
              </p>
            </div>

            <div className="bg-card border border-border p-6 rounded-xl space-y-3">
              <div className="w-10 h-10 rounded-lg bg-accent/15 text-accent flex items-center justify-center font-bold">
                ⚡
              </div>
              <h3 className="font-bold text-lg text-primary-text">Hidden Skill Gaps</h3>
              <p className="text-sm text-secondary-text">
                No system tells students which missing skill (like Docker or Redis) is holding them back from qualifying.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Talentra Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-accent">INTELLIGENCE PIPELINE</span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
            How Talentra Intelligence Works
          </h2>
          <p className="text-base text-secondary-text">
            Don't search through hundreds of opportunities. Let Talentra find the ones that fit you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          <div className="bg-card border border-border p-6 rounded-2xl space-y-3">
            <span className="text-3xl font-display font-extrabold text-primary-brand">01</span>
            <h3 className="font-bold text-lg">Profile Analysis</h3>
            <p className="text-xs text-secondary-text">
              Understands your degree, branch, grad year, CGPA, verified skills, and career goals.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl space-y-3">
            <span className="text-3xl font-display font-extrabold text-secondary-brand">02</span>
            <h3 className="font-bold text-lg">Eligibility Engine</h3>
            <p className="text-xs text-secondary-text">
              Filters out ineligible opportunities and validates academic minimums automatically.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl space-y-3">
            <span className="text-3xl font-display font-extrabold text-accent">03</span>
            <h3 className="font-bold text-lg">ML Recommendation</h3>
            <p className="text-xs text-secondary-text">
              XGBoost ranker calculates skill similarity, interest overlap, and match probability.
            </p>
          </div>

          <div className="bg-card border border-border p-6 rounded-2xl space-y-3">
            <span className="text-3xl font-display font-extrabold text-primary-brand">04</span>
            <h3 className="font-bold text-lg">AI Explanation & Skill Gap</h3>
            <p className="text-xs text-secondary-text">
              Google Gemini explains why you match and highlights exact skills needed to qualify.
            </p>
          </div>
        </div>
      </section>

      {/* Six Opportunity Categories */}
      <section className="bg-surface border-y border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-brand">CURATED CATEGORIES</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-text">
              Six Supported Opportunity Verticals
            </h2>
            <p className="text-base text-secondary-text">
              Focused strictly on high-impact student growth opportunities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <div key={idx} className="bg-card border border-border p-6 rounded-xl hover:border-secondary-brand transition group space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-3xl">{cat.icon}</span>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-bg-secondary rounded-full text-secondary-text">
                    {cat.count}
                  </span>
                </div>
                <h3 className="font-display font-bold text-xl text-primary-text group-hover:text-primary-brand transition-colors">
                  {cat.name}
                </h3>
                <p className="text-sm italic text-secondary-text">"{cat.tagline}"</p>
                <div className="pt-2">
                  <Link
                    to={`/opportunities?category=${encodeURIComponent(cat.name)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary-brand group-hover:underline"
                  >
                    <span>Explore {cat.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary-brand text-surface rounded-3xl p-10 sm:p-16 text-center space-y-6 shadow-card relative overflow-hidden">
          <div className="max-w-3xl mx-auto space-y-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight">
              Ready to unlock opportunities matched to your potential?
            </h2>
            <p className="text-base sm:text-lg text-surface/90">
              Create your profile in under 2 minutes and let Talentra's ML engine calculate your match rankings.
            </p>
          </div>
          <div>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-accent text-primary-text font-extrabold text-base hover:bg-accent/90 transition shadow-lg"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
