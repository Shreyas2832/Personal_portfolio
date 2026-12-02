import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Terminal, ShieldAlert } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

export function NotFoundPage() {
  return (
    <div className="w-full min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-20">
      <Card elevated className="max-w-md w-full p-8 text-center space-y-6 border-surface-border">
        {/* Radar Icon */}
        <div className="w-16 h-16 rounded-2xl bg-surface-card border border-surface-border flex items-center justify-center mx-auto text-accent">
          <Compass className="w-8 h-8 animate-spin-slow" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-error/10 border border-status-error/20 text-[11px] font-mono text-status-error">
            <ShieldAlert className="w-3 h-3" />
            <span>HTTP 404 • ROUTE UNRESOLVED</span>
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
            The resource, case study, or endpoint you navigated to does not exist or may have been repositioned.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" icon={ArrowLeft} className="w-full sm:w-auto">
              Return to Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
