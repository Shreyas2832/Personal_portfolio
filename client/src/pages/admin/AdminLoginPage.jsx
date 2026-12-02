import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export function AdminLoginPage() {
  const { login, setup, isAuthenticated, hasAdmin } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const isSetupMode = !hasAdmin;

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    try {
      setIsLoading(true);
      if (isSetupMode) {
        await setup(email.trim(), password);
        success('Admin account created! Welcome to your portfolio control center.');
      } else {
        await login(email.trim(), password);
        success('Authentication successful. Welcome back!');
      }
      const from = location.state?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your credentials.');
      error(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_40%,rgba(59,130,246,0.1),rgba(11,15,20,0))] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 space-y-6">
        {/* Back Link */}
        <div className="flex justify-between items-center px-4 sm:px-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Portfolio</span>
          </Link>
          <span className="text-[11px] font-mono text-text-muted">
            PORTFOLIO_OS v2.0
          </span>
        </div>

        {/* Brand Icon & Heading */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center mx-auto text-accent shadow-glow">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">
            {isSetupMode ? 'Create Initial Master Admin' : 'Admin Security Verification'}
          </h1>
          <p className="text-xs text-text-secondary">
            {isSetupMode
              ? 'Configure your master administrative credentials to begin managing your portfolio.'
              : 'Enter your credentials to manage content, case studies, and inquiries.'}
          </p>
        </div>

        {/* Card Form */}
        <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border shadow-2xl">
          {errorMessage && (
            <div className="p-3.5 rounded-lg bg-[#291114] border border-[#591B22] text-status-error flex items-start gap-2.5 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email Address"
              type="email"
              autoComplete="username"
              placeholder="e.g. admin@portfolio.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-text-secondary">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-card border border-surface-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary pr-10 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              icon={KeyRound}
              isLoading={isLoading}
              className="w-full"
            >
              {isSetupMode ? 'Create Master Admin & Proceed' : 'Authenticate & Enter Information'}
            </Button>
          </form>

          {/* Development Hint Box */}
          <div className="pt-4 border-t border-surface-border/60 text-[11px] font-mono text-text-muted space-y-1">
            <div className="flex justify-between items-center text-accent">
              <span>LOCAL_SEED_DEFAULTS:</span>
              <span className="text-status-success font-semibold">Active</span>
            </div>
            <p className="text-text-secondary">Email: <code className="text-text-primary">admin@portfolio.local</code></p>
            <p className="text-text-secondary">Password: <code className="text-text-primary">AdminSecurePass2026!</code></p>
          </div>
        </Card>
      </div>
    </div>
  );
}
