import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { User, Application, Certificate, Notification, SystemStats, DomainInfo, ApplicationStatus } from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

// Helper to hash password
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

interface DBStructure {
  users: Record<string, { id: string; email: string; fullName: string; passwordHash: string; role: 'student' | 'admin'; createdAt: string }>;
  applications: Record<string, Application>;
  certificates: Record<string, Certificate>;
  notifications: Notification[];
  domains: DomainInfo[];
  recentActivity: { id: string; type: 'apply' | 'status_change' | 'certificate' | 'register'; message: string; timestamp: string }[];
}

const DEFAULT_DOMAINS: DomainInfo[] = [
  { id: 'ds', title: 'Data Science & Analytics', description: 'Analyze complex datasets, build statistical models, and deploy business dashboards.', iconName: 'BarChart3', tags: ['Python', 'SQL', 'Pandas', 'PowerBI'] },
  { id: 'ml', title: 'Machine Learning & AI', description: 'Train state-of-the-art deep learning architectures, image processing algorithms, and LLM fine-tuning pipelines.', iconName: 'Brain', tags: ['Python', 'PyTorch', 'TensorFlow', 'NLP'] },
  { id: 'web', title: 'Web Development', description: 'Construct pixel-perfect full-stack React systems, robust microservices, and fast, scalable databases.', iconName: 'Globe', tags: ['React', 'NodeJS', 'TypeScript', 'Tailwind'] },
  { id: 'mobile', title: 'Mobile App Development', description: 'Develop cross-platform native interfaces for Android and iOS using high-performance frameworks.', iconName: 'Smartphone', tags: ['Flutter', 'React Native', 'Kotlin', 'Swift'] },
  { id: 'cyber', title: 'Cyber Security & Ethical Hacking', description: 'Perform penetration testing, audit security practices, and secure digital infrastructure against active threats.', iconName: 'ShieldAlert', tags: ['Linux', 'Wireshark', 'Metasploit', 'Nmap'] },
  { id: 'cloud', title: 'Cloud Computing', description: 'Architect high-availability infrastructure deployments using automated scaling, CDNs, and serverless technology.', iconName: 'Cloud', tags: ['AWS', 'Docker', 'Kubernetes', 'Terraform'] },
  { id: 'uiux', title: 'UI/UX Design', description: 'Research user behavior, draft high-fidelity wireframes, and design professional corporate web experiences.', iconName: 'Palette', tags: ['Figma', 'Adobe XD', 'Prototyping', 'Heuristics'] },
  { id: 'blockchain', title: 'Blockchain Development', description: 'Write decentralized smart contracts, audit web3 mechanics, and develop dApps on distributed consensus layers.', iconName: 'Cpu', tags: ['Solidity', 'Web3.js', 'Ethereum', 'Rust'] },
];

function getInitialDB(): DBStructure {
  const adminId = 'uab-admin-default-id';
  const adminEmail = 'admin@uabtech.com';
  const adminPasswordHash = hashPassword('admin123'); // Default password for display

  const userSeedId1 = 'std-id-arjun';
  const userSeedId2 = 'std-id-sarah';
  const userSeedId3 = 'std-id-rahul';

  const dateNow = new Date().toISOString();

  const users: DBStructure['users'] = {
    [adminEmail.toLowerCase()]: {
      id: adminId,
      email: adminEmail,
      fullName: 'Chief Admissions Admin',
      passwordHash: adminPasswordHash,
      role: 'admin',
      createdAt: dateNow,
    },
    'arjun.mehta@university.edu': {
      id: userSeedId1,
      email: 'arjun.mehta@university.edu',
      fullName: 'Arjun Mehta',
      passwordHash: hashPassword('student123'),
      role: 'student',
      createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    },
    'sarah.khan@techmilitia.in': {
      id: userSeedId2,
      email: 'sarah.khan@techmilitia.in',
      fullName: 'Sarah Khan',
      passwordHash: hashPassword('student123'),
      role: 'student',
      createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    },
    'rahul.sharma@iit.ac.in': {
      id: userSeedId3,
      email: 'rahul.sharma@iit.ac.in',
      fullName: 'Rahul Sharma',
      passwordHash: hashPassword('student123'),
      role: 'student',
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    }
  };

  const applications: Record<string, Application> = {
    'UAB20261001': {
      id: 'UAB20261001',
      email: 'arjun.mehta@university.edu',
      fullName: 'Arjun Mehta',
      mobile: '+91 9876543210',
      dob: '2004-05-15',
      gender: 'Male',
      collegeName: 'Delhi Technological University',
      university: 'DTU Delhi',
      degree: 'B.Tech',
      branch: 'Computer Science',
      currentYear: '3rd Year',
      cgpa: 8.9,
      preferredDomain: 'Machine Learning & AI',
      duration: '3 Months',
      skills: 'Python, PyTorch, Scikit-Learn, Pandas, Git',
      resumeName: 'Arjun_Mehta_Resume.pdf',
      linkedin: 'https://linkedin.com/in/arjunmehta-demo',
      github: 'https://github.com/arjunmehta-demo',
      portfolio: 'https://arjunmehta.dev',
      whyWantJoin: 'I want to learn how edge ML architectures are trained and optimized in industry conditions. UAB Tech Innovations is pioneering intelligent mobile app integrations.',
      careerGoals: 'Hoping to pursue postgrad in artificial intelligence or secure a core Machine Learning engineer position.',
      status: 'Selected',
      createdAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
      feedback: 'Excellent academic background and previous experience with Scikit-learn. Accepted into ML Cohort!'
    },
    'UAB20261002': {
      id: 'UAB20261002',
      email: 'sarah.khan@techmilitia.in',
      fullName: 'Sarah Khan',
      mobile: '+91 8765432109',
      dob: '2005-09-22',
      gender: 'Female',
      collegeName: 'Vellore Institute of Technology',
      university: 'VIT Vellore',
      degree: 'B.Tech',
      branch: 'Information Technology',
      currentYear: '2nd Year',
      cgpa: 9.2,
      preferredDomain: 'Web Development',
      duration: '6 Months',
      skills: 'React, Node.js, Express, MongoDB, Tailwind CSS, Javascript, Typescript',
      resumeName: 'Sarah_Khan_Resume.pdf',
      linkedin: 'https://linkedin.com/in/sarahkhan-demo',
      github: 'https://github.com/sarahkhan-demo',
      status: 'Shortlisted',
      createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
      whyWantJoin: 'To work in a highly collaborative setting and build enterprise grade portals with robust design architectures.',
      careerGoals: 'Becoming a front-line Full Stack developer focusing on modern web protocols.'
    },
    'UAB20261003': {
      id: 'UAB20261003',
      email: 'rahul.sharma@iit.ac.in',
      fullName: 'Rahul Sharma',
      mobile: '+91 7654321098',
      dob: '2004-12-01',
      gender: 'Male',
      collegeName: 'IIT Madras',
      university: 'Indian Institute of Technology Madras',
      degree: 'B.Tech',
      branch: 'Electrical Engineering',
      currentYear: '3rd Year',
      cgpa: 7.8,
      preferredDomain: 'Cyber Security & Ethical Hacking',
      duration: '3 Months',
      skills: 'Linux, Bash, Wireshark, Python Scripting',
      resumeName: 'Rahul_Sharma_Resume.pdf',
      status: 'Under Review',
      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
      whyWantJoin: 'Enthusiastic about server hardening and penetration testing procedures.',
      careerGoals: 'Cyber Security Consultant.'
    }
  };

  const certificates: Record<string, Certificate> = {
    'CERT-UAB-2026-6081': {
      id: 'CERT-UAB-2026-6081',
      email: 'arjun.mehta@university.edu',
      studentName: 'Arjun Mehta',
      domain: 'Machine Learning & AI',
      duration: '3 Months',
      certificateId: 'UAB-AI-2026-0498',
      qrUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://uabtech.com/verify/UAB-AI-2026-0498',
      dateIssued: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
    }
  };

  const notifications: Notification[] = [
    {
      id: 'notif-1',
      email: 'arjun.mehta@university.edu',
      title: 'Application Selected!',
      message: 'Congratulations! Your application for Machine Learning & AI at UAB Tech Innovations was Selected. Welcome onboard!',
      isRead: false,
      createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'notif-2',
      email: 'arjun.mehta@university.edu',
      title: 'Certificate Issued!',
      message: 'Your official Internship Certificate for Machine Learning & AI has been generated, verification ID: UAB-AI-2026-0498.',
      isRead: false,
      createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
    },
    {
      id: 'notif-3',
      email: 'sarah.khan@techmilitia.in',
      title: 'Application Shortlisted!',
      message: 'Your application has been Shortlisted for Web Development. Our recruitment team will schedule a technical review soon.',
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
    }
  ];

  const recentActivity: DBStructure['recentActivity'] = [
    { id: 'act-1', type: 'register', message: 'New candidate Arjun Mehta registered', timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString() },
    { id: 'act-2', type: 'apply', message: 'Arjun Mehta submitted application for Machine Learning & AI', timestamp: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString() },
    { id: 'act-3', type: 'register', message: 'New candidate Sarah Khan registered', timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
    { id: 'act-4', type: 'apply', message: 'Sarah Khan submitted application for Web Development', timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString() },
    { id: 'act-5', type: 'status_change', message: 'Application UAB20261002 marked as Shortlisted', timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() },
    { id: 'act-6', type: 'certificate', message: 'Certificate issued to Arjun Mehta (UAB-AI-2026-0498)', timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString() }
  ];

  return {
    users,
    applications,
    certificates,
    notifications,
    domains: DEFAULT_DOMAINS,
    recentActivity,
  };
}

export class DBStore {
  private data: DBStructure;

  constructor() {
    this.data = getInitialDB();
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
        // Ensure defaults if fields are missing
        if (!this.data.domains || this.data.domains.length === 0) {
          this.data.domains = DEFAULT_DOMAINS;
        }
        if (!this.data.recentActivity) {
          this.data.recentActivity = [];
        }
      } else {
        this.save();
      }
    } catch (e) {
      console.error('Error initializing data store', e);
    }
  }

  private save() {
    try {
      if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Error saving data store', e);
    }
  }

  // Auth Operations
  public findUserByEmail(email: string) {
    return this.data.users[email.toLowerCase()] || null;
  }

  public createUser(email: string, fullName: string, passwordHash: string, role: 'student' | 'admin' = 'student') {
    const emailLower = email.toLowerCase();
    if (this.data.users[emailLower]) {
      throw new Error('User already exists');
    }
    const id = 'usr_' + Math.random().toString(36).substr(2, 9);
    const date = new Date().toISOString();
    const newUser = { id, email: emailLower, fullName, passwordHash, role, createdAt: date };
    this.data.users[emailLower] = newUser;
    
    this.addActivity('register', `New candidate ${fullName} registered`);
    this.save();
    return { id, email: emailLower, fullName, role, createdAt: date };
  }

  // Application Operations
  public getApplication(id: string): Application | null {
    return this.data.applications[id] || null;
  }

  public getApplicationsByEmail(email: string): Application[] {
    const emailLower = email.toLowerCase();
    return Object.values(this.data.applications).filter(app => app.email.toLowerCase() === emailLower);
  }

  public getAllApplications(): Application[] {
    return Object.values(this.data.applications);
  }

  public createApplication(appData: Omit<Application, 'id' | 'status' | 'createdAt'>): Application {
    // Generate ID like UAB2026 + 4-digit unique number
    const count = Object.keys(this.data.applications).length + 1004;
    const appId = `UAB2026${count}`;
    
    const newApp: Application = {
      ...appData,
      id: appId,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };

    this.data.applications[appId] = newApp;
    this.addActivity('apply', `${newApp.fullName} submitted application for ${newApp.preferredDomain}`);
    
    // Auto notification
    this.createNotification(
      newApp.email,
      'Application Submitted Successfully',
      `Your application ID is ${appId} for ${newApp.preferredDomain}. UAB Tech recruit team is verifying your profile.`
    );

    this.save();
    return newApp;
  }

  public updateApplicationStatus(id: string, status: ApplicationStatus, feedback?: string): Application {
    const app = this.data.applications[id];
    if (!app) {
      throw new Error('Application not found');
    }
    app.status = status;
    if (feedback !== undefined) {
      app.feedback = feedback;
    }

    this.addActivity('status_change', `Application ${id} status updated to ${status}`);
    
    // Auto notification
    this.createNotification(
      app.email,
      `Application Status Update: ${status}`,
      `Your application ${id} for ${app.preferredDomain} has been updated to ${status}.${feedback ? ' Feedback: ' + feedback : ''}`
    );

    this.save();
    return app;
  }

  public updateProfile(email: string, updateData: { fullName?: string }) {
    const emailLower = email.toLowerCase();
    const user = this.data.users[emailLower];
    if (user) {
      if (updateData.fullName) {
        user.fullName = updateData.fullName;
      }
      this.save();
    }
  }

  // Certificates
  public issueCertificate(email: string, studentName: string, domain: string, duration: string): Certificate {
    const randId = Math.floor(1000 + Math.random() * 9000);
    const certNumber = Math.floor(100 + Math.random() * 900);
    const certId = `UAB-${domain.substring(0, 2).toUpperCase()}-2026-${certNumber}`;
    const id = `CERT-UAB-2026-${randId}`;
    
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://uabtech.com/verify/${certId}`;

    const newCert: Certificate = {
      id,
      email: email.toLowerCase(),
      studentName,
      domain,
      duration,
      certificateId: certId,
      qrUrl,
      dateIssued: new Date().toISOString()
    };

    this.data.certificates[certId] = newCert;
    this.addActivity('certificate', `Certificate issued to ${studentName} (${certId})`);
    
    this.createNotification(
      email,
      'Internship Certificate Generated!',
      `Congratulations! Your official UAB Tech Innovations Certificate for ${domain} is issued. ID: ${certId}`
    );

    this.save();
    return newCert;
  }

  public getCertificatesByEmail(email: string): Certificate[] {
    const emailLower = email.toLowerCase();
    return Object.values(this.data.certificates).filter(cert => cert.email.toLowerCase() === emailLower);
  }

  public verifyCertificate(certId: string): Certificate | null {
    return this.data.certificates[certId] || null;
  }

  // Notifications
  public createNotification(email: string, title: string, message: string): Notification {
    const id = `notif_${Math.random().toString(36).substr(2, 9)}`;
    const newNotif: Notification = {
      id,
      email: email.toLowerCase(),
      title,
      message,
      isRead: false,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(newNotif);
    this.save();
    return newNotif;
  }

  public getNotificationsByEmail(email: string): Notification[] {
    const emailLower = email.toLowerCase();
    return this.data.notifications.filter(n => n.email.toLowerCase() === emailLower);
  }

  public markNotificationsRead(email: string) {
    const emailLower = email.toLowerCase();
    this.data.notifications.forEach(n => {
      if (n.email.toLowerCase() === emailLower) {
        n.isRead = true;
      }
    });
    this.save();
  }

  // Domains
  public getDomains(): DomainInfo[] {
    return this.data.domains;
  }

  // Stats
  public getSystemStats(): SystemStats {
    const apps = this.getAllApplications();
    const totalApplications = apps.length;
    
    const domainWise: Record<string, number> = {};
    const statusWise: Record<string, number> = {
      'Submitted': 0,
      'Under Review': 0,
      'Shortlisted': 0,
      'Selected': 0,
      'Rejected': 0
    };

    apps.forEach(app => {
      domainWise[app.preferredDomain] = (domainWise[app.preferredDomain] || 0) + 1;
      statusWise[app.status] = (statusWise[app.status] || 0) + 1;
    });

    return {
      totalApplications,
      domainWise,
      statusWise,
      recentActivity: this.data.recentActivity.slice(0, 15) // Top 15 activities
    };
  }

  private addActivity(type: 'apply' | 'status_change' | 'certificate' | 'register', message: string) {
    const id = 'act_' + Math.random().toString(36).substr(2, 9);
    this.data.recentActivity.unshift({
      id,
      type,
      message,
      timestamp: new Date().toISOString()
    });
    // Keep top 50 activities in DB
    if (this.data.recentActivity.length > 50) {
      this.data.recentActivity = this.data.recentActivity.slice(0, 50);
    }
  }
}

export const dbStore = new DBStore();
