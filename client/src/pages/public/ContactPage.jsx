import React, { useEffect, useState } from 'react';
import {
  Mail,
  Linkedin,
  Github,
  Phone,
  Send,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Terminal,
  MapPin
} from 'lucide-react';
import { api } from '../../services/api';
import { Card } from '../../components/common/Card';
import { Input, Textarea } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export function ContactPage() {
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website_hp: '', // Honeypot
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '', delivery: null });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await api.getProfile();
        if (res.profile) setProfile(res.profile);
      } catch (err) {
        console.error('Failed to load profile for contact:', err);
      }
    }
    loadProfile();
  }, []);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = 'Please provide your name (at least 2 characters).';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = 'Please provide a descriptive message (at least 10 characters).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setStatus({ state: 'submitting', message: '', delivery: null });
      const res = await api.submitContact(formData);

      if (res.success) {
        setStatus({
          state: 'success',
          message: res.message || 'Thank you! Your message has been received and saved.',
          delivery: res.delivery,
        });
        setFormData({ name: '', email: '', message: '', website_hp: '' });
        setErrors({});
      } else {
        setStatus({
          state: 'error',
          message: res.error || 'Failed to deliver message. Please try the direct email below.',
          delivery: null,
        });
      }
    } catch (err) {
      setStatus({
        state: 'error',
        message: err.message || 'Network error occurred. Please contact me directly using the email address below.',
        delivery: null,
      });
    }
  };

  const email = profile?.email || '[YOUR_EMAIL]@domain.com';
  const hasRealEmail = email && !email.includes('[YOUR');
  const githubUrl = profile?.githubUrl;
  const linkedinUrl = profile?.linkedinUrl;
  const phone = profile?.phone;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-card border border-surface-border text-xs font-mono text-accent">
          <Terminal className="w-3.5 h-3.5" />
          <span>DIRECT TRANSMISSION</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight">
          Get in Touch
        </h1>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
          I’m available for full-time engineering roles, distributed architecture consulting, and high-impact software projects. Reach out via the secure form or directly via email.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <Card elevated className="p-6 space-y-6 border-surface-border">
            <h2 className="text-base font-semibold text-text-primary">
              Contact Coordinates
            </h2>

            <div className="space-y-4 text-xs">
              {/* Email */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase text-text-muted">Primary Email</span>
                {hasRealEmail ? (
                  <a
                    href={`mailto:${email}`}
                    className="flex items-center gap-2 text-accent hover:underline font-mono"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{email}</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-2 text-text-muted font-mono">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{email}</span>
                  </div>
                )}
              </div>

              {/* LinkedIn */}
              {linkedinUrl && !linkedinUrl.includes('[YOUR') && (
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase text-text-muted">Professional Network</span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-text-secondary hover:text-accent font-mono transition-colors"
                  >
                    <Linkedin className="w-4 h-4 shrink-0" />
                    <span>LinkedIn Profile</span>
                  </a>
                </div>
              )}

              {/* GitHub */}
              {githubUrl && !githubUrl.includes('[YOUR') && (
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase text-text-muted">Source Code</span>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-text-secondary hover:text-accent font-mono transition-colors"
                  >
                    <Github className="w-4 h-4 shrink-0" />
                    <span>GitHub Profile</span>
                  </a>
                </div>
              )}

              {/* Optional Phone (Only if published) */}
              {phone && phone.trim() !== '' && (
                <div className="space-y-1">
                  <span className="text-[11px] font-mono uppercase text-text-muted">Telephone</span>
                  <div className="flex items-center gap-2 text-text-secondary font-mono">
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{phone}</span>
                  </div>
                </div>
              )}

              {/* Location */}
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase text-text-muted">Location</span>
                <div className="flex items-center gap-2 text-text-secondary font-mono">
                  <MapPin className="w-4 h-4 shrink-0 text-accent" />
                  <span>{profile?.location || 'Mumbai, India'}</span>
                </div>
              </div>
            </div>

            {/* Direct Email Fallback Callout */}
            <div className="p-4 rounded-xl bg-surface-card border border-surface-border space-y-2">
              <span className="text-[11px] font-mono text-accent uppercase font-semibold">
                Direct Communication
              </span>
              <p className="text-xs text-text-muted leading-relaxed">
                Prefer your native mail client? Click below to dispatch directly:
              </p>
              <a
                href={hasRealEmail ? `mailto:${email}?subject=Engineering Inquiry` : `mailto:${email}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline pt-1"
              >
                <span>Launch Mail Client</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </Card>
        </div>

        {/* Right Column: Interactive Contact Form */}
        <div className="lg:col-span-7">
          <Card elevated className="p-6 sm:p-8 space-y-6 border-surface-border">
            <div>
              <h2 className="text-lg font-bold text-text-primary">
                Send an Encrypted Message
              </h2>
              <p className="text-xs text-text-muted mt-1">
                All inquiries are securely logged and delivered directly to my inbox.
              </p>
            </div>

            {/* Success Banner */}
            {status.state === 'success' && (
              <div className="p-4 rounded-xl bg-[#0F2417] border border-[#1D4D2D] text-status-success flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold">{status.message}</p>
                  <p className="text-text-muted">
                    Your inquiry has been safely preserved in the database.
                  </p>
                </div>
              </div>
            )}

            {/* Error Banner */}
            {status.state === 'error' && (
              <div className="p-4 rounded-xl bg-[#291114] border border-[#591B22] text-status-error flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold">{status.message}</p>
                  <p className="text-text-muted">
                    If this persists, please use the direct email link on the left.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field (hidden from humans) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_hp">Do not fill this</label>
                <input
                  id="website_hp"
                  type="text"
                  name="website_hp"
                  tabIndex="-1"
                  autoComplete="off"
                  value={formData.website_hp}
                  onChange={(e) => setFormData({ ...formData, website_hp: e.target.value })}
                />
              </div>

              <Input
                label="Your Name"
                placeholder="e.g. Maya Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                error={errors.name}
                required
              />

              <Input
                label="Your Email"
                type="email"
                placeholder="e.g. maya@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={errors.email}
                required
              />

              <Textarea
                label="Message / Opportunity Overview"
                rows={5}
                placeholder="Describe your project, team requirements, or technical opportunity..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                error={errors.message}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                icon={Send}
                isLoading={status.state === 'submitting'}
                className="w-full sm:w-auto"
              >
                Send Message
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
