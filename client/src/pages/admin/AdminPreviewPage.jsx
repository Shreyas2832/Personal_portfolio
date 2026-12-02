import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  UploadCloud,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Laptop,
  Smartphone,
  Tablet
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';

// Public components for direct preview
import { HomePage } from '../public/HomePage';
import { ProjectsPage } from '../public/ProjectsPage';
import { AboutPage } from '../public/AboutPage';
import { SkillsPage } from '../public/SkillsPage';
import { ExperiencePage } from '../public/ExperiencePage';
import { ContactPage } from '../public/ContactPage';

export function AdminPreviewPage({ onPublishChange }) {
  const { success, error } = useToast();
  const [activeTab, setActiveTab] = useState('home');
  const [isPublishing, setIsPublishing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDraft() {
      try {
        setLoading(true);
        const res = await api.getDraft();
        if (res.draft) setDraft(res.draft);
      } catch (err) {
        error('Failed to load draft for preview.');
      } finally {
        setLoading(false);
      }
    }
    loadDraft();
  }, [error]);

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      const res = await api.publishDraft();
      success(res.message || 'Draft changes published live to public visitors!');
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to publish draft.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Sticky Preview Mode Top Bar */}
      <div className="sticky top-0 z-50 bg-[#162130] border-b-2 border-accent px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-text-secondary hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit Preview</span>
          </Link>
          <div className="h-4 w-[1px] bg-surface-border" />
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
            <span className="text-xs font-mono font-bold text-accent uppercase">
              Live Draft Staging Preview
            </span>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1 bg-surface-card p-1 rounded-lg border border-surface-border">
          {[
            { id: 'home', label: 'Home' },
            { id: 'projects', label: 'Projects' },
            { id: 'about', label: 'About' },
            { id: 'skills', label: 'Skills' },
            { id: 'experience', label: 'Experience' },
            { id: 'contact', label: 'Contact' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                activeTab === item.id
                  ? 'bg-accent text-background font-bold'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={UploadCloud}
            isLoading={isPublishing}
            onClick={handlePublish}
            className="bg-accent text-background font-semibold hover:bg-accent/90"
          >
            Publish Live
          </Button>
        </div>
      </div>

      {/* Preview Viewport */}
      <div className="flex-1 w-full overflow-y-auto">
        {activeTab === 'home' && <HomePage />}
        {activeTab === 'projects' && <ProjectsPage />}
        {activeTab === 'about' && <AboutPage />}
        {activeTab === 'skills' && <SkillsPage />}
        {activeTab === 'experience' && <ExperiencePage />}
        {activeTab === 'contact' && <ContactPage />}
      </div>
    </div>
  );
}
