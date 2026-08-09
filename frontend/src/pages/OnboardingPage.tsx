import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GraduationCap, Code, Compass, Target, CheckCircle2, 
  ArrowRight, ArrowLeft, Sparkles, Plus, X
} from 'lucide-react';

export const OnboardingPage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<number>(1);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Profile Form State
  const [college, setCollege] = useState(user?.profile?.college || 'Indian Institute of Technology');
  const [degree, setDegree] = useState(user?.profile?.degree || 'B.Tech');
  const [branch, setBranch] = useState(user?.profile?.branch || 'Computer Science');
  const [gradYear, setGradYear] = useState<number>(user?.profile?.graduation_year || 2027);
  const [cgpa, setCgpa] = useState<number>(user?.profile?.cgpa || 8.8);
  const [country, setCountry] = useState(user?.profile?.country || 'India');
  const [city, setCity] = useState(user?.profile?.city || 'Bengaluru');

  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    user?.profile?.skills?.map((s) => (typeof s === 'string' ? s : s.name)) || [
      'Python', 'FastAPI', 'SQL', 'Java'
    ]
  );
  const [customSkillInput, setCustomSkillInput] = useState('');

  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    user?.profile?.interests || ['AI/ML', 'Backend', 'Hackathons']
  );

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    user?.profile?.category_preferences || ['Hackathons', 'Fellowships', 'Research Programs']
  );

  const [selectedGoals, setSelectedGoals] = useState<string[]>(
    user?.profile?.goals || ['Software Engineering', 'AI/ML']
  );

  const availableSkillSuggestions = [
    'Python', 'Java', 'C++', 'JavaScript', 'TypeScript', 'React', 'Node.js',
    'FastAPI', 'Django', 'SQL', 'PostgreSQL', 'Machine Learning', 'PyTorch',
    'TensorFlow', 'Data Structures', 'Git', 'Docker', 'Kubernetes', 'AWS', 'Cybersecurity'
  ];

  const availableInterests = [
    'AI/ML', 'Web Development', 'Backend', 'Cybersecurity', 'Cloud',
    'Research', 'Programming', 'Data Science', 'Open Source', 'Blockchain'
  ];

  const availableCategories = [
    'Hackathons', 'Scholarships', 'Coding Contests',
    'Research Programs', 'Fellowships', 'Certifications'
  ];

  const availableGoals = [
    'Software Engineering', 'Research', 'AI/ML',
    'Competitive Programming', 'Higher Education', 'Entrepreneurship'
  ];

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const addCustomSkill = () => {
    if (customSkillInput.trim() && !selectedSkills.includes(customSkillInput.trim())) {
      setSelectedSkills([...selectedSkills, customSkillInput.trim()]);
      setCustomSkillInput('');
    }
  };

  const toggleSelection = (item: string, list: string[], setList: (l: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleFinish = async () => {
    setSubmitting(true);
    try {
      const skillsFormatted = selectedSkills.map((s) => ({ name: s, level: 'Intermediate' }));
      await updateProfile({
        college,
        degree,
        branch,
        graduation_year: gradYear,
        cgpa,
        country,
        city,
        skills: skillsFormatted,
        interests: selectedInterests,
        category_preferences: selectedCategories,
        goals: selectedGoals,
      });
      setStep(6); // Step 6 is Profile Ready screen
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate live Profile Strength
  const calculatedStrength = () => {
    let s = 0;
    if (degree && branch) s += 20;
    if (gradYear && cgpa) s += 20;
    if (selectedSkills.length >= 3) s += 25;
    if (selectedInterests.length >= 2) s += 15;
    if (selectedCategories.length >= 1) s += 10;
    if (selectedGoals.length >= 1) s += 10;
    return Math.min(s, 100);
  };

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      {/* Step Indicator Header */}
      {step <= 5 && (
        <div className="mb-8 space-y-4">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-muted">
            <span>STEP {step} OF 5</span>
            <span>PROFILE STRENGTH: {calculatedStrength()}%</span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-border h-2 rounded-full overflow-hidden">
            <div
              className="bg-primary-brand h-full transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* STEP 1: EDUCATION */}
      {step === 1 && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-brand/15 text-primary-brand text-xs font-bold">
              <GraduationCap className="w-4 h-4" />
              <span>STEP 1: ACADEMIC BACKGROUND</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl">Tell us about your education</h2>
            <p className="text-sm text-secondary-text">
              Talentra uses your college, degree, and graduation year to verify eligibility rules automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                College / University
              </label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
                placeholder="e.g. Stanford University / IIT"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                Degree Program
              </label>
              <select
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
              >
                <option value="B.Tech">B.Tech / B.E.</option>
                <option value="B.Sc">B.Sc / BS</option>
                <option value="M.Tech">M.Tech / M.E.</option>
                <option value="M.Sc">M.Sc / MS</option>
                <option value="BCA">BCA / MCA</option>
                <option value="Other">Other Degree</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                Branch / Major
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
                placeholder="Computer Science, AI/ML, Electrical..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                Graduation Year
              </label>
              <select
                value={gradYear}
                onChange={(e) => setGradYear(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
              >
                {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
                Current CGPA (Out of 10.0)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={cgpa}
                onChange={(e) => setCgpa(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-6 py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm hover:bg-primary-brand/90 transition flex items-center gap-2"
            >
              <span>Next: Skills</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SKILLS */}
      {step === 2 && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-brand/15 text-primary-brand text-xs font-bold">
              <Code className="w-4 h-4" />
              <span>STEP 2: TECHNICAL & DOMAIN SKILLS</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl">Select your active skills</h2>
            <p className="text-sm text-secondary-text">
              Our ML model compares your skills against opportunity prerequisite requirements to identify high matches and skill gaps.
            </p>
          </div>

          {/* Add custom skill */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customSkillInput}
              onChange={(e) => setCustomSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
              placeholder="Add a custom skill (e.g. Rust, PyTorch, GraphQL)..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-surface text-sm"
            />
            <button
              type="button"
              onClick={addCustomSkill}
              className="px-4 py-2.5 rounded-xl bg-bg-secondary text-primary-text font-bold text-sm hover:bg-border transition flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          {/* Skill pills */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">
              Suggested Skills ({selectedSkills.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableSkillSuggestions.map((skill) => {
                const selected = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition border ${
                      selected
                        ? 'bg-primary-brand text-surface border-primary-brand shadow-subtle'
                        : 'bg-surface text-secondary-text border-border hover:border-secondary-brand'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}{skill}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-6 py-3 rounded-xl border border-border bg-surface font-bold text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-6 py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm flex items-center gap-2"
            >
              <span>Next: Interests</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: INTERESTS */}
      {step === 3 && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold">
              <Compass className="w-4 h-4" />
              <span>STEP 3: LEARNING INTERESTS</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl">What domains excite you most?</h2>
            <p className="text-sm text-secondary-text">
              Select key technical fields and research areas you want to explore.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {availableInterests.map((interest) => {
              const selected = selectedInterests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleSelection(interest, selectedInterests, setSelectedInterests)}
                  className={`p-4 rounded-xl text-left border text-sm font-bold transition ${
                    selected
                      ? 'bg-accent/15 text-primary-text border-accent'
                      : 'bg-surface text-secondary-text border-border hover:border-accent'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{interest}</span>
                    {selected && <CheckCircle2 className="w-4 h-4 text-accent" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-6 py-3 rounded-xl border border-border bg-surface font-bold text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="px-6 py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm flex items-center gap-2"
            >
              <span>Next: Categories</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: OPPORTUNITY PREFERENCES */}
      {step === 4 && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-brand/15 text-primary-brand text-xs font-bold">
              <Sparkles className="w-4 h-4" />
              <span>STEP 4: OPPORTUNITY CATEGORIES</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl">Which opportunity types do you prefer?</h2>
            <p className="text-sm text-secondary-text">
              Talentra focuses exclusively on these six supported opportunity verticals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {availableCategories.map((cat) => {
              const selected = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleSelection(cat, selectedCategories, setSelectedCategories)}
                  className={`p-4 rounded-xl border text-left flex items-center justify-between transition ${
                    selected
                      ? 'bg-primary-brand text-surface border-primary-brand shadow-subtle'
                      : 'bg-surface text-primary-text border-border hover:border-primary-brand'
                  }`}
                >
                  <span className="font-bold text-sm">{cat}</span>
                  {selected && <CheckCircle2 className="w-5 h-5 text-surface" />}
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-6 py-3 rounded-xl border border-border bg-surface font-bold text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setStep(5)}
              className="px-6 py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm flex items-center gap-2"
            >
              <span>Next: Goals</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: GOALS */}
      {step === 5 && (
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold">
              <Target className="w-4 h-4" />
              <span>STEP 5: CAREER & ACADEMIC GOALS</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl">What are your primary goals?</h2>
            <p className="text-sm text-secondary-text">
              Helps Talentra prioritize opportunities that advance your long-term roadmap.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableGoals.map((goal) => {
              const selected = selectedGoals.includes(goal);
              return (
                <button
                  key={goal}
                  type="button"
                  onClick={() => toggleSelection(goal, selectedGoals, setSelectedGoals)}
                  className={`p-4 rounded-xl border text-left font-bold text-sm transition ${
                    selected
                      ? 'bg-accent text-primary-text border-accent shadow-subtle'
                      : 'bg-surface text-secondary-text border-border hover:border-accent'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{goal}</span>
                    {selected && <CheckCircle2 className="w-4 h-4 text-primary-text" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(4)}
              className="px-6 py-3 rounded-xl border border-border bg-surface font-bold text-sm flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={handleFinish}
              disabled={submitting}
              className="px-8 py-3 rounded-xl bg-primary-brand text-surface font-extrabold text-sm hover:bg-primary-brand/90 transition shadow-card flex items-center gap-2"
            >
              <span>{submitting ? 'Analyzing Profile...' : 'Complete Profile Setup'}</span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 6: PROFILE READY CARD */}
      {step === 6 && (
        <div className="bg-card border border-border rounded-3xl p-10 shadow-card text-center space-y-6 animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-secondary-brand/20 text-primary-brand flex items-center justify-center mx-auto text-2xl font-bold">
            🎉
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-extrabold text-3xl text-primary-text">
              Your Talentra profile is ready.
            </h2>
            <p className="text-base text-secondary-text max-w-md mx-auto">
              Our machine learning recommendation engine has analyzed your profile against active hackathons, scholarships, and fellowships.
            </p>
          </div>

          <div className="p-6 bg-surface border border-border rounded-2xl max-w-xs mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">CALCULATED PROFILE STRENGTH</span>
            <div className="text-4xl font-display font-extrabold text-primary-brand">
              {calculatedStrength()}%
            </div>
            <p className="text-xs text-secondary-text">Ready for high-accuracy ML scoring</p>
          </div>

          <div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-8 py-4 rounded-xl bg-primary-brand text-surface font-extrabold text-base hover:bg-primary-brand/90 transition shadow-card inline-flex items-center gap-2"
            >
              <span>Go to Personalized Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
