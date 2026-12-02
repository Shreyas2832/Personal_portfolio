import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  MapPin,
  ExternalLink,
  Terminal,
  FileText,
  Building2,
  Code2
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export function ExperiencePage() {
  const [experience, setExperience] = useState([]);
  const [hasResume, setHasResume] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadExperience() {
      try {
        const [expRes, profRes] = await Promise.all([
          api.getExperience().catch(() => ({ experience: [] })),
          api.getProfile().catch(() => ({ profile: null })),
        ]);
        if (expRes.experience) setExperience(expRes.experience);
        if (profRes.profile?.resumeUrl) setHasResume(true);
      } catch (err) {
        console.error('Failed to load experience:', err);
      } finally {
        setLoading(false);
      }
    }
    loadExperience();
  }, []);

  const getTypeLabel = (type) => {
    switch (type) {
      case 'job': return 'Full-Time';
      case 'internship': return 'Internship';
      case 'freelance': return 'Contract / Freelance';
      case 'open-source': return 'Open Source Core';
      case 'practical': return 'Practical Engineering';
      default: return 'Experience';
    }
  };

  const getTypeBadgeVariant = (type) => {
    switch (type) {
      case 'job': return 'primary';
      case 'freelance': return 'accent';
      case 'open-source': return 'success';
      default: return 'default';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
          <Terminal className="w-3.5 h-3.5" />
          <span>PRODUCTION TRACK RECORD</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
          Engineering Experience
        </h1>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
          Chronological history of software engineering responsibilities, infrastructure design, and measured engineering impact across production systems.
        </p>
      </div>

      {/* Experience Timeline */}
      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-6 h-48 animate-pulse bg-surface-card/60" />
          ))}
        </div>
      ) : experience.length === 0 ? (
        <Card className="p-12 text-center text-text-muted">
          <p className="text-sm">No experience entries published yet.</p>
        </Card>
      ) : (
        <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-2 sm:before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-border">
          {experience.map((entry) => (
            <div key={entry.id} className="relative group">
              {/* Timeline Indicator Dot */}
              <div className="absolute -left-6 sm:-left-8 top-6 w-3 h-3 rounded-full bg-surface-card border-2 border-accent group-hover:bg-accent transition-colors" />

              <Card elevated className="p-6 space-y-4 border-surface-border hover:border-surface-border-subtle transition-smooth">
                {/* Header Info */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-text-primary">
                        {entry.role}
                      </h2>
                      <Badge variant={getTypeBadgeVariant(entry.type)} size="sm">
                        {getTypeLabel(entry.type)}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-accent">
                      <Building2 className="w-3.5 h-3.5" />
                      {entry.link ? (
                        <a
                          href={entry.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline inline-flex items-center gap-1 font-semibold"
                        >
                          <span>{entry.organization}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-semibold text-text-primary">{entry.organization}</span>
                      )}
                    </div>
                  </div>

                  {/* Dates & Location */}
                  <div className="flex sm:flex-col items-start sm:items-end gap-2 sm:gap-1 text-xs font-mono text-text-muted shrink-0">
                    <span className="flex items-center gap-1 text-text-secondary">
                      <Calendar className="w-3 h-3 text-accent" />
                      {entry.startDate} – {entry.endDate || 'Present'}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {entry.location} ({entry.locationType || 'Remote'})
                    </span>
                  </div>
                </div>

                {/* Achievement Bullets */}
                <ul className="space-y-2 pt-2 border-t border-surface-border/60">
                  {entry.descriptionBullets?.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-text-secondary leading-relaxed">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* Technologies Used */}
                {entry.technologies && entry.technologies.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {entry.technologies.map((t) => (
                      <span
                        key={t}
                        className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-surface-card text-text-muted border border-surface-border"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          ))}
        </div>
      )}

      {/* Resume CTA */}
      {hasResume && (
        <div className="pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-text-secondary">
            Need a complete, formatted PDF copy of my resume and background?
          </p>
          <a href="/api/public/resume" target="_blank" rel="noopener noreferrer">
            <Button variant="primary" size="sm" icon={FileText}>
              Download Full Resume
            </Button>
          </a>
        </div>
      )}
    </div>
  );
}
