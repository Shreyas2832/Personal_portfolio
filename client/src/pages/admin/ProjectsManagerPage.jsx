import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  Plus,
  ArrowUpDown,
  Edit3,
  Trash2,
  Sparkles,
  ExternalLink,
  Github,
  Upload,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Eye,
  Save,
  UploadCloud,
  ArrowLeft,
  X,
  PlusCircle
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';

const emptyProject = () => ({
  id: `proj-${Date.now()}`,
  slug: '',
  title: '',
  shortDescription: '',
  category: 'Distributed Systems',
  completionDate: 'Ongoing',
  featured: false,
  status: 'published',
  order: 99,
  screenshotUrl: '',
  liveDemoUrl: '',
  githubUrl: '',
  role: 'Software Engineer',
  techStack: ['Node.js', 'React'],
  caseStudy: {
    overview: '',
    problemSolves: '',
    targetUsers: '',
    myResponsibilities: [],
    solutionFeatures: [],
    technicalDecisions: [],
    challengesAndSolutions: [],
    verifiedMetrics: [],
    whatILearned: '',
    futureImprovements: [],
  },
});

export function ProjectsManagerPage({ onPublishChange }) {
  const { success, error, warning } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal editor states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Field helpers for repeatable items in case study
  const [techInput, setTechInput] = useState('');
  const [responsibilityInput, setResponsibilityInput] = useState('');
  const [featureInput, setFeatureInput] = useState('');
  const [metricInput, setMetricInput] = useState('');
  const [futureInput, setFutureInput] = useState('');

  // Decision & Challenge inputs
  const [decisionInput, setDecisionInput] = useState({ decision: '', rationale: '' });
  const [challengeInput, setChallengeInput] = useState({ challenge: '', solution: '' });

  // Delete confirmation
  const [deletingId, setDeletingId] = useState(null);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const res = await api.getDraft();
      if (res.draft?.projects) {
        const sorted = [...res.draft.projects].sort((a, b) => (a.order || 0) - (b.order || 0));
        setProjects(sorted);
      }
    } catch (err) {
      error(err.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleOpenAdd = () => {
    setEditingProject(emptyProject());
    setIsModalOpen(true);
  };

  const handleOpenEdit = (proj) => {
    // Deep clone to avoid direct mutation
    setEditingProject(JSON.parse(JSON.stringify(proj)));
    setIsModalOpen(true);
  };

  const handleSaveProject = async () => {
    if (!editingProject.title.trim()) {
      error('Project title is required.');
      return;
    }

    // Auto-generate slug if blank
    if (!editingProject.slug.trim()) {
      editingProject.slug = editingProject.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }

    if (!editingProject.shortDescription.trim()) {
      error('Short description is required.');
      return;
    }

    if (!editingProject.techStack || editingProject.techStack.length === 0) {
      error('Please provide at least one technology chip.');
      return;
    }

    try {
      setIsSaving(true);
      const isExisting = projects.some((p) => p.id === editingProject.id);

      if (isExisting) {
        await api.updateProject(editingProject.id, editingProject);
        success('Project updated in draft.');
      } else {
        await api.createProject(editingProject);
        success('New project created in draft.');
      }

      setIsModalOpen(false);
      setEditingProject(null);
      await loadProjects();
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to save project.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await api.deleteProject(id);
      success('Project removed from draft.');
      setDeletingId(null);
      await loadProjects();
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to delete project.');
    }
  };

  // Reordering projects
  const handleMove = async (index, direction) => {
    const newProjects = [...projects];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newProjects.length) return;

    const temp = newProjects[index];
    newProjects[index] = newProjects[targetIndex];
    newProjects[targetIndex] = temp;

    setProjects(newProjects);

    try {
      const orderedIds = newProjects.map((p) => p.id);
      await api.reorderProjects(orderedIds);
      success('Project order updated.');
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error('Failed to update project order.');
      loadProjects();
    }
  };

  // Screenshot upload
  const handleScreenshotUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      error('Image must be smaller than 5MB.');
      return;
    }

    try {
      setUploadingImage(true);
      const res = await api.uploadImage(file);
      if (res.url) {
        setEditingProject((prev) => ({ ...prev, screenshotUrl: res.url }));
        success('Screenshot uploaded successfully!');
      }
    } catch (err) {
      error(err.message || 'Failed to upload screenshot.');
    } finally {
      setUploadingImage(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-mono text-text-muted">Loading Projects Catalog...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div className="space-y-1">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-text-muted hover:text-accent transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Projects &amp; Case Studies Manager
          </h1>
          <p className="text-xs text-text-secondary">
            Manage projects, upload screenshots, construct deep engineering case studies, and organize featured displays.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/admin/preview">
            <Button variant="outline" size="sm" icon={Eye}>
              Preview Public View
            </Button>
          </Link>
          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Add New Project
          </Button>
        </div>
      </div>

      {/* Projects Table / Cards */}
      <div className="space-y-4">
        {projects.length === 0 ? (
          <Card className="p-12 text-center text-text-muted space-y-3">
            <FolderGit2 className="w-8 h-8 mx-auto text-text-muted" />
            <p className="text-sm">No projects currently staged in draft.</p>
            <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
              Create Your First Project
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {projects.map((project, idx) => (
              <Card
                key={project.id}
                elevated
                className="p-5 border-surface-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-surface-border-subtle transition-colors"
              >
                {/* Left: Thumbnail & Info */}
                <div className="flex items-start gap-4">
                  {/* Reorder Controls */}
                  <div className="flex flex-col gap-1 pt-1">
                    <button
                      onClick={() => handleMove(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded bg-surface-card hover:bg-surface-elevated text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMove(idx, 1)}
                      disabled={idx === projects.length - 1}
                      className="p-1 rounded bg-surface-card hover:bg-surface-elevated text-text-muted hover:text-text-primary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Thumbnail */}
                  {project.screenshotUrl ? (
                    <img
                      src={project.screenshotUrl}
                      alt={project.title}
                      className="w-20 h-14 rounded-lg object-cover border border-surface-border shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-14 rounded-lg bg-surface-card border border-surface-border flex items-center justify-center shrink-0 text-text-muted font-mono text-[10px]">
                      No Image
                    </div>
                  )}

                  {/* Project Details */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-text-muted">#{idx + 1}</span>
                      <h3 className="text-base font-bold text-text-primary">
                        {project.title}
                      </h3>
                      <Badge variant={project.status === 'published' ? 'success' : 'warning'} size="sm">
                        {project.status.toUpperCase()}
                      </Badge>
                      {project.featured && (
                        <Badge variant="accent" size="sm">
                          FEATURED
                        </Badge>
                      )}
                      <Badge variant="default" size="sm">
                        {project.category}
                      </Badge>
                    </div>

                    <p className="text-xs text-text-secondary line-clamp-1 max-w-2xl">
                      {project.shortDescription}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {project.techStack?.slice(0, 5).map((t) => (
                        <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-card text-text-muted border border-surface-border">
                          {t}
                        </span>
                      ))}
                      {project.techStack?.length > 5 && (
                        <span className="text-[10px] font-mono text-text-muted">
                          +{project.techStack.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Edit3}
                    onClick={() => handleOpenEdit(project)}
                  >
                    Edit Case Study
                  </Button>
                  <button
                    onClick={() => setDeletingId(project.id)}
                    className="p-2 rounded-lg text-text-muted hover:text-status-error hover:bg-surface-card transition-colors"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <Modal
          isOpen={Boolean(deletingId)}
          onClose={() => setDeletingId(null)}
          title="Confirm Project Deletion"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <p className="text-sm text-text-secondary leading-relaxed">
              Are you sure you want to remove this project and its case study from the draft catalog?
            </p>
            <div className="flex justify-end gap-3 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setDeletingId(null)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={() => handleDeleteProject(deletingId)}>
                Confirm Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Full Project & Case Study Editor Modal */}
      {isModalOpen && editingProject && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingProject.title ? `Edit: ${editingProject.title}` : 'Create New Project & Case Study'}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-8">
            {/* Top Basic Information */}
            <div className="space-y-4">
              <h4 className="text-xs font-mono uppercase text-accent font-semibold tracking-wider">
                1. Project Identity &amp; Classification
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Project Title"
                  placeholder="e.g. Aether: Distributed In-Memory Cache"
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                  required
                />

                <Input
                  label="URL Slug (e.g. /projects/slug-name)"
                  placeholder="e.g. aether-distributed-cache"
                  value={editingProject.slug}
                  onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                  helperText="Lowercase alphanumeric letters and hyphens only."
                />

                <Input
                  label="Category"
                  placeholder="e.g. Distributed Systems, Full-Stack, DevTools"
                  value={editingProject.category}
                  onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                />

                <Input
                  label="Completion Date or Timeline"
                  placeholder="e.g. 2025 or Ongoing"
                  value={editingProject.completionDate}
                  onChange={(e) => setEditingProject({ ...editingProject, completionDate: e.target.value })}
                />

                <Input
                  label="Your Role / Contribution"
                  placeholder="e.g. Lead Systems Architect & Developer"
                  value={editingProject.role}
                  onChange={(e) => setEditingProject({ ...editingProject, role: e.target.value })}
                />

                {/* Status & Featured Toggles */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-text-secondary">Publication State</label>
                    <select
                      value={editingProject.status}
                      onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-surface-card border border-surface-border text-xs text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft (Hidden from public)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-text-secondary">Featured</label>
                    <button
                      type="button"
                      onClick={() => setEditingProject({ ...editingProject, featured: !editingProject.featured })}
                      className={`w-full px-3 py-2 rounded-lg text-xs font-mono font-medium border transition-colors ${
                        editingProject.featured
                          ? 'bg-primary-subtle text-accent border-accent/40'
                          : 'bg-surface-card text-text-muted border-surface-border'
                      }`}
                    >
                      {editingProject.featured ? '★ Featured on Home' : 'Normal Listing'}
                    </button>
                  </div>
                </div>
              </div>

              <Textarea
                label="Short Description (Listing summary)"
                rows={2}
                placeholder="Brief 1-2 sentence synopsis for card views..."
                value={editingProject.shortDescription}
                onChange={(e) => setEditingProject({ ...editingProject, shortDescription: e.target.value })}
                required
              />
            </div>

            {/* Links and Screenshot */}
            <div className="space-y-4 pt-4 border-t border-surface-border">
              <h4 className="text-xs font-mono uppercase text-accent font-semibold tracking-wider">
                2. Visuals &amp; External Links
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Live Demo URL"
                  placeholder="https://..."
                  value={editingProject.liveDemoUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, liveDemoUrl: e.target.value })}
                />

                <Input
                  label="GitHub Repository URL"
                  placeholder="https://github.com/..."
                  value={editingProject.githubUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                />
              </div>

              {/* Screenshot Upload or URL */}
              <div className="space-y-2">
                <Input
                  label="Screenshot Image URL"
                  placeholder="https://... or upload below"
                  value={editingProject.screenshotUrl}
                  onChange={(e) => setEditingProject({ ...editingProject, screenshotUrl: e.target.value })}
                />
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-surface-card hover:bg-surface-elevated text-text-primary cursor-pointer border border-surface-border transition-colors">
                    <Upload className="w-3.5 h-3.5 text-accent" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Screenshot (Max 5MB)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                  {editingProject.screenshotUrl && (
                    <img
                      src={editingProject.screenshotUrl}
                      alt="Preview"
                      className="w-16 h-10 object-cover rounded border border-surface-border"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Tech Stack Chips */}
            <div className="space-y-3 pt-4 border-t border-surface-border">
              <h4 className="text-xs font-mono uppercase text-accent font-semibold tracking-wider">
                3. Technologies &amp; Architecture Chips
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {editingProject.techStack?.map((tech, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 text-xs font-mono bg-surface-card text-text-primary px-2.5 py-1 rounded-full border border-surface-border"
                  >
                    <span>{tech}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          ...editingProject,
                          techStack: editingProject.techStack.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-text-muted hover:text-status-error"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2 max-w-sm">
                <Input
                  placeholder="Add technology (e.g. Go, Redis, Docker)"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (techInput.trim()) {
                        setEditingProject({
                          ...editingProject,
                          techStack: [...(editingProject.techStack || []), techInput.trim()],
                        });
                        setTechInput('');
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (techInput.trim()) {
                      setEditingProject({
                        ...editingProject,
                        techStack: [...(editingProject.techStack || []), techInput.trim()],
                      });
                      setTechInput('');
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            {/* Deep Technical Case Study Section */}
            <div className="space-y-6 pt-4 border-t border-surface-border">
              <h4 className="text-xs font-mono uppercase text-accent font-semibold tracking-wider">
                4. Deep Technical Case Study Content
              </h4>

              <Textarea
                label="System Overview"
                rows={3}
                placeholder="Comprehensive technical summary of the system architecture..."
                value={editingProject.caseStudy?.overview || ''}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    caseStudy: { ...editingProject.caseStudy, overview: e.target.value },
                  })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Textarea
                  label="Problem It Solves"
                  rows={3}
                  placeholder="Describe the architectural bottleneck or operational deficiency solved..."
                  value={editingProject.caseStudy?.problemSolves || ''}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      caseStudy: { ...editingProject.caseStudy, problemSolves: e.target.value },
                    })
                  }
                />

                <Textarea
                  label="Target Users"
                  rows={3}
                  placeholder="Target audience or consuming downstream applications..."
                  value={editingProject.caseStudy?.targetUsers || ''}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      caseStudy: { ...editingProject.caseStudy, targetUsers: e.target.value },
                    })
                  }
                />
              </div>

              {/* Responsibilities list */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-text-secondary">
                  My Responsibilities (Key engineering tasks)
                </label>
                <div className="space-y-1.5">
                  {editingProject.caseStudy?.myResponsibilities?.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded bg-surface-card text-xs">
                      <span className="text-text-secondary">{item}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            caseStudy: {
                              ...editingProject.caseStudy,
                              myResponsibilities: editingProject.caseStudy.myResponsibilities.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="text-text-muted hover:text-status-error"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Designed concurrent gossip protocol and benchmarked latencies"
                    value={responsibilityInput}
                    onChange={(e) => setResponsibilityInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (responsibilityInput.trim()) {
                          setEditingProject({
                            ...editingProject,
                            caseStudy: {
                              ...editingProject.caseStudy,
                              myResponsibilities: [
                                ...(editingProject.caseStudy.myResponsibilities || []),
                                responsibilityInput.trim(),
                              ],
                            },
                          });
                          setResponsibilityInput('');
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (responsibilityInput.trim()) {
                        setEditingProject({
                          ...editingProject,
                          caseStudy: {
                            ...editingProject.caseStudy,
                            myResponsibilities: [
                              ...(editingProject.caseStudy.myResponsibilities || []),
                              responsibilityInput.trim(),
                            ],
                          },
                        });
                        setResponsibilityInput('');
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              {/* Technical Decisions */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-text-secondary">
                  Important Technical Decisions (Decision &amp; Trade-off Rationale)
                </label>
                <div className="space-y-2">
                  {editingProject.caseStudy?.technicalDecisions?.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-surface-card border border-surface-border text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-accent">
                        <span>Decision: {item.decision}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              caseStudy: {
                                ...editingProject.caseStudy,
                                technicalDecisions: editingProject.caseStudy.technicalDecisions.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="text-text-muted hover:text-status-error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-text-secondary">Rationale: {item.rationale}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Input
                    placeholder="Decision (e.g. Chose Murmur3 Hashing)"
                    value={decisionInput.decision}
                    onChange={(e) => setDecisionInput({ ...decisionInput, decision: e.target.value })}
                  />
                  <Input
                    placeholder="Rationale (e.g. Even distribution with zero crypto overhead)"
                    value={decisionInput.rationale}
                    onChange={(e) => setDecisionInput({ ...decisionInput, rationale: e.target.value })}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (decisionInput.decision.trim() && decisionInput.rationale.trim()) {
                      setEditingProject({
                        ...editingProject,
                        caseStudy: {
                          ...editingProject.caseStudy,
                          technicalDecisions: [
                            ...(editingProject.caseStudy.technicalDecisions || []),
                            { decision: decisionInput.decision.trim(), rationale: decisionInput.rationale.trim() },
                          ],
                        },
                      });
                      setDecisionInput({ decision: '', rationale: '' });
                    }
                  }}
                >
                  Add Decision
                </Button>
              </div>

              {/* Challenges and Solutions */}
              <div className="space-y-3">
                <label className="block text-xs font-medium text-text-secondary">
                  Challenges &amp; Engineering Solutions
                </label>
                <div className="space-y-2">
                  {editingProject.caseStudy?.challengesAndSolutions?.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-surface-card border border-surface-border text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold text-status-warning">
                        <span>Challenge: {item.challenge}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              caseStudy: {
                                ...editingProject.caseStudy,
                                challengesAndSolutions: editingProject.caseStudy.challengesAndSolutions.filter((_, i) => i !== idx),
                              },
                            })
                          }
                          className="text-text-muted hover:text-status-error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-text-secondary">Solution: {item.solution}</p>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Input
                    placeholder="Challenge (e.g. Cache stampede during node restarts)"
                    value={challengeInput.challenge}
                    onChange={(e) => setChallengeInput({ ...challengeInput, challenge: e.target.value })}
                  />
                  <Input
                    placeholder="Solution (e.g. Implemented single-flight request coalescing)"
                    value={challengeInput.solution}
                    onChange={(e) => setChallengeInput({ ...challengeInput, solution: e.target.value })}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (challengeInput.challenge.trim() && challengeInput.solution.trim()) {
                      setEditingProject({
                        ...editingProject,
                        caseStudy: {
                          ...editingProject.caseStudy,
                          challengesAndSolutions: [
                            ...(editingProject.caseStudy.challengesAndSolutions || []),
                            { challenge: challengeInput.challenge.trim(), solution: challengeInput.solution.trim() },
                          ],
                        },
                      });
                      setChallengeInput({ challenge: '', solution: '' });
                    }
                  }}
                >
                  Add Challenge &amp; Solution
                </Button>
              </div>

              {/* Verified Metrics (Only if verified) */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-text-secondary">
                  Verified Results / Metrics (Only provide verified numbers)
                </label>
                <div className="space-y-1.5">
                  {editingProject.caseStudy?.verifiedMetrics?.map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded bg-surface-card text-xs">
                      <span className="font-mono text-status-success">{m}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProject({
                            ...editingProject,
                            caseStudy: {
                              ...editingProject.caseStudy,
                              verifiedMetrics: editingProject.caseStudy.verifiedMetrics.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="text-text-muted hover:text-status-error"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Sustained 120,000 req/sec at sub-1.2ms p99 latency"
                    value={metricInput}
                    onChange={(e) => setMetricInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (metricInput.trim()) {
                          setEditingProject({
                            ...editingProject,
                            caseStudy: {
                              ...editingProject.caseStudy,
                              verifiedMetrics: [
                                ...(editingProject.caseStudy.verifiedMetrics || []),
                                metricInput.trim(),
                              ],
                            },
                          });
                          setMetricInput('');
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (metricInput.trim()) {
                        setEditingProject({
                          ...editingProject,
                          caseStudy: {
                            ...editingProject.caseStudy,
                            verifiedMetrics: [
                              ...(editingProject.caseStudy.verifiedMetrics || []),
                              metricInput.trim(),
                            ],
                          },
                        });
                        setMetricInput('');
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              {/* What I learned */}
              <Textarea
                label="What I Learned"
                rows={2}
                placeholder="Key architectural or operational takeaways..."
                value={editingProject.caseStudy?.whatILearned || ''}
                onChange={(e) =>
                  setEditingProject({
                    ...editingProject,
                    caseStudy: { ...editingProject.caseStudy, whatILearned: e.target.value },
                  })
                }
              />
            </div>

            {/* Bottom Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-6 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Save}
                isLoading={isSaving}
                onClick={handleSaveProject}
              >
                Save Project in Draft
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
