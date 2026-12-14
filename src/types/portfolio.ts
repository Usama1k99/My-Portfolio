export interface SocialLink {
  platform: 'GitHub' | 'LinkedIn' | 'Email';
  url: string;
  handle: string;
  disabled?: boolean;
}

export interface EducationItem {
  degree: string;
  field: string;
  institution: string;
  location: string;
  completionYear: number;
  note?: string;
}

/** A child CI in the experience relationship map */
export interface ExperienceNode {
  id: string;
  label: string;
  detail: string;
  /** stack chips that light this node up */
  stack: string[];
}

export interface ExperienceItem {
  company: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  nodes: ExperienceNode[];
}

export interface CertificationItem {
  code: string;
  fullName: string;
  issuer: string;
  status: 'Active';
  covers: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  short: string;
  kind: string;
  description: string;
  details: string[];
  /** one result worth remembering, shown on the card */
  result?: string;
  githubUrl: string;
  featured?: boolean;
  /** stack chip names, used for cross-highlighting */
  stack: string[];
}

export interface StackGroup {
  group: string;
  items: string[];
}

export interface PortfolioData {
  personal: {
    name: string;
    initials: string;
    role: string;
    tagline: string;
    intro: string;
    location: string;
    email: string;
    githubUsername: string;
    company: string;
    resumePdfPath: string;
  };
  experience: ExperienceItem[];
  certifications: CertificationItem[];
  education: EducationItem[];
  stack: StackGroup[];
  projects: ProjectItem[];
  socials: SocialLink[];
}
