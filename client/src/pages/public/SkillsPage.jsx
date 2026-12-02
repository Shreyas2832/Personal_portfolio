import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Terminal,
  Cpu,
  Database,
  Cloud,
  CheckCircle,
  Wrench,
  Sparkles,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

export function SkillsPage() {
  const [groupedSkills, setGroupedSkills] = useState({});
  const [allProjects, setAllProjects] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [loading, setLoading] = useState(true);

  const categories = [
    { title: 'Programming languages', icon: Code2, desc: 'Core foundational syntaxes and runtime systems' },
    { title: 'Frontend', icon: Sparkles, desc: 'Reactive client architecture, CSS tokens, DOM render engines' },
    { title: 'Backend', icon: Cpu, desc: 'Microservices, concurrent servers, messaging brokers, REST/RPC' },
    { title: 'Databases', icon: Database, desc: 'Relational ACID, in-memory caches, distributed KV datastores' },
    { title: 'DevOps and cloud', icon: Cloud, desc: 'Containerization, CI/CD automation, cloud infrastructure' },
    { title: 'Testing', icon: CheckCircle, desc: 'Automated test suites, mocks, integration & smoke validation' },
    { title: 'Development and design tools', icon: Wrench, desc: 'Version control, profilers, IDE tooling, design specs' },
  ];

  useEffect(() => {
    async function loadData() {
      try {
        const [skillRes, projRes] = await Promise.all([
          api.getSkills().catch(() => ({ grouped: {} })),
          api.getProjects().catch(() => ({ projects: [] })),
        ]);
        if (skillRes.grouped) setGroupedSkills(skillRes.grouped);
        if (projRes.projects) setAllProjects(projRes.projects);
      } catch (err) {
        console.error('Failed to load skills:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const getRelatedProjects = (projectIds) => {
    if (!projectIds || projectIds.length === 0) return [];
    return allProjects.filter(p => projectIds.includes(p.id) || projectIds.includes(p.slug));
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
          <Terminal className="w-3.5 h-3.5" />
          <span>TECHNICAL SPECIFICATIONS &amp; COMPETENCIES</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
          Architectural Stack &amp; Skills
        </h1>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
          Technologies and tools verified through active production deployment. Cleanly categorized without arbitrary percentage meters. Click any skill chip with linked work to view its associated project implementation.
        </p>
      </div>

      {/* Categories Grid */}
      {Object.values(groupedSkills).reduce((acc, list) => acc + (list?.length || 0), 0) === 0 ? (
        <Card elevated className="p-12 text-center space-y-3 border-surface-border">
          <Terminal className="w-8 h-8 text-text-muted mx-auto" />
          <h2 className="text-base font-semibold text-text-primary">No skills currently published</h2>
          <p className="text-xs text-text-muted max-w-md mx-auto">
            Technical skills and stack proficiencies can be added and categorized inside the Enter Information admin area.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const skills = groupedSkills[cat.title] || [];
            if (skills.length === 0) return null; // Hide empty category

            return (
              <Card key={cat.title} elevated className="p-6 space-y-4 border-surface-border">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-surface-card border border-surface-border flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-accent" />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="text-base font-semibold text-text-primary">
                      {cat.title}
                    </h2>
                    <p className="text-[11px] font-mono text-text-muted">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                {/* Skill Chips */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {skills.map((skill) => {
                    const related = getRelatedProjects(skill.relatedProjectIds);
                    const hasProjects = related.length > 0;

                    return (
                      <button
                        key={skill.id || skill.name}
                        onClick={() => hasProjects && setSelectedSkill({ ...skill, projects: related })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition-smooth border ${
                          hasProjects
                            ? 'bg-surface-card hover:bg-surface-elevated text-text-primary border-surface-border hover:border-accent hover:shadow-glow cursor-pointer'
                            : 'bg-surface-card/60 text-text-secondary border-surface-border/60 cursor-default'
                        }`}
                        title={hasProjects ? `Used in: ${related.map(p => p.title).join(', ')}` : skill.name}
                      >
                        <span>{skill.name}</span>
                        {hasProjects && (
                          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Selected Skill Project Linking Drawer/Modal */}
      {selectedSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <Card elevated className="w-full max-w-lg p-6 space-y-4 border-surface-border animate-scale-up">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <div className="flex items-center gap-2">
                <Badge variant="accent">{selectedSkill.name}</Badge>
                <span className="text-xs font-mono text-text-muted">
                  Used in {selectedSkill.projects?.length} Project(s)
                </span>
              </div>
              <button
                onClick={() => setSelectedSkill(null)}
                className="text-xs font-mono text-text-muted hover:text-text-primary"
              >
                [close]
              </button>
            </div>

            <p className="text-xs text-text-secondary">
              The following production projects actively implement <strong>{selectedSkill.name}</strong>:
            </p>

            <div className="space-y-3 pt-2">
              {selectedSkill.projects?.map((proj) => (
                <Link
                  key={proj.id}
                  to={`/projects/${proj.slug}`}
                  onClick={() => setSelectedSkill(null)}
                  className="block p-3 rounded-lg bg-surface-card hover:bg-surface-elevated border border-surface-border transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-primary group-hover:text-accent">
                      {proj.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <p className="text-[11px] text-text-muted mt-1 line-clamp-1">
                    {proj.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* CTA Box */}
      <section className="p-8 rounded-card bg-surface-elevated border border-surface-border flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base font-semibold text-text-primary">
            Looking for specific engineering requirements?
          </h3>
          <p className="text-xs text-text-secondary">
            Feel free to inspect my project case studies or reach out directly to discuss architecture.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/projects">
            <Button variant="primary" size="sm">
              View Case Studies
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="outline" size="sm">
              Contact Me
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
