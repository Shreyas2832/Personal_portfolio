import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Sparkles,
  Briefcase,
  GraduationCap,
  Award,
  Quote,
  Mail,
  Plus,
  Trash2,
  Edit3,
  Save,
  UploadCloud,
  ArrowLeft,
  X,
  CheckCircle2,
  Inbox,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';

export function ContentManagerPage({ onPublishChange }) {
  const { success, error, warning } = useToast();
  const [activeTab, setActiveTab] = useState('skills');
  const [draft, setDraft] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Modals for adding items
  const [modalType, setModalType] = useState(null); // 'skill' | 'experience' | 'education' | 'cert' | 'award' | 'testimonial'
  const [editingItem, setEditingItem] = useState(null);

  // Field helpers
  const [bulletInput, setBulletInput] = useState('');
  const [techInput, setTechInput] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [draftRes, msgRes] = await Promise.all([
        api.getDraft(),
        api.getMessages().catch(() => ({ messages: [] })),
      ]);
      if (draftRes.draft) setDraft(draftRes.draft);
      if (msgRes.messages) setMessages(msgRes.messages);
    } catch (err) {
      error(err.message || 'Failed to load content.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveSection = async (sectionName, items) => {
    try {
      setIsSaving(true);
      await api.updateSection(sectionName, items);
      success(`Updated ${sectionName} in draft!`);
      await loadData();
      if (onPublishChange) onPublishChange();
    } catch (err) {
      error(err.message || `Failed to update ${sectionName}.`);
    } finally {
      setIsSaving(false);
    }
  };

  // Skill Handlers
  const handleSaveSkill = () => {
    if (!editingItem.name.trim()) return;
    const skills = [...(draft.skills || [])];
    const index = skills.findIndex((s) => s.id === editingItem.id);
    if (index >= 0) {
      skills[index] = editingItem;
    } else {
      skills.push({ ...editingItem, id: `skill-${Date.now()}` });
    }
    saveSection('skills', skills);
    setModalType(null);
  };

  const handleDeleteSkill = (id) => {
    const skills = (draft.skills || []).filter((s) => s.id !== id);
    saveSection('skills', skills);
  };

  // Experience Handlers
  const handleSaveExperience = () => {
    if (!editingItem.role?.trim() || !editingItem.organization?.trim()) {
      error('Role and Organization are required.');
      return;
    }
    const exp = [...(draft.experience || [])];
    const index = exp.findIndex((e) => e.id === editingItem.id);
    if (index >= 0) {
      exp[index] = editingItem;
    } else {
      exp.push({ ...editingItem, id: `exp-${Date.now()}` });
    }
    saveSection('experience', exp);
    setModalType(null);
  };

  const handleDeleteExperience = (id) => {
    const exp = (draft.experience || []).filter((e) => e.id !== id);
    saveSection('experience', exp);
  };

  // Education Handlers
  const handleSaveEducation = () => {
    if (!editingItem.degree?.trim() || !editingItem.institution?.trim()) {
      error('Degree and Institution are required.');
      return;
    }
    const edu = [...(draft.education || [])];
    const index = edu.findIndex((e) => e.id === editingItem.id);
    if (index >= 0) {
      edu[index] = editingItem;
    } else {
      edu.push({ ...editingItem, id: `edu-${Date.now()}` });
    }
    saveSection('education', edu);
    setModalType(null);
  };

  const handleDeleteEducation = (id) => {
    const edu = (draft.education || []).filter((e) => e.id !== id);
    saveSection('education', edu);
  };

  // Certification Handlers
  const handleSaveCert = () => {
    if (!editingItem.name?.trim() || !editingItem.issuer?.trim()) return;
    const certs = [...(draft.certifications || [])];
    const index = certs.findIndex((c) => c.id === editingItem.id);
    if (index >= 0) {
      certs[index] = editingItem;
    } else {
      certs.push({ ...editingItem, id: `cert-${Date.now()}` });
    }
    saveSection('certifications', certs);
    setModalType(null);
  };

  const handleDeleteCert = (id) => {
    const certs = (draft.certifications || []).filter((c) => c.id !== id);
    saveSection('certifications', certs);
  };

  // Award Handlers
  const handleSaveAward = () => {
    if (!editingItem.title?.trim() || !editingItem.organization?.trim()) return;
    const awards = [...(draft.awards || [])];
    const index = awards.findIndex((a) => a.id === editingItem.id);
    if (index >= 0) {
      awards[index] = editingItem;
    } else {
      awards.push({ ...editingItem, id: `award-${Date.now()}` });
    }
    saveSection('awards', awards);
    setModalType(null);
  };

  const handleDeleteAward = (id) => {
    const awards = (draft.awards || []).filter((a) => a.id !== id);
    saveSection('awards', awards);
  };

  // Testimonial Handlers
  const handleSaveTestimonial = () => {
    if (!editingItem.quote?.trim() || !editingItem.personName?.trim()) return;
    const tests = [...(draft.testimonials || [])];
    const index = tests.findIndex((t) => t.id === editingItem.id);
    if (index >= 0) {
      tests[index] = editingItem;
    } else {
      tests.push({ ...editingItem, id: `test-${Date.now()}` });
    }
    saveSection('testimonials', tests);
    setModalType(null);
  };

  const handleDeleteTestimonial = (id) => {
    const tests = (draft.testimonials || []).filter((t) => t.id !== id);
    saveSection('testimonials', tests);
  };

  // Message Handlers
  const handleDeleteMessage = async (id) => {
    try {
      await api.deleteMessage(id);
      success('Message removed from inbox.');
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      error('Failed to delete message.');
    }
  };

  const handleMarkMessageRead = async (id) => {
    try {
      await api.markMessageRead(id);
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, read: true } : m))
      );
    } catch (err) {
      error('Failed to mark read.');
    }
  };

  if (loading || !draft) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-mono text-text-muted">Loading Content Management Studio...</p>
      </div>
    );
  }

  const skillCategories = [
    'Programming languages',
    'Frontend',
    'Backend',
    'Databases',
    'DevOps and cloud',
    'Testing',
    'Development and design tools',
  ];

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
            Content Manager &amp; Inquiries
          </h1>
          <p className="text-xs text-text-secondary">
            Manage granular portfolio elements: skills hierarchy, career history, education credentials, endorsements, and visitor inquiries.
          </p>
        </div>

        <Link to="/admin/preview">
          <Button variant="outline" size="sm">
            Live Draft Preview
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-surface-border scrollbar-none">
        {[
          { key: 'skills', label: 'Skills Architecture', count: draft.skills?.length || 0 },
          { key: 'experience', label: 'Career Experience', count: draft.experience?.length || 0 },
          { key: 'education', label: 'Education', count: draft.education?.length || 0 },
          { key: 'certifications', label: 'Certifications', count: draft.certifications?.length || 0 },
          { key: 'awards', label: 'Awards', count: draft.awards?.length || 0 },
          { key: 'testimonials', label: 'Testimonials', count: draft.testimonials?.length || 0 },
          { key: 'inbox', label: 'Inquiries Inbox', count: messages.filter((m) => !m.read).length, isBadge: true },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-mono font-medium transition-smooth whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-surface-elevated text-accent border border-surface-border shadow-sm'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-card/60'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                tab.isBadge && tab.count > 0
                  ? 'bg-accent text-background font-bold'
                  : 'bg-surface-card text-text-muted'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}

      {/* 1. SKILLS TAB */}
      {activeTab === 'skills' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Grouped across the 7 explicit technical categories.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  name: '',
                  category: 'Programming languages',
                  relatedProjectIds: [],
                  order: 1,
                });
                setModalType('skill');
              }}
            >
              Add Skill
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skillCategories.map((cat) => {
              const catSkills = (draft.skills || []).filter((s) => s.category === cat);
              return (
                <Card key={cat} elevated className="p-5 space-y-3 border-surface-border">
                  <div className="flex items-center justify-between border-b border-surface-border pb-2">
                    <h3 className="text-xs font-mono font-bold text-accent uppercase">
                      {cat}
                    </h3>
                    <span className="text-[11px] font-mono text-text-muted">
                      {catSkills.length} items
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {catSkills.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 text-xs font-mono bg-surface-card text-text-primary px-2.5 py-1 rounded-full border border-surface-border group"
                      >
                        <span>{s.name}</span>
                        <button
                          onClick={() => {
                            setEditingItem(s);
                            setModalType('skill');
                          }}
                          className="text-text-muted hover:text-accent"
                          title="Edit"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(s.id)}
                          className="text-text-muted hover:text-status-error"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    {catSkills.length === 0 && (
                      <p className="text-xs text-text-muted italic">No skills added yet.</p>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. EXPERIENCE TAB */}
      {activeTab === 'experience' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Chronological work history (Jobs, Internships, Freelance, Open Source).
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  role: '',
                  organization: '',
                  type: 'job',
                  startDate: '',
                  endDate: 'Present',
                  isCurrent: true,
                  location: 'Mumbai, India',
                  locationType: 'remote',
                  descriptionBullets: ['Engineered...'],
                  technologies: [],
                  link: '',
                  order: (draft.experience || []).length + 1,
                });
                setModalType('experience');
              }}
            >
              Add Position
            </Button>
          </div>

          <div className="space-y-4">
            {(draft.experience || []).map((exp, idx) => (
              <Card key={exp.id} elevated className="p-5 space-y-3 border-surface-border">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary">{exp.role}</h3>
                      <Badge variant="accent" size="sm">{exp.type}</Badge>
                    </div>
                    <p className="text-xs font-mono text-accent">{exp.organization} • {exp.location}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-text-muted">
                      {exp.startDate} – {exp.endDate}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={Edit3}
                      onClick={() => {
                        setEditingItem(JSON.parse(JSON.stringify(exp)));
                        setModalType('experience');
                      }}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => handleDeleteExperience(exp.id)}
                      className="p-1.5 text-text-muted hover:text-status-error"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <ul className="space-y-1.5 pt-2 border-t border-surface-border">
                  {exp.descriptionBullets?.map((b, i) => (
                    <li key={i} className="text-xs text-text-secondary flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. EDUCATION TAB */}
      {activeTab === 'education' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Degrees and educational credentials.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  degree: '',
                  institution: '',
                  startDate: '',
                  endDate: '',
                  details: '',
                  order: (draft.education || []).length + 1,
                });
                setModalType('education');
              }}
            >
              Add Education
            </Button>
          </div>

          <div className="space-y-4">
            {(draft.education || []).map((edu) => (
              <Card key={edu.id} elevated className="p-5 space-y-2 border-surface-border flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-text-primary">{edu.degree}</h3>
                  <p className="text-xs font-mono text-text-muted">{edu.institution} ({edu.startDate} – {edu.endDate})</p>
                  {edu.details && <p className="text-xs text-text-secondary mt-1">{edu.details}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Edit3}
                    onClick={() => {
                      setEditingItem(edu);
                      setModalType('education');
                    }}
                  >
                    Edit
                  </Button>
                  <button
                    onClick={() => handleDeleteEducation(edu.id)}
                    className="p-1.5 text-text-muted hover:text-status-error"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. CERTIFICATIONS TAB */}
      {activeTab === 'certifications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Certifications and technical verifications.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  name: '',
                  issuer: '',
                  date: '',
                  verificationUrl: '',
                  order: (draft.certifications || []).length + 1,
                });
                setModalType('cert');
              }}
            >
              Add Certification
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(draft.certifications || []).map((cert) => (
              <Card key={cert.id} elevated className="p-4 flex items-center justify-between border-surface-border">
                <div>
                  <h3 className="text-xs font-bold text-text-primary">{cert.name}</h3>
                  <p className="text-[11px] font-mono text-text-muted">{cert.issuer} • {cert.date}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingItem(cert);
                      setModalType('cert');
                    }}
                    className="p-1.5 text-text-muted hover:text-accent"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCert(cert.id)}
                    className="p-1.5 text-text-muted hover:text-status-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 5. AWARDS TAB */}
      {activeTab === 'awards' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Honors, hackathons, and engineering awards.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  title: '',
                  organization: '',
                  date: '',
                  description: '',
                  link: '',
                  order: (draft.awards || []).length + 1,
                });
                setModalType('award');
              }}
            >
              Add Award
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(draft.awards || []).map((award) => (
              <Card key={award.id} elevated className="p-4 flex items-center justify-between border-surface-border">
                <div>
                  <h3 className="text-xs font-bold text-text-primary">{award.title}</h3>
                  <p className="text-[11px] font-mono text-accent">{award.organization} • {award.date}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingItem(award);
                      setModalType('award');
                    }}
                    className="p-1.5 text-text-muted hover:text-accent"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteAward(award.id)}
                    className="p-1.5 text-text-muted hover:text-status-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 6. TESTIMONIALS TAB */}
      {activeTab === 'testimonials' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              Quotes and endorsements from engineering leaders and peers.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setEditingItem({
                  id: '',
                  quote: '',
                  personName: '',
                  role: '',
                  organization: '',
                  permissionStatus: true,
                  order: (draft.testimonials || []).length + 1,
                });
                setModalType('testimonial');
              }}
            >
              Add Testimonial
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(draft.testimonials || []).map((test) => (
              <Card key={test.id} elevated className="p-4 space-y-2 border-surface-border">
                <p className="text-xs italic text-text-secondary line-clamp-2">"{test.quote}"</p>
                <div className="flex items-center justify-between pt-2 border-t border-surface-border text-xs">
                  <div>
                    <span className="font-bold text-text-primary">{test.personName}</span>
                    <span className="text-text-muted font-mono block text-[11px]">{test.role} @ {test.organization}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        setEditingItem(test);
                        setModalType('testimonial');
                      }}
                      className="p-1.5 text-text-muted hover:text-accent"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteTestimonial(test.id)}
                      className="p-1.5 text-text-muted hover:text-status-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 7. INBOX TAB */}
      {activeTab === 'inbox' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-text-secondary">
              All messages received via the public Contact form. Stored permanently on server disk.
            </p>
            <span className="text-xs font-mono text-accent">
              {messages.length} Total Messages
            </span>
          </div>

          {messages.length === 0 ? (
            <Card className="p-12 text-center text-text-muted">
              <Inbox className="w-8 h-8 mx-auto text-text-muted mb-2" />
              <p className="text-sm">Inbox is completely clear.</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <Card
                  key={m.id}
                  elevated
                  className={`p-5 border-surface-border space-y-3 ${
                    !m.read ? 'border-accent/50 bg-surface-card/90 shadow-glow' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-surface-border pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-text-primary">{m.name}</span>
                      <a href={`mailto:${m.email}`} className="text-xs font-mono text-accent hover:underline">
                        &lt;{m.email}&gt;
                      </a>
                      {!m.read && <Badge variant="accent" size="sm">NEW</Badge>}
                    </div>
                    <span className="text-[11px] font-mono text-text-muted">
                      {new Date(m.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                    {m.message}
                  </p>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border/60">
                    {!m.read && (
                      <Button variant="outline" size="sm" onClick={() => handleMarkMessageRead(m.id)}>
                        Mark Read
                      </Button>
                    )}
                    <a
                      href={`mailto:${m.email}?subject=Re: Portfolio inquiry from ${m.name}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary text-white hover:bg-primary-hover transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Reply via Email</span>
                    </a>
                    <button
                      onClick={() => handleDeleteMessage(m.id)}
                      className="p-1.5 rounded text-text-muted hover:text-status-error transition-colors"
                      title="Delete inquiry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: ADD / EDIT SKILL */}
      {modalType === 'skill' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title={editingItem.id ? 'Edit Skill' : 'Add New Skill'}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Input
              label="Skill Name"
              placeholder="e.g. TypeScript, Redis, Docker"
              value={editingItem.name}
              onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-text-secondary">
                Category
              </label>
              <select
                value={editingItem.category}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-surface-card border border-surface-border text-xs text-text-primary"
              >
                {skillCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveSkill}>Save Skill</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: ADD / EDIT EXPERIENCE */}
      {modalType === 'experience' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title={editingItem.id ? 'Edit Position' : 'Add Work Experience'}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Role Title"
                placeholder="e.g. Senior Software Engineer"
                value={editingItem.role}
                onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                required
              />
              <Input
                label="Organization"
                placeholder="e.g. Acme Cloud Corp"
                value={editingItem.organization}
                onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-text-secondary">Type</label>
                <select
                  value={editingItem.type}
                  onChange={(e) => setEditingItem({ ...editingItem, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-surface-card border border-surface-border text-xs text-text-primary"
                >
                  <option value="job">Full-Time Job</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance / Contract</option>
                  <option value="open-source">Open Source</option>
                  <option value="practical">Practical Engineering</option>
                </select>
              </div>

              <Input
                label="Start Date"
                placeholder="e.g. Jan 2023"
                value={editingItem.startDate}
                onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                required
              />

              <Input
                label="End Date"
                placeholder="e.g. Present"
                value={editingItem.endDate}
                onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Location"
                placeholder="e.g. Mumbai, India"
                value={editingItem.location}
                onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
              />
              <Input
                label="Organization Link (Optional)"
                placeholder="https://..."
                value={editingItem.link || ''}
                onChange={(e) => setEditingItem({ ...editingItem, link: e.target.value })}
              />
            </div>

            {/* Bullets */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-text-secondary">
                Achievement Bullets (2-3 concise engineering points)
              </label>
              <div className="space-y-1.5">
                {editingItem.descriptionBullets?.map((bullet, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded bg-surface-card text-xs">
                    <span className="text-text-secondary">{bullet}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingItem({
                          ...editingItem,
                          descriptionBullets: editingItem.descriptionBullets.filter((_, i) => i !== idx),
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
                  placeholder="e.g. Scaled distributed Redis cache cluster to 50k QPS..."
                  value={bulletInput}
                  onChange={(e) => setBulletInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (bulletInput.trim()) {
                        setEditingItem({
                          ...editingItem,
                          descriptionBullets: [...(editingItem.descriptionBullets || []), bulletInput.trim()],
                        });
                        setBulletInput('');
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (bulletInput.trim()) {
                      setEditingItem({
                        ...editingItem,
                        descriptionBullets: [...(editingItem.descriptionBullets || []), bulletInput.trim()],
                      });
                      setBulletInput('');
                    }
                  }}
                >
                  Add
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveExperience}>Save Experience</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: ADD / EDIT EDUCATION */}
      {modalType === 'education' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title={editingItem.id ? 'Edit Education' : 'Add Education'}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Input
              label="Degree / Field of Study"
              placeholder="e.g. B.Tech in Computer Science"
              value={editingItem.degree}
              onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
              required
            />
            <Input
              label="Institution / University"
              placeholder="e.g. University of Mumbai"
              value={editingItem.institution}
              onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start Date"
                placeholder="e.g. 2019"
                value={editingItem.startDate}
                onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
              />
              <Input
                label="End Date"
                placeholder="e.g. 2023"
                value={editingItem.endDate}
                onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
              />
            </div>
            <Textarea
              label="Details / Honors"
              rows={2}
              placeholder="e.g. Focused on distributed systems, algorithms, and networks..."
              value={editingItem.details}
              onChange={(e) => setEditingItem({ ...editingItem, details: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveEducation}>Save Education</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: ADD / EDIT CERT */}
      {modalType === 'cert' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title="Manage Certification"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Input
              label="Certification Name"
              placeholder="e.g. AWS Certified Solutions Architect"
              value={editingItem.name}
              onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
              required
            />
            <Input
              label="Issuer"
              placeholder="e.g. Amazon Web Services"
              value={editingItem.issuer}
              onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
              required
            />
            <Input
              label="Date Issued"
              placeholder="e.g. 2024"
              value={editingItem.date}
              onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
            />
            <Input
              label="Verification URL"
              placeholder="https://..."
              value={editingItem.verificationUrl}
              onChange={(e) => setEditingItem({ ...editingItem, verificationUrl: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveCert}>Save Certification</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: ADD / EDIT AWARD */}
      {modalType === 'award' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title="Manage Award"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Input
              label="Award Title"
              placeholder="e.g. 1st Place - National Hackathon"
              value={editingItem.title}
              onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
              required
            />
            <Input
              label="Organization / Host"
              placeholder="e.g. TechFest India"
              value={editingItem.organization}
              onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
              required
            />
            <Input
              label="Date / Year"
              placeholder="e.g. 2024"
              value={editingItem.date}
              onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
            />
            <Textarea
              label="Brief Description"
              rows={2}
              placeholder="Details on the achievement..."
              value={editingItem.description}
              onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveAward}>Save Award</Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: ADD / EDIT TESTIMONIAL */}
      {modalType === 'testimonial' && editingItem && (
        <Modal
          isOpen={true}
          onClose={() => setModalType(null)}
          title="Manage Testimonial"
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <Textarea
              label="Quote"
              rows={3}
              placeholder="Recommendation or testimonial quote..."
              value={editingItem.quote}
              onChange={(e) => setEditingItem({ ...editingItem, quote: e.target.value })}
              required
            />
            <Input
              label="Person Name"
              placeholder="e.g. Vikram Mehta"
              value={editingItem.personName}
              onChange={(e) => setEditingItem({ ...editingItem, personName: e.target.value })}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Role Title"
                placeholder="e.g. Engineering Manager"
                value={editingItem.role}
                onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
              />
              <Input
                label="Organization"
                placeholder="e.g. CloudTech"
                value={editingItem.organization}
                onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-surface-border">
              <Button variant="outline" size="sm" onClick={() => setModalType(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={handleSaveTestimonial}>Save Testimonial</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
