import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  MapPin,
  GraduationCap,
  Award,
  CheckCircle2,
  Quote,
  Sparkles,
  ExternalLink,
  Code2,
  Terminal,
  Heart
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export function AboutPage() {
  const [profile, setProfile] = useState(null);
  const [education, setEducation] = useState([]);
  const [extras, setExtras] = useState({ certifications: [], awards: [], testimonials: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [profRes, eduRes, extraRes] = await Promise.all([
          api.getProfile().catch(() => ({ profile: null })),
          api.getEducation().catch(() => ({ education: [] })),
          api.getExtras().catch(() => ({ certifications: [], awards: [], testimonials: [] })),
        ]);
        if (profRes.profile) setProfile(profRes.profile);
        if (eduRes.education) setEducation(eduRes.education);
        if (extraRes) setExtras(extraRes);
      } catch (err) {
        console.error('Failed to load about page:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const name = profile?.name || 'Shreyas Dorugade';
  const title = profile?.title || 'Software Engineer';
  const location = profile?.location || 'Mumbai, India';
  const bio = profile?.bio || 'Software Engineer based in Mumbai, India, specializing in backend architectures, distributed systems, and modern full-stack web platforms.';
  const aboutDetails = profile?.aboutDetails || {};
  const openTo = aboutDetails.openToOpportunities || [];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-16">
      {/* Intro Header */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
            <Terminal className="w-3.5 h-3.5" />
            <span>BACKGROUND &amp; PHILOSOPHY</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
            About {name}
          </h1>

          <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
            {bio}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {profile?.resumeUrl && (
              <a href="/api/public/resume" target="_blank" rel="noopener noreferrer">
                <Button variant="primary" icon={FileText}>
                  Download Resume
                </Button>
              </a>
            )}
            <Link to="/contact">
              <Button variant="outline">
                Contact {name}
              </Button>
            </Link>
          </div>
        </div>

        {/* Profile Avatar / Location */}
        <div className="md:col-span-4 flex flex-col items-center sm:items-start md:items-end">
          {profile?.profilePhotoUrl ? (
            <img
              src={profile.profilePhotoUrl}
              alt={name}
              className="w-48 h-48 rounded-2xl object-cover border-2 border-surface-border shadow-card"
            />
          ) : (
            <Card elevated className="p-6 w-full space-y-3 border-surface-border">
              <div className="flex items-center gap-2 text-xs font-mono text-accent">
                <MapPin className="w-4 h-4" />
                <span>LOCATION</span>
              </div>
              <p className="text-sm font-semibold text-text-primary">{location}</p>
              <p className="text-xs text-text-muted">
                Available for remote worldwide &amp; on-site in Mumbai.
              </p>
            </Card>
          )}
        </div>
      </section>

      {/* Focus & Opportunities */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {aboutDetails.background && (
          <Card className="p-6 space-y-3 border-surface-border">
            <h2 className="text-base font-semibold text-text-primary">
              Engineering Background
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {aboutDetails.background}
            </p>
          </Card>
        )}

        {aboutDetails.whatIEnjoyBuilding && (
          <Card className="p-6 space-y-3 border-surface-border">
            <h2 className="text-base font-semibold text-text-primary">
              What I Enjoy Building
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {aboutDetails.whatIEnjoyBuilding}
            </p>
          </Card>
        )}

        {aboutDetails.currentFocus && (
          <Card className="p-6 space-y-3 border-surface-border">
            <h2 className="text-base font-semibold text-text-primary">
              Current Technical Focus
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {aboutDetails.currentFocus}
            </p>
          </Card>
        )}

        {openTo.length > 0 && (
          <Card className="p-6 space-y-3 border-surface-border">
            <h2 className="text-base font-semibold text-text-primary">
              Opportunities I Am Open To
            </h2>
            <ul className="space-y-2">
              {openTo.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-text-secondary">
                  <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      {/* Education Section */}
      {education.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <GraduationCap className="w-4 h-4" />
            <span>ACADEMIC FOUNDATION</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">
            Education
          </h2>
          <div className="space-y-4">
            {education.map((edu) => (
              <Card key={edu.id} elevated className="p-6 space-y-2 border-surface-border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h3 className="text-base font-semibold text-text-primary">
                    {edu.degree}
                  </h3>
                  <span className="text-xs font-mono text-accent">
                    {edu.startDate} {edu.endDate ? `– ${edu.endDate}` : ''}
                  </span>
                </div>
                <p className="text-xs font-mono text-text-muted">
                  {edu.institution}
                </p>
                {edu.details && (
                  <p className="text-xs text-text-secondary pt-1 leading-relaxed">
                    {edu.details}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Optional Certifications Section (Hidden if empty) */}
      {extras.certifications && extras.certifications.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <Award className="w-4 h-4" />
            <span>CREDENTIALS &amp; VERIFICATIONS</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">
            Certifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {extras.certifications.map((cert) => (
              <Card key={cert.id} className="p-5 space-y-2 border-surface-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-text-primary">{cert.name}</h3>
                  {cert.verificationUrl && (
                    <a
                      href={cert.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text-muted hover:text-accent"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-xs text-text-muted font-mono">{cert.issuer} • {cert.date}</p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Optional Awards Section (Hidden if empty) */}
      {extras.awards && extras.awards.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <Sparkles className="w-4 h-4" />
            <span>HONORS &amp; RECOGNITION</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">
            Awards &amp; Accolades
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {extras.awards.map((award) => (
              <Card key={award.id} className="p-5 space-y-2 border-surface-border">
                <h3 className="text-sm font-semibold text-text-primary">{award.title}</h3>
                <p className="text-xs text-accent font-mono">{award.organization} • {award.date}</p>
                {award.description && (
                  <p className="text-xs text-text-secondary leading-relaxed">{award.description}</p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Optional Testimonials Section (Hidden if empty) */}
      {extras.testimonials && extras.testimonials.length > 0 && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <Quote className="w-4 h-4" />
            <span>ENDORSEMENTS</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary tracking-tight">
            Testimonials &amp; Colleague Reviews
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {extras.testimonials.map((t) => (
              <Card key={t.id} elevated className="p-6 space-y-4 border-surface-border">
                <Quote className="w-6 h-6 text-accent/40" />
                <p className="text-xs sm:text-sm text-text-secondary italic leading-relaxed">
                  "{t.quote}"
                </p>
                <div className="pt-2 border-t border-surface-border text-xs">
                  <p className="font-semibold text-text-primary">{t.personName}</p>
                  <p className="text-text-muted font-mono">{t.role} {t.organization ? `@ ${t.organization}` : ''}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
