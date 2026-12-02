import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Calendar,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Cpu,
  Target,
  Sparkles
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        const res = await api.getProjectBySlug(slug);
        if (res.project) {
          setProject(res.project);
        } else {
          setError('Project not found');
        }
      } catch (err) {
        setError(err.message || 'Failed to load case study.');
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 space-y-8 animate-pulse">
        <div className="h-6 w-32 bg-surface-card rounded" />
        <div className="h-12 w-3/4 bg-surface-card rounded" />
        <div className="h-64 w-full bg-surface-card rounded-card" />
        <div className="h-40 w-full bg-surface-card rounded-card" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <AlertTriangle className="w-12 h-12 text-status-warning mx-auto" />
        <h2 className="text-2xl font-bold text-text-primary">Case Study Not Found</h2>
        <p className="text-sm text-text-secondary">
          The requested project case study could not be found or has not been published yet.
        </p>
        <Link to="/projects">
          <Button variant="primary" icon={ArrowLeft}>
            Back to Projects Directory
          </Button>
        </Link>
      </div>
    );
  }

  const caseStudy = project.caseStudy || {};
  const hasDecisions = caseStudy.technicalDecisions && caseStudy.technicalDecisions.length > 0;
  const hasChallenges = caseStudy.challengesAndSolutions && caseStudy.challengesAndSolutions.length > 0;
  const hasMetrics = caseStudy.verifiedMetrics && caseStudy.verifiedMetrics.length > 0;
  const hasFuture = caseStudy.futureImprovements && caseStudy.futureImprovements.length > 0;
  const hasResponsibilities = caseStudy.myResponsibilities && caseStudy.myResponsibilities.length > 0;
  const hasFeatures = caseStudy.solutionFeatures && caseStudy.solutionFeatures.length > 0;

  return (
    <article className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-surface-border pb-6">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs font-mono text-text-secondary hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>

        <div className="flex items-center gap-3">
          {project.githubUrl && !project.githubUrl.includes('[YOUR') && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-surface-card hover:bg-surface-elevated border border-surface-border text-text-primary transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Source Repository</span>
            </a>
          )}
          {project.liveDemoUrl && !project.liveDemoUrl.includes('[YOUR') && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-primary hover:bg-primary-hover text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Deployment</span>
            </a>
          )}
        </div>
      </div>

      {/* Case Study Header */}
      <header className="space-y-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          <Badge variant="accent">{project.category}</Badge>
          <span className="text-text-muted">•</span>
          <span className="text-text-secondary flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {project.completionDate || 'Ongoing'}
          </span>
          {project.featured && (
            <>
              <span className="text-text-muted">•</span>
              <span className="text-primary font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Featured Case Study
              </span>
            </>
          )}
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
          {project.title}
        </h1>

        <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
          {project.shortDescription}
        </p>

        {/* Role & Tech Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 rounded-xl bg-surface-card border border-surface-border">
          <div>
            <span className="text-[11px] font-mono uppercase text-text-muted block">Role / Contribution</span>
            <span className="text-sm font-semibold text-text-primary">{project.role || 'Software Engineer'}</span>
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase text-text-muted block">Category</span>
            <span className="text-sm font-semibold text-accent">{project.category}</span>
          </div>
          <div className="sm:col-span-2 md:col-span-1">
            <span className="text-[11px] font-mono uppercase text-text-muted block mb-1">Stack</span>
            <div className="flex flex-wrap gap-1">
              {project.techStack?.map((t) => (
                <span key={t} className="text-[11px] font-mono bg-surface-elevated px-2 py-0.5 rounded text-text-secondary border border-surface-border">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Screenshot */}
      {project.screenshotUrl && (
        <div className="rounded-card overflow-hidden border border-surface-border bg-surface-elevated shadow-card">
          <img
            src={project.screenshotUrl}
            alt={project.title}
            className="w-full max-h-[500px] object-cover"
          />
        </div>
      )}

      {/* Problem & Target Users */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {caseStudy.problemSolves && (
          <Card elevated className="p-6 space-y-3 border-surface-border">
            <div className="flex items-center gap-2 text-xs font-mono text-status-warning uppercase">
              <AlertTriangle className="w-4 h-4" />
              <span>Problem Solved</span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              {caseStudy.problemSolves}
            </p>
          </Card>
        )}

        {caseStudy.targetUsers && (
          <Card elevated className="p-6 space-y-3 border-surface-border">
            <div className="flex items-center gap-2 text-xs font-mono text-accent uppercase">
              <Target className="w-4 h-4" />
              <span>Target Users &amp; Context</span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">
              {caseStudy.targetUsers}
            </p>
          </Card>
        )}
      </div>

      {/* Solution & Main Features */}
      {caseStudy.overview && (
        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-text-primary">System Overview</h2>
          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            {caseStudy.overview}
          </p>
        </section>
      )}

      {/* Responsibilities & Features */}
      {(hasResponsibilities || hasFeatures) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hasResponsibilities && (
            <Card className="p-6 space-y-4 border-surface-border">
              <h3 className="text-base font-semibold text-text-primary flex items-center gap-2">
                <Cpu className="w-4 h-4 text-accent" />
                <span>My Responsibilities</span>
              </h3>
              <ul className="space-y-2.5">
                {caseStudy.myResponsibilities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-text-secondary">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {hasFeatures && (
            <Card className="p-6 space-y-4 border-surface-border">
              <h3 className="text-base font-semibold text-text-primary flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-status-success" />
                <span>Key Features &amp; Architecture</span>
              </h3>
              <ul className="space-y-2.5">
                {caseStudy.solutionFeatures.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-text-secondary">
                    <span className="w-1.5 h-1.5 rounded-full bg-status-success mt-1.5 shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {/* Architectural Decisions & Rationale */}
      {hasDecisions && (
        <section className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary">
              Important Technical Decisions
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Key engineering architectural choices and the trade-off rationale behind them.
            </p>
          </div>
          <div className="space-y-4">
            {caseStudy.technicalDecisions.map((item, idx) => (
              <Card key={idx} elevated className="p-5 space-y-2 border-surface-border">
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-accent">
                  <span className="w-5 h-5 rounded-md bg-accent-soft text-accent flex items-center justify-center text-[10px]">
                    0{idx + 1}
                  </span>
                  <span>{item.decision}</span>
                </div>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed pl-7">
                  {item.rationale}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Challenges & Solutions */}
      {hasChallenges && (
        <section className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary">
              Challenges &amp; Engineering Solutions
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Non-trivial blockers encountered during development and how they were resolved.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {caseStudy.challengesAndSolutions.map((item, idx) => (
              <Card key={idx} className="p-5 space-y-3 border-surface-border">
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase text-status-warning block">
                    Challenge
                  </span>
                  <p className="text-xs font-semibold text-text-primary">
                    {item.challenge}
                  </p>
                </div>
                <div className="pt-2 border-t border-surface-border space-y-1">
                  <span className="text-[11px] font-mono uppercase text-status-success block">
                    Solution
                  </span>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {item.solution}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Verified Metrics (Shown ONLY if provided!) */}
      {hasMetrics && (
        <section className="p-6 sm:p-8 rounded-card bg-surface-elevated border border-surface-border space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-status-success">
            <TrendingUp className="w-4 h-4" />
            <span>VERIFIED PERFORMANCE &amp; METRICS</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
            {caseStudy.verifiedMetrics.map((metric, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-surface-card border border-surface-border space-y-1">
                <p className="text-xs sm:text-sm font-mono text-accent font-semibold">{metric}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lessons Learned & Future Improvements */}
      {(caseStudy.whatILearned || hasFuture) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {caseStudy.whatILearned && (
            <Card className="p-6 space-y-3 border-surface-border">
              <div className="flex items-center gap-2 text-xs font-mono text-accent uppercase">
                <Lightbulb className="w-4 h-4" />
                <span>What I Learned</span>
              </div>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                {caseStudy.whatILearned}
              </p>
            </Card>
          )}

          {hasFuture && (
            <Card className="p-6 space-y-3 border-surface-border">
              <div className="flex items-center gap-2 text-xs font-mono text-text-primary uppercase">
                <Layers className="w-4 h-4 text-accent" />
                <span>Future Roadmap &amp; Optimizations</span>
              </div>
              <ul className="space-y-2">
                {caseStudy.futureImprovements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-text-secondary">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {/* Bottom Back Button */}
      <div className="pt-8 border-t border-surface-border flex justify-between items-center">
        <Link to="/projects">
          <Button variant="outline" icon={ArrowLeft}>
            Back to All Projects
          </Button>
        </Link>
        <Link to="/contact">
          <Button variant="primary">
            Discuss This Project
          </Button>
        </Link>
      </div>
    </article>
  );
}
