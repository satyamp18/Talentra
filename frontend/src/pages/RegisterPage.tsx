import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, AlertCircle } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName, email, password);
      navigate('/onboarding');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <div className="bg-card border border-border rounded-2xl p-8 shadow-card space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-primary-brand text-surface flex items-center justify-center font-display font-extrabold text-2xl mx-auto">
            T
          </div>
          <h2 className="font-display font-extrabold text-2xl text-primary-text">
            Create your Talentra Account
          </h2>
          <p className="text-sm text-secondary-text">
            Start receiving AI-ranked opportunity intelligence.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-status-danger/10 border border-status-danger/30 rounded-xl text-status-danger text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-primary-text focus:outline-none focus:border-primary-brand text-sm"
              placeholder="Alex Mercer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-primary-text focus:outline-none focus:border-primary-brand text-sm"
              placeholder="alex@university.edu"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-primary-text focus:outline-none focus:border-primary-brand text-sm"
              placeholder="At least 6 characters"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-secondary-text mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-primary-text focus:outline-none focus:border-primary-brand text-sm"
              placeholder="Repeat password"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm hover:bg-primary-brand/90 transition shadow-subtle flex items-center justify-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? 'Creating Account...' : 'Continue to Onboarding'}</span>
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-secondary-text pt-2 border-t border-border">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-brand font-bold hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
