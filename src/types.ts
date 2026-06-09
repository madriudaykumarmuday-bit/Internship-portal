export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Shortlisted' | 'Selected' | 'Rejected';

export interface Application {
  id: string;
  email: string;
  fullName: string;
  mobile: string;
  dob: string;
  gender: string;
  collegeName: string;
  university: string;
  degree: string;
  branch: string;
  currentYear: string;
  cgpa: number;
  preferredDomain: string;
  duration: string; // e.g. "3 Months", "6 Months"
  skills: string;
  resumeName: string;
  resumeData?: string; // Base64 or local server download url
  linkedin?: string;
  github?: string;
  portfolio?: string;
  whyWantJoin: string;
  careerGoals: string;
  status: ApplicationStatus;
  createdAt: string;
  feedback?: string;
  tenthPercentage?: string;
  twelfthPercentage?: string;
  ug?: string;
  pg?: string;
  location?: string;
  paymentId?: string;
}

export interface DomainInfo {
  id: string;
  title: string;
  description: string;
  iconName: string;
  tags: string[];
}

export interface Certificate {
  id: string;
  email: string;
  studentName: string;
  domain: string;
  duration: string;
  certificateId: string;
  qrUrl: string;
  dateIssued: string;
}

export interface Notification {
  id: string;
  email: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SystemStats {
  totalApplications: number;
  domainWise: Record<string, number>;
  statusWise: Record<string, number>;
  recentActivity: {
    id: string;
    type: 'apply' | 'status_change' | 'certificate' | 'register';
    message: string;
    timestamp: string;
  }[];
}
