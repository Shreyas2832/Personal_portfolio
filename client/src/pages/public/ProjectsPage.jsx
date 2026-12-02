import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  Github,
  ExternalLink,
  Code2,
  Calendar,
  Layers
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';

export function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await api.getProjects();
        if (res.projects) {
          setProjects(res.projects);
          // Extract unique categories
          const cats = Array.from(new Set(res.projects.map(p => p.category).filter(Boolean)));
          setCategories(['All', ...cats]);
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      const matchesCategory = activeCategory === 'All' || project.category.toLowerCase() === activeCategory.toLowerCase();
      const query = searchQuery.toLowerCase().trim();
      const matchesQuery = !query || (
        project.title.toLowerCase().includes(query) ||
        project.shortDescription.toLowerCase().includes(query) ||
        project.techStack.some(t => t.toLowerCase().includes(query)) ||
        (project.role && project.role.toLowerCase().includes(query))
      );
      return matchesCategory && matchesQuery;
    });
  }, [projects, activeCategory, searchQuery]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-10">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
          <Layers className="w-3.5 h-3.5" />
          <span>PRODUCTION SYSTEMS &amp; SOFTWARE ARCHITECTURE</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
          Engineering Projects
        </h1>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
          A catalog of distributed backends, developer tools, and high-performance reactive applications engineered for scale, reliability, and precision.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-4 border-t border-surface-border">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by keyword, technology, or role..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-card border border-surface-border text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
          />
        </div>

        {/* Categories Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-smooth whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-primary text-white shadow-glow'
                  : 'bg-surface-card text-text-secondary hover:text-text-primary hover:bg-surface-elevated border border-surface-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-6 h-80 animate-pulse bg-surface-card/60" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card className="p-16 text-center space-y-3">
          <Code2 className="w-8 h-8 text-text-muted mx-auto" />
          <h3 className="text-base font-semibold text-text-primary">No published projects yet</h3>
          <p className="text-xs text-text-muted max-w-md mx-auto">
            Projects and technical case studies can be added and published inside the Enter Information admin area.
          </p>
        </Card>
      ) : filteredProjects.length === 0 ? (
        <Card className="p-16 text-center space-y-3">
          <Code2 className="w-8 h-8 text-text-muted mx-auto" />
          <h3 className="text-base font-semibold text-text-primary">No matching projects found</h3>
          <p className="text-xs text-text-muted max-w-md mx-auto">
            Try adjusting your search terms or selecting a different category filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              hoverable
              className="flex flex-col overflow-hidden group border-surface-border"
            >
              {/* Screenshot Banner */}
              {project.screenshotUrl ? (
                <div className="relative h-48 w-full overflow-hidden bg-surface-elevated border-b border-surface-border">
                  <img
                    src={project.screenshotUrl}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-primary text-white shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" /> FEATURED
                      </span>
                    )}
                    <Badge variant="accent" size="sm">
                      {project.category}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="relative h-32 w-full flex items-center justify-center bg-surface-elevated border-b border-surface-border">
                  <Code2 className="w-10 h-10 text-surface-border-subtle" />
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-primary text-white shadow-sm">
                        <Sparkles className="w-2.5 h-2.5" /> FEATURED
                      </span>
                    )}
                    <Badge variant="accent" size="sm">
                      {project.category}
                    </Badge>
                  </div>
                </div>
              )}

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-text-muted font-mono">
                    <span className="text-accent">{project.role || 'Software Engineer'}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {project.completionDate || 'Ongoing'}
                    </span>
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
                  {project.techStack?.map((tech) => (
                    <Badge key={tech} variant="default" size="sm">
                      {tech}
                    </Badge>
                  ))}
                </div>

                {/* Footer Actions */}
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
                        title="GitHub Repository"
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
      )}
    </div>
  );
}
