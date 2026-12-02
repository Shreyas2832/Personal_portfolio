import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail, ArrowUpRight, ShieldCheck, Heart } from 'lucide-react';

export function Footer({ profile }) {
  const currentYear = new Date().getFullYear();
  const name = profile?.name || 'Shreyas Dorugade';
  const email = profile?.email || '[YOUR_EMAIL]@domain.com';
  const githubUrl = profile?.githubUrl || 'https://github.com';
  const linkedinUrl = profile?.linkedinUrl || 'https://linkedin.com';

  return (
    <footer className="w-full border-t border-surface-border bg-background-alt text-text-secondary mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Column 1: Brand & Bio */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-surface-elevated border border-surface-border flex items-center justify-center font-mono text-xs font-bold text-accent">
                &lt;/&gt;
              </div>
              <span className="font-semibold text-base text-text-primary tracking-tight">
                {name}
              </span>
              <span className="text-xs font-mono text-accent bg-accent-soft px-2 py-0.5 rounded-full border border-accent/20">
                Software Engineer
              </span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed max-w-md">
              {profile?.shortIntro || ''}
            </p>
            <p className="text-xs font-mono text-text-muted">
              Based in {profile?.location || 'Mumbai, India'}
            </p>
          </div>

          {/* Column 2: Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary font-mono">
              Directory
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-accent transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-accent transition-colors">Projects & Case Studies</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-accent transition-colors">About & Education</Link>
              </li>
              <li>
                <Link to="/skills" className="hover:text-accent transition-colors">Technical Stack</Link>
              </li>
              <li>
                <Link to="/experience" className="hover:text-accent transition-colors">Career Timeline</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-accent transition-colors">Contact Inquiries</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Connect & Admin */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary font-mono">
              Connect & Admin
            </h4>
            <ul className="space-y-2 text-xs">
              {githubUrl && !githubUrl.includes('[YOUR') && (
                <li>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3 text-text-muted" />
                  </a>
                </li>
              )}
              {linkedinUrl && !linkedinUrl.includes('[YOUR') && (
                <li>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3 h-3 text-text-muted" />
                  </a>
                </li>
              )}
              {email && !email.includes('[YOUR') && (
                <li>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Me</span>
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-white bg-surface-card hover:bg-surface-elevated px-2.5 py-1.5 rounded-lg border border-surface-border transition-smooth"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-accent" />
                  <span>Enter Information (Admin)</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© {currentYear} {name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/contact" className="hover:text-accent transition-colors">
              Open to Opportunities
            </Link>
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
              Engineered with <Heart className="w-3 h-3 text-status-error inline" /> in Mumbai
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
