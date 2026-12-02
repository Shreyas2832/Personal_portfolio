import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  Mail,
  ShieldCheck,
  Github,
  Linkedin,
  ExternalLink,
  Code2,
  Sparkles,
  MapPin,
  Briefcase,
  Terminal,
  Activity
} from 'lucide-react';
import { api } from '../../services/api';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export function HomePage() {
  const [profile, setProfile] = useState(null);
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [profRes, projRes] = await Promise.all([
          api.getProfile().catch(() => ({ profile: null })),
          api.getProjects({ featured: 'true' }).catch(() => ({ projects: [] })),
        ]);
        if (profRes.profile) setProfile(profRes.profile);
        if (projRes.projects) setFeaturedProjects(projRes.projects.slice(0, 5));
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const name = profile?.name || 'Shreyas Dorugade';
  const title = profile?.title || 'Software Engineer';
  const location = profile?.location || 'Mumbai, India';
  const shortIntro = profile?.shortIntro || 'Engineering high-throughput distributed backends, resilient microservices, and modern reactive web applications.';
  const nowBuilding = profile?.nowBuilding;
  const githubUrl = profile?.githubUrl;
  const linkedinUrl = profile?.linkedinUrl;
  const profilePhotoUrl = profile?.profilePhotoUrl;

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-surface-border">
        {/* Subtle Background Glow & Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(11,15,20,0))] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293715_1px,transparent_1px),linear-gradient(to_bottom,#1f293715_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-8 space-y-6">
              {/* Status Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-elevated/80 border border-surface-border text-xs">
                <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
                <span className="text-text-secondary font-mono">Available for software engineering roles</span>
                <span className="text-surface-border">•</span>
                <span className="text-accent font-mono flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {location}
                </span>
              </div>

              {/* Title & Headline */}
              <div className="space-y-2">
                <p className="font-mono text-sm sm:text-base text-accent font-medium tracking-wide">
                  Hi, I’m
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text-primary text-balance">
                  {name}
                </h1>
                <h2 className="text-xl sm:text-2xl font-mono text-text-secondary font-normal">
                  {title}
                </h2>
              </div>

              {/* One-line Intro */}
              <p className="text-base sm:text-lg text-text-secondary max-w-2xl leading-relaxed text-balance">
                {shortIntro}
              </p>

              {/* Currently Building Badge if present */}
              {nowBuilding && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-card border border-surface-border/80 max-w-2xl">
                  <Activity className="w-4 h-4 text-accent mt-0.5 shrink-0 animate-pulse" />
                  <div className="text-xs space-y-0.5">
                    <span className="font-mono text-accent font-semibold uppercase tracking-wider">
                      Currently Building
                    </span>
                    <p className="text-text-secondary">{nowBuilding}</p>
                  </div>
                </div>
              )}

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/projects">
                  <Button variant="primary" size="md" icon={ArrowRight}>
                    View Projects
                  </Button>
                </Link>

                {profile?.resumeUrl ? (
                  <a href="/api/public/resume" target="_blank" rel="noopener noreferrer">
                    <Button variant="secondary" size="md" icon={FileText}>
                      Download Resume
                    </Button>
                  </a>
                ) : null}

                <Link to="/contact">
                  <Button variant="outline" size="md" icon={Mail}>
                    Contact Me
                  </Button>
                </Link>

                <Link to="/admin">
                  <Button
                    variant="ghost"
                    size="md"
                    icon={ShieldCheck}
                    className="border border-surface-border text-accent hover:border-accent/40"
                  >
                    Enter Information
                  </Button>
                </Link>
              </div>

              {/* Social Channels */}
              <div className="flex items-center gap-4 pt-2 text-xs text-text-muted">
                <span className="font-mono">Explore channels:</span>
                {githubUrl && !githubUrl.includes('[YOUR') && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {linkedinUrl && !linkedinUrl.includes('[YOUR') && (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-text-secondary hover:text-accent transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Photo or System Spec Card */}
            <div className="lg:col-span-4 flex justify-center">
              {profilePhotoUrl ? (
                <div className="relative group">
                  <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-primary to-accent opacity-30 blur-lg group-hover:opacity-50 transition-smooth" />
                  <img
                    src={profilePhotoUrl}
                    alt={name}
                    className="relative w-64 h-64 sm:w-72 sm:h-72 object-cover rounded-2xl border-2 border-surface-border bg-surface-elevated shadow-card"
                  />
                </div>
              ) : (
                <Card elevated className="p-6 w-full max-w-sm space-y-4 border-surface-border">
                  <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-accent" />
                      <span className="font-mono text-xs text-text-primary font-medium">system.spec</span>
                    </div>
                    <span className="text-[11px] font-mono text-status-success">ONLINE</span>
                  </div>
                  <div className="space-y-2 text-xs font-mono text-text-secondary">
                    <div className="flex justify-between">
                      <span className="text-text-muted">LOCATION:</span>
                      <span className="text-text-primary">{location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">ROLE:</span>
                      <span className="text-text-primary">{title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-text-muted">STATUS:</span>
                      <span className="text-status-success font-semibold">Active</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-surface-border">
                    <Link
                      to="/skills"
                      className="text-xs font-mono text-accent hover:underline flex items-center justify-between"
                    >
                      <span>Explore Technical Architecture</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section (Hidden if empty) */}
      {featuredProjects.length > 0 && (
        <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-accent font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Production Work</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
                Featured Engineering Projects
              </h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-accent hover:text-white transition-colors group"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <Card
                key={project.id}
                hoverable
                className="flex flex-col overflow-hidden group"
              >
                {/* Screenshot / Image Thumbnail */}
                {project.screenshotUrl ? (
                  <div className="relative h-48 w-full overflow-hidden bg-surface-elevated border-b border-surface-border">
                    <img
                      src={project.screenshotUrl}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge variant="accent" size="sm">
                        {project.category}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="relative h-32 w-full flex items-center justify-center bg-surface-elevated border-b border-surface-border">
                    <Code2 className="w-10 h-10 text-surface-border-subtle" />
                    <div className="absolute top-3 right-3">
                      <Badge variant="accent" size="sm">
                        {project.category}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-text-muted font-mono">
                      <span>{project.role || 'Software Engineer'}</span>
                      <span>{project.completionDate || 'Ongoing'}</span>
                    </div>

                    <h3 className="text-lg font-bold text-text-primary group-hover:text-accent transition-colors line-clamp-1">
                      {project.title}
                    </h3>

                    <p className="text-xs text-text-secondary leading-relaxed line-clamp-3">
                      {project.shortDescription}
                    </p>
                  </div>

                  {/* Tech Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.techStack?.slice(0, 4).map((tech) => (
                      <Badge key={tech} variant="default" size="sm">
                        {tech}
                      </Badge>
                    ))}
                    {project.techStack?.length > 4 && (
                      <span className="text-[10px] font-mono text-text-muted self-center">
                        +{project.techStack.length - 4} more
                      </span>
                    )}
                  </div>

                  {/* Action Links */}
                  <div className="pt-4 border-t border-surface-border flex items-center justify-between text-xs">
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                    >
                      <span>View Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-2">
                      {project.githubUrl && !project.githubUrl.includes('[YOUR') && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
                          title="View GitHub Repository"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                      {project.liveDemoUrl && !project.liveDemoUrl.includes('[YOUR') && (
                        <a
                          href={project.liveDemoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
                          title="Live Demo"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Quick Bio & Opportunities Callout */}
      <section className="py-16 border-t border-surface-border bg-background-alt">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card elevated className="p-8 sm:p-12 relative overflow-hidden border-surface-border">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono text-accent">
                <Briefcase className="w-4 h-4" />
                <span>OPEN FOR ENGINEERING ENGAGEMENTS</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-text-primary">
                Interested in building resilient systems together?
              </h3>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                Whether you’re looking to scale backend infrastructure, architect distributed microservices, or build modern web platforms, I’m open to full-time engineering roles, high-impact consulting, and technical collaboration.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/contact">
                  <Button variant="primary" size="md" icon={Mail}>
                    Start a Conversation
                  </Button>
                </Link>
                <Link to="/about">
                  <Button variant="outline" size="md">
                    Read Engineering Background
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
