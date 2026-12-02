import { z } from 'zod';

export const ProfileSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  title: z.string().min(1, 'Professional title is required'),
  location: z.string().min(1, 'Location is required'),
  shortIntro: z.string().min(1, 'Short intro is required'),
  bio: z.string().min(1, 'Bio is required'),
  aboutDetails: z.object({
    background: z.string().default(''),
    whatIEnjoyBuilding: z.string().default(''),
    currentFocus: z.string().default(''),
    openToOpportunities: z.array(z.string()).default([]),
  }).default({}),
  profilePhotoUrl: z.string().default(''),
  email: z.string().email('Invalid email address').or(z.string().regex(/^\[.*\]/)).or(z.literal('')),
  githubUrl: z.string().url('Invalid GitHub URL').or(z.literal('')).or(z.string().startsWith('https://github.com/[')).default(''),
  linkedinUrl: z.string().url('Invalid LinkedIn URL').or(z.literal('')).or(z.string().startsWith('https://linkedin.com/in/[')).default(''),
  phone: z.string().optional().default(''),
  resumeUrl: z.string().default(''),
  nowBuilding: z.string().optional().default(''),
  updatedAt: z.string().optional(),
});

export const CaseStudySchema = z.object({
  overview: z.string().default(''),
  problemSolves: z.string().default(''),
  targetUsers: z.string().default(''),
  myResponsibilities: z.array(z.string()).default([]),
  solutionFeatures: z.array(z.string()).default([]),
  technicalDecisions: z.array(z.object({
    decision: z.string(),
    rationale: z.string(),
  })).default([]),
  challengesAndSolutions: z.array(z.object({
    challenge: z.string(),
    solution: z.string(),
  })).default([]),
  verifiedMetrics: z.array(z.string()).default([]),
  whatILearned: z.string().default(''),
  futureImprovements: z.array(z.string()).default([]),
});

export const ProjectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  title: z.string().min(1, 'Project title is required'),
  shortDescription: z.string().min(1, 'Short description is required'),
  category: z.string().default('Full-Stack'),
  completionDate: z.string().default('Ongoing'),
  featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('published'),
  order: z.number().int().default(0),
  screenshotUrl: z.string().default(''),
  liveDemoUrl: z.string().url().or(z.literal('')).default(''),
  githubUrl: z.string().url().or(z.literal('')).default(''),
  role: z.string().default('Software Engineer'),
  techStack: z.array(z.string()).min(1, 'Provide at least one technology chip'),
  caseStudy: CaseStudySchema.default({}),
});

export const ExperienceSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1, 'Role title is required'),
  organization: z.string().min(1, 'Organization name is required'),
  type: z.enum(['job', 'internship', 'freelance', 'open-source', 'practical']).default('job'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().default('Present'),
  isCurrent: z.boolean().default(false),
  location: z.string().default('Mumbai, India'),
  locationType: z.enum(['remote', 'hybrid', 'on-site']).default('remote'),
  descriptionBullets: z.array(z.string()).min(1, 'At least one achievement bullet is required'),
  technologies: z.array(z.string()).default([]),
  link: z.string().url().or(z.literal('')).default(''),
  order: z.number().int().default(0),
});

export const SkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Skill name is required'),
  category: z.enum([
    'Programming languages',
    'Frontend',
    'Backend',
    'Databases',
    'DevOps and cloud',
    'Testing',
    'Development and design tools'
  ]),
  relatedProjectIds: z.array(z.string()).default([]),
  order: z.number().int().default(0),
});

export const EducationSchema = z.object({
  id: z.string().min(1),
  degree: z.string().min(1, 'Degree or field of study is required'),
  institution: z.string().min(1, 'Institution is required'),
  startDate: z.string().default(''),
  endDate: z.string().default(''),
  details: z.string().default(''),
  order: z.number().int().default(0),
});

export const CertificationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, 'Certification name is required'),
  issuer: z.string().min(1, 'Issuer is required'),
  date: z.string().default(''),
  verificationUrl: z.string().url().or(z.literal('')).default(''),
  order: z.number().int().default(0),
});

export const AwardSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, 'Award title is required'),
  organization: z.string().min(1, 'Organization is required'),
  date: z.string().default(''),
  description: z.string().default(''),
  link: z.string().url().or(z.literal('')).default(''),
  order: z.number().int().default(0),
});

export const TestimonialSchema = z.object({
  id: z.string().min(1),
  quote: z.string().min(1, 'Quote is required'),
  personName: z.string().min(1, 'Person name is required'),
  role: z.string().default(''),
  organization: z.string().default(''),
  permissionStatus: z.boolean().default(true),
  order: z.number().int().default(0),
});

export const BlogPostSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, 'Blog title is required'),
  slug: z.string().min(1, 'Slug is required'),
  excerpt: z.string().default(''),
  content: z.string().default(''),
  publishDate: z.string().default(''),
  status: z.enum(['draft', 'published']).default('published'),
});

export const ContactMessageSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Valid email address required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
  website_hp: z.string().optional(), // Honeypot field
});

export const LoginSchema = z.object({
  email: z.string().email('Valid email address required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const SetupSchema = z.object({
  email: z.string().email('Valid email address required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

