import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid email or password');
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
            Welcome back to Talentra
          </h2>
          <p className="text-sm text-secondary-text">
            Sign in to access your personalized opportunity rankings.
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
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-primary-text focus:outline-none focus:border-primary-brand text-sm"
              placeholder="student@university.edu"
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
              placeholder="••••••••"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-primary-brand text-surface font-bold text-sm hover:bg-primary-brand/90 transition shadow-subtle flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-secondary-text pt-4 border-t border-border">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-brand font-bold hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};
