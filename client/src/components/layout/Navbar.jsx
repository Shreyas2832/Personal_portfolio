import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';

export function Navbar({ profile }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Projects', path: '/projects' },
    { label: 'About', path: '/about' },
    { label: 'Skills', path: '/skills' },
    { label: 'Experience', path: '/experience' },
    { label: 'Contact', path: '/contact' },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const name = profile?.name || 'Shreyas Dorugade';

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/85 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-surface-elevated border border-surface-border flex items-center justify-center font-mono text-xs font-bold text-accent group-hover:border-accent/50 group-hover:shadow-glow transition-smooth">
            &lt;/&gt;
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-sm tracking-tight text-text-primary group-hover:text-accent transition-colors">
              {name}
            </span>
            <span className="text-[11px] font-mono text-text-muted leading-tight">
              Software Engineer
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-smooth ${
                isActive(link.path)
                  ? 'bg-surface-elevated text-accent border border-surface-border shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-card/60'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-2.5">
          {profile?.resumeUrl && (
            <a
              href="/api/public/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary bg-surface-card hover:bg-surface-elevated border border-surface-border transition-smooth"
            >
              <FileText className="w-3.5 h-3.5 text-accent" />
              <span>Resume</span>
            </a>
          )}

          <Link to="/admin">
            <Button variant="outline" size="sm" icon={ShieldCheck} className="border-primary/30 text-accent hover:bg-primary-subtle/30">
              Enter Information
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-card border border-transparent hover:border-surface-border transition-colors"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-surface-border bg-surface-card/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3">
          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-surface-elevated text-accent border border-surface-border'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated/50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="pt-3 border-t border-surface-border flex flex-col gap-2">
            <a
              href="/api/public/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium text-text-primary bg-surface-elevated border border-surface-border"
            >
              <FileText className="w-4 h-4 text-accent" />
              <span>Download Resume (PDF)</span>
            </a>
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="accent" size="sm" icon={ShieldCheck} className="w-full">
                Enter Information (Admin)
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

