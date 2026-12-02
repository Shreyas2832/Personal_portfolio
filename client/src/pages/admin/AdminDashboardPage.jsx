import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  FolderGit2,
  Layers,
  Eye,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  Mail,
  GraduationCap,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Activity,
  Trash2,
  Inbox
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function AdminDashboardPage({ onPublishChange }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const { success, error, warning } = useToast();

  const loadOverview = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminOverview();
      if (res.success) {
        setOverview(res);
      }
    } catch (err) {
      error(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      const res = await api.publishDraft();
      success(res.message || 'Published to live website!');
      await loadOverview();
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to publish changes.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDiscard = async () => {
    if (!window.confirm('Are you sure you want to discard all unpublished draft edits and revert to the published state?')) {
      return;
    }
    try {
      setIsDiscarding(true);
      const res = await api.discardDraft();
      warning(res.message || 'Draft changes reverted.');
      await loadOverview();
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to discard changes.');
    } finally {
      setIsDiscarding(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.markMessageRead(id);
      loadOverview();
    } catch (err) {
      error('Failed to mark message as read.');
    }
  };

  const stats = overview?.stats || {};
  const recentMessages = overview?.recentMessages || [];
  const hasChanges = stats.hasUnpublishedChanges;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner: Unpublished Draft Changes Notification */}
      {hasChanges ? (
        <div className="p-4 sm:p-5 rounded-card bg-surface-elevated border-2 border-accent/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-glow">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent-soft flex items-center justify-center shrink-0 text-accent">
              <UploadCloud className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">
                Unpublished Draft Modifications Detected
              </h3>
              <p className="text-xs text-text-secondary">
                You have active edits staged in draft. The public website remains untouched until you publish.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Link to="/admin/preview" className="flex-1 sm:flex-none">
              <Button variant="outline" size="sm" icon={Eye} className="w-full">
                Preview Draft
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              icon={UploadCloud}
              isLoading={isPublishing}
              onClick={handlePublish}
              className="bg-accent text-background font-bold hover:bg-accent/90 flex-1 sm:flex-none"
            >
              Publish Live Now
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDiscarding}
              onClick={handleDiscard}
              title="Revert draft back to published"
            >
              Discard
            </Button>
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-card bg-surface-card border border-surface-border flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2 text-status-success">
            <CheckCircle2 className="w-4 h-4" />
            <span>Public Website is in sync with latest changes.</span>
          </div>
          <Link to="/admin/preview" className="text-text-muted hover:text-accent flex items-center gap-1">
            <span>View Preview Mode</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      )}

      {/* Header Profile Health & Score */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
            <Activity className="w-3.5 h-3.5" />
            <span>SYSTEM OVERVIEW &amp; HEALTH</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Portfolio Administration Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary">
            Manage your personal engineering portfolio, project case studies, skills architecture, and incoming client inquiries.
          </p>
        </div>

        {/* Profile Completion Dial Card */}
        <div className="md:col-span-4">
          <Card elevated className="p-5 border-surface-border space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-text-muted">PROFILE COMPLETION</span>
              <span className="text-accent font-bold">{stats.completionPercent || 0}%</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-surface-card h-2.5 rounded-full overflow-hidden border border-surface-border">
              <div
                className="bg-accent h-full rounded-full transition-all duration-700 shadow-glow"
                style={{ width: `${stats.completionPercent || 0}%` }}
              />
            </div>
            <p className="text-[11px] text-text-muted">
              {stats.completionPercent >= 90
                ? 'High completeness: Ready for recruiter review.'
                : 'Consider uploading a photo, resume, or linking more case studies.'}
            </p>
          </Card>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card elevated className="p-5 space-y-2 border-surface-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase">Projects</span>
            <FolderGit2 className="w-4 h-4 text-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">
              {stats.publishedProjectsCount || 0}
            </span>
            <span className="text-xs text-text-muted">
              ({stats.draftProjectsCount || 0} total)
            </span>
          </div>
          <p className="text-[11px] text-text-secondary">
            {stats.publishedProjectsCount || 0} visible to public visitors
          </p>
        </Card>

        <Card elevated className="p-5 space-y-2 border-surface-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase">Skills</span>
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">
              {stats.skillsCount || 0}
            </span>
            <span className="text-xs text-text-muted">across 7 categories</span>
          </div>
          <p className="text-[11px] text-text-secondary">
            Connected to project case studies
          </p>
        </Card>

        <Card elevated className="p-5 space-y-2 border-surface-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase">Experience</span>
            <Layers className="w-4 h-4 text-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">
              {stats.experienceCount || 0}
            </span>
            <span className="text-xs text-text-muted">positions</span>
          </div>
          <p className="text-[11px] text-text-secondary">
            Full-time, contract &amp; open source
          </p>
        </Card>

        <Card elevated className="p-5 space-y-2 border-surface-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-text-muted uppercase">Inquiries</span>
            <Inbox className="w-4 h-4 text-accent" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-text-primary">
              {stats.unreadMessages || 0}
            </span>
            <span className="text-xs text-text-muted">unread</span>
          </div>
          <p className="text-[11px] text-text-secondary">
            {stats.totalMessages || 0} lifetime received
          </p>
        </Card>
      </div>

      {/* Quick Access Control Panels */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-text-primary">
          Quick Management Stations
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to="/admin/profile" className="block group">
            <Card hoverable elevated className="p-6 h-full space-y-3 border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                <User className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-text-primary group-hover:text-accent transition-colors">
                  Enter Information / Profile
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Update bio, professional title, location, photo, resume file, contact URLs, and currently building status.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-accent flex items-center gap-1">
                <span>Launch Profile Editor</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card>
          </Link>

          <Link to="/admin/projects" className="block group">
            <Card hoverable elevated className="p-6 h-full space-y-3 border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                <FolderGit2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-text-primary group-hover:text-accent transition-colors">
                  Projects &amp; Case Studies
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Create, reorder, and refine technical case studies, upload screenshots, add architectural decisions and trade-offs.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-accent flex items-center gap-1">
                <span>Manage Projects</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card>
          </Link>

          <Link to="/admin/content" className="block group">
            <Card hoverable elevated className="p-6 h-full space-y-3 border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-accent group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-text-primary group-hover:text-accent transition-colors">
                  Content Manager &amp; Inbox
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Manage skills across 7 categories, career experience, education, certifications, and read incoming messages.
                </p>
              </div>
              <div className="pt-2 text-xs font-semibold text-accent flex items-center gap-1">
                <span>Open Content Studio</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card>
          </Link>
        </div>
      </div>

      {/* Recent Contact Inquiries */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <Mail className="w-5 h-5 text-accent" />
            <span>Recent Contact Inquiries</span>
          </h2>
          <Link to="/admin/content" className="text-xs font-mono text-accent hover:underline">
            View All ({stats.totalMessages || 0})
          </Link>
        </div>

        {recentMessages.length === 0 ? (
          <Card className="p-8 text-center text-text-muted">
            <p className="text-xs">No contact inquiries received yet. Submit a test message on the public Contact page.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentMessages.map((msg) => (
              <Card
                key={msg.id}
                elevated
                className={`p-4 border-surface-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                  !msg.read ? 'border-accent/40 bg-surface-card/90' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-text-primary">{msg.name}</span>
                    <span className="text-xs font-mono text-accent">({msg.email})</span>
                    {!msg.read && (
                      <Badge variant="accent" size="sm">NEW</Badge>
                    )}
                  </div>
                  <p className="text-xs text-text-secondary line-clamp-1 max-w-2xl">
                    "{msg.message}"
                  </p>
                  <span className="text-[10px] font-mono text-text-muted block">
                    Received: {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!msg.read && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkRead(msg.id)}
                    >
                      Mark Read
                    </Button>
                  )}
                  <a
                    href={`mailto:${msg.email}?subject=Re: Your portfolio inquiry`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary-hover transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Reply</span>
                  </a>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
