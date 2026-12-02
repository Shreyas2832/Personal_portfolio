import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Save,
  Eye,
  UploadCloud,
  ArrowLeft,
  Upload,
  FileText,
  User,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Input, Textarea } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export function ProfileEditorPage({ onPublishChange }) {
  const { success, error, warning } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    title: '',
    location: '',
    shortIntro: '',
    bio: '',
    aboutDetails: {
      background: '',
      whatIEnjoyBuilding: '',
      currentFocus: '',
      openToOpportunities: [],
    },
    profilePhotoUrl: '',
    email: '',
    githubUrl: '',
    linkedinUrl: '',
    phone: '',
    resumeUrl: '',
    nowBuilding: '',
  });

  const [newOpportunity, setNewOpportunity] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    async function loadDraftProfile() {
      try {
        setLoading(true);
        const res = await api.getDraft();
        if (res.draft?.profile) {
          const prof = res.draft.profile;
          setFormData({
            ...prof,
            aboutDetails: {
              background: prof.aboutDetails?.background || '',
              whatIEnjoyBuilding: prof.aboutDetails?.whatIEnjoyBuilding || '',
              currentFocus: prof.aboutDetails?.currentFocus || '',
              openToOpportunities: prof.aboutDetails?.openToOpportunities || [],
            },
          });
        }
      } catch (err) {
        error(err.message || 'Failed to load draft profile.');
      } finally {
        setLoading(false);
      }
    }
    loadDraftProfile();
  }, [error]);

  const validate = () => {
    const errs = {};
    if (!formData.name?.trim()) errs.name = 'Full name is required.';
    if (!formData.title?.trim()) errs.title = 'Professional title is required.';
    if (!formData.location?.trim()) errs.location = 'Location is required.';
    if (!formData.shortIntro?.trim()) errs.shortIntro = 'Short introduction is required.';
    if (!formData.bio?.trim()) errs.bio = 'Bio description is required.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email?.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Valid email address is required.';
    }

    if (formData.githubUrl && formData.githubUrl.trim() && !formData.githubUrl.startsWith('http')) {
      errs.githubUrl = 'GitHub URL must start with http:// or https://';
    }
    if (formData.linkedinUrl && formData.linkedinUrl.trim() && !formData.linkedinUrl.startsWith('http')) {
      errs.linkedinUrl = 'LinkedIn URL must start with http:// or https://';
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (andPublish = false) => {
    if (!validate()) {
      error('Please fix validation errors before saving.');
      return;
    }

    try {
      setSaving(true);
      await api.updateProfile(formData);

      if (andPublish) {
        await api.publishDraft();
        success('Profile updated and published live to visitors!');
      } else {
        success('Draft profile saved successfully! Preview or publish when ready.');
      }
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  // Image Upload Handler
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      error('Image must be smaller than 5MB.');
      return;
    }

    try {
      setUploadingPhoto(true);
      const res = await api.uploadImage(file);
      if (res.url) {
        setFormData((prev) => ({ ...prev, profilePhotoUrl: res.url }));
        success('Profile photo uploaded successfully!');
      }
    } catch (err) {
      error(err.message || 'Failed to upload photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Resume Upload Handler
  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      error('Resume must be a valid PDF file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      error('Resume must be smaller than 10MB.');
      return;
    }

    try {
      setUploadingResume(true);
      const res = await api.uploadResume(file);
      if (res.url) {
        setFormData((prev) => ({ ...prev, resumeUrl: res.url }));
        success('Resume PDF uploaded and linked!');
      }
    } catch (err) {
      error(err.message || 'Failed to upload resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  const addOpportunity = () => {
    if (!newOpportunity.trim()) return;
    setFormData((prev) => ({
      ...prev,
      aboutDetails: {
        ...prev.aboutDetails,
        openToOpportunities: [...(prev.aboutDetails.openToOpportunities || []), newOpportunity.trim()],
      },
    }));
    setNewOpportunity('');
  };

  const removeOpportunity = (index) => {
    setFormData((prev) => ({
      ...prev,
      aboutDetails: {
        ...prev.aboutDetails,
        openToOpportunities: prev.aboutDetails.openToOpportunities.filter((_, i) => i !== index),
      },
    }));
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-mono text-text-muted">Loading Profile Configuration...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Action Header */}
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
            Enter Information / Profile Editor
          </h1>
          <p className="text-xs text-text-secondary">
            Configure your public profile, about section, technical links, and downloadable resume.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link to="/admin/preview">
            <Button variant="outline" size="sm" icon={Eye}>
              Preview
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="sm"
            icon={Save}
            isLoading={saving}
            onClick={() => handleSave(false)}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={UploadCloud}
            isLoading={saving}
            onClick={() => handleSave(true)}
            className="bg-accent text-background font-semibold hover:bg-accent/90"
          >
            Save &amp; Publish Live
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Section 1: Core Identity */}
        <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <User className="w-4 h-4" />
            <span>CORE PROFESSIONAL IDENTITY</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Display Name"
              placeholder="e.g. Shreyas Dorugade"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={formErrors.name}
              required
            />

            <Input
              label="Professional Title"
              placeholder="e.g. Software Engineer"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              error={formErrors.title}
              required
            />

            <Input
              label="Location"
              placeholder="e.g. Mumbai, India"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              error={formErrors.location}
              required
            />

            <Input
              label="Primary Public Email"
              type="email"
              placeholder="e.g. shreyas@domain.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={formErrors.email}
              required
            />
          </div>

          <Input
            label="Hero One-Line Introduction"
            placeholder="e.g. Engineering high-throughput distributed backends, resilient microservices, and modern reactive web applications."
            value={formData.shortIntro}
            onChange={(e) => setFormData({ ...formData, shortIntro: e.target.value })}
            error={formErrors.shortIntro}
            helperText="Appears prominently under your name on the home page."
            required
          />

          <Textarea
            label="Professional Bio"
            rows={4}
            placeholder="2-4 sentence summary of your background, architectural focus, and engineering values."
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            error={formErrors.bio}
            required
          />

          <Input
            label="Currently Building (Now Section)"
            placeholder="e.g. Architecting a high-throughput telemetry aggregator and benchmarking concurrent Go vs. Node.js event loops."
            value={formData.nowBuilding || ''}
            onChange={(e) => setFormData({ ...formData, nowBuilding: e.target.value })}
            helperText="Optional active update shown on the home page."
          />
        </Card>

        {/* Section 2: Media, Photo & Resume */}
        <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <ImageIcon className="w-4 h-4" />
            <span>MEDIA ASSETS &amp; RESUME</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Profile Photo Uploader */}
            <div className="space-y-3 p-4 rounded-xl bg-surface-card border border-surface-border">
              <label className="block text-xs font-semibold text-text-primary">
                Profile Photo
              </label>

              {formData.profilePhotoUrl ? (
                <div className="flex items-center gap-4">
                  <img
                    src={formData.profilePhotoUrl}
                    alt="Profile Preview"
                    className="w-16 h-16 rounded-xl object-cover border border-surface-border"
                  />
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-status-success block">Active Image</span>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, profilePhotoUrl: '' })}
                      className="text-xs text-status-error hover:underline"
                    >
                      Remove Photo
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-text-muted">No profile image selected. (Optional - system card will display instead).</p>
              )}

              <div className="pt-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-surface-elevated hover:bg-surface-border text-text-primary cursor-pointer border border-surface-border transition-colors">
                  <Upload className="w-3.5 h-3.5 text-accent" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Upload Image (PNG, JPG, WebP)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Resume PDF Uploader */}
            <div className="space-y-3 p-4 rounded-xl bg-surface-card border border-surface-border">
              <label className="block text-xs font-semibold text-text-primary">
                Resume Document (PDF)
              </label>

              {formData.resumeUrl ? (
                <div className="flex items-center gap-3">
                  <FileText className="w-8 h-8 text-accent shrink-0" />
                  <div className="space-y-0.5 overflow-hidden">
                    <span className="text-xs font-mono text-text-primary truncate block">
                      {formData.resumeUrl}
                    </span>
                    <a
                      href={formData.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-accent hover:underline flex items-center gap-1"
                    >
                      <span>Download / Inspect Document</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-text-muted">No resume uploaded yet.</p>
              )}

              <div className="pt-2 flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-surface-elevated hover:bg-surface-border text-text-primary cursor-pointer border border-surface-border transition-colors">
                  <Upload className="w-3.5 h-3.5 text-accent" />
                  <span>{uploadingResume ? 'Uploading...' : 'Upload Resume PDF'}</span>
                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleResumeUpload}
                    disabled={uploadingResume}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </Card>

        {/* Section 3: Social & Online Channels */}
        <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <ExternalLink className="w-4 h-4" />
            <span>PUBLIC PROFILES &amp; CHANNELS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="GitHub Profile URL"
              placeholder="https://github.com/username"
              value={formData.githubUrl}
              onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              error={formErrors.githubUrl}
            />

            <Input
              label="LinkedIn Profile URL"
              placeholder="https://linkedin.com/in/username"
              value={formData.linkedinUrl}
              onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
              error={formErrors.linkedinUrl}
            />

            <Input
              label="Phone Number (Optional)"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              helperText="Only fill this if you explicitly want your telephone number published."
            />
          </div>
        </Card>

        {/* Section 4: Deep About Details */}
        <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border">
          <div className="flex items-center gap-2 text-xs font-mono text-accent">
            <User className="w-4 h-4" />
            <span>DEEP ABOUT PAGE SPECIFICATIONS</span>
          </div>

          <Textarea
            label="Engineering Background &amp; Philosophy"
            rows={3}
            placeholder="Detailed narrative on your history, systems experience, and methodology..."
            value={formData.aboutDetails.background}
            onChange={(e) =>
              setFormData({
                ...formData,
                aboutDetails: { ...formData.aboutDetails, background: e.target.value },
              })
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="What I Enjoy Building"
              rows={3}
              placeholder="e.g. High-throughput streaming pipelines, concurrent cache layers..."
              value={formData.aboutDetails.whatIEnjoyBuilding}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  aboutDetails: { ...formData.aboutDetails, whatIEnjoyBuilding: e.target.value },
                })
              }
            />

            <Textarea
              label="Current Technical Focus"
              rows={3}
              placeholder="e.g. Distributed consensus algorithms, WebAssembly runtimes..."
              value={formData.aboutDetails.currentFocus}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  aboutDetails: { ...formData.aboutDetails, currentFocus: e.target.value },
                })
              }
            />
          </div>

          {/* Opportunities Open To List */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-medium text-text-secondary">
              Opportunities Open To (List items displayed on About page)
            </label>
            <div className="space-y-2">
              {formData.aboutDetails.openToOpportunities?.map((opp, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-surface-card border border-surface-border text-xs"
                >
                  <span className="text-text-primary">{opp}</span>
                  <button
                    type="button"
                    onClick={() => removeOpportunity(idx)}
                    className="text-text-muted hover:text-status-error"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <Input
                placeholder="e.g. Backend Infrastructure & Microservices"
                value={newOpportunity}
                onChange={(e) => setNewOpportunity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addOpportunity())}
              />
              <Button type="button" variant="outline" size="sm" icon={Plus} onClick={addOpportunity}>
                Add
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Floating Bottom Bar */}
      <div className="sticky bottom-4 p-4 rounded-xl bg-surface-elevated/95 backdrop-blur-md border border-surface-border flex items-center justify-between shadow-2xl z-20">
        <span className="text-xs font-mono text-text-muted">
          All changes are saved to staging draft until published.
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Save}
            isLoading={saving}
            onClick={() => handleSave(false)}
          >
            Save Draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={UploadCloud}
            isLoading={saving}
            onClick={() => handleSave(true)}
            className="bg-accent text-background font-semibold hover:bg-accent/90"
          >
            Save &amp; Publish Live
          </Button>
        </div>
      </div>
    </div>
  );
}
