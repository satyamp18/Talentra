import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Sparkles, Compass, Bookmark, Briefcase, BarChart2, 
  User as UserIcon, Shield, LogOut, Menu, X, Bell
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { name: 'Discover', path: '/opportunities', icon: Compass },
    { name: 'Recommendations', path: '/dashboard', icon: Sparkles },
    { name: 'Saved', path: '/saved', icon: Bookmark },
    { name: 'Applications', path: '/applications', icon: Briefcase },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-bg-main/90 backdrop-blur-md border-b border-border transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-primary-brand flex items-center justify-center text-surface font-display font-extrabold text-xl shadow-subtle group-hover:scale-105 transition-transform">
              T
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-xl tracking-tight text-primary-text group-hover:text-primary-brand transition-colors">
                TALENTRA
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-secondary-text -mt-1">
                Opportunity Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Center Nav */}
          {user && (
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-primary-brand text-surface shadow-subtle'
                        : 'text-secondary-text hover:text-primary-text hover:bg-bg-secondary'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {/* Desktop Right User Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent/15 text-accent border border-accent/30 hover:bg-accent/25 transition"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                
                <button 
                  className="p-2 text-secondary-text hover:text-primary-text hover:bg-bg-secondary rounded-lg transition"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-3 pl-2 border-l border-border">
                  <Link
                    to="/onboarding"
                    className="flex items-center gap-2 text-sm font-medium text-primary-text hover:text-primary-brand transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-secondary-brand/20 text-primary-brand flex items-center justify-center font-bold text-xs border border-secondary-brand/30">
                      {user.full_name.charAt(0).toUpperCase()}
                    </div>
                    <span className="max-w-[120px] truncate">{user.full_name}</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="p-2 text-muted hover:text-status-danger transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-secondary-text hover:text-primary-text transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold bg-primary-brand text-surface rounded-xl hover:bg-primary-brand/90 transition shadow-subtle"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-secondary-text hover:text-primary-text hover:bg-bg-secondary"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border px-4 pt-2 pb-4 space-y-2">
          {user ? (
            <>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium ${
                    isActive(link.path)
                      ? 'bg-primary-brand text-surface'
                      : 'text-secondary-text hover:bg-bg-secondary'
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  <span>{link.name}</span>
                </Link>
              ))}
              {user.role === 'ADMIN' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-accent hover:bg-bg-secondary"
                >
                  <Shield className="w-5 h-5" />
                  <span>Admin Panel</span>
                </Link>
              )}
              <div className="pt-4 border-t border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-secondary-brand/20 text-primary-brand flex items-center justify-center font-bold text-xs">
                    {user.full_name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium">{user.full_name}</span>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="flex items-center gap-1 text-sm font-medium text-status-danger"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2 text-base font-semibold text-secondary-text"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 text-base font-semibold bg-primary-brand text-surface rounded-xl"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
