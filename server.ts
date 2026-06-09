import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { dbStore, hashPassword } from './src/db';
import { ApplicationStatus } from './src/types';

dotenv.config();

const ai = process.env.GEMINI_API_KEY 
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Medium parsing limit for resume base64 uploads
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ limit: '15mb', extended: true }));

  // Simulated Custom Transparent Session Security Middleware
  // Encodes user details into an Authorization token: "UABToken <base64>"
  const requireAuth = (req: any, res: any, next: any) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('UABToken ')) {
        return res.status(401).json({ error: 'Authentication required. Header empty.' });
      }
      const base64Token = authHeader.substring(9);
      const decoded = Buffer.from(base64Token, 'base64').toString('utf-8');
      const [email, role, timestamp] = decoded.split('|');
      
      if (!email || !role || !timestamp) {
        return res.status(401).json({ error: 'Malformed access token.' });
      }

      // Check if user actually exists
      const user = dbStore.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'User associated with token no longer exists.' });
      }

      req.user = user;
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Token verification failed.' });
    }
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    requireAuth(req, res, () => {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Admin privileges required for this action.' });
      }
      next();
    });
  };

  // --- API ROUTES ---

  // Auth Endpoints
  app.post('/api/auth/register', (req, res) => {
    try {
      const { email, fullName, password } = req.body;
      if (!email || !fullName || !password) {
        return res.status(400).json({ error: 'Missing registration details.' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      }

      const emailLower = email.toLowerCase();
      const existingUser = dbStore.findUserByEmail(emailLower);
      if (existingUser) {
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }

      const user = dbStore.createUser(emailLower, fullName, hashPassword(password), 'student');
      const token = Buffer.from(`${user.email}|${user.role}|${Date.now()}`).toString('base64');

      res.status(201).json({ user, token });
    } catch (e: any) {
      res.status(500).json({ error: e.message || 'Error creating user registration' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Both email and password are required' });
      }

      const userRecord = dbStore.findUserByEmail(email);
      if (!userRecord || userRecord.passwordHash !== hashPassword(password)) {
        return res.status(401).json({ error: 'Invalid email or password combination.' });
      }

      const user = {
        id: userRecord.id,
        email: userRecord.email,
        fullName: userRecord.fullName,
        role: userRecord.role,
        createdAt: userRecord.createdAt
      };

      const token = Buffer.from(`${user.email}|${user.role}|${Date.now()}`).toString('base64');
      res.json({ user, token });
    } catch (e: any) {
      res.status(500).json({ error: 'Login authentication pipeline failed' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: any, res) => {
    res.json({ user: req.user });
  });

  // Domains list
  app.get('/api/domains', (req, res) => {
    res.json(dbStore.getDomains());
  });

  // Query certifications verified (public verify endpoint)
  app.get('/api/certificates/verify/:certId', (req, res) => {
    const cert = dbStore.verifyCertificate(req.params.certId);
    if (!cert) {
      return res.status(404).json({ error: 'No certificate found matching that Verification ID.' });
    }
    res.json(cert);
  });

  // Applications
  app.post('/api/applications/apply', (req: any, res) => {
    try {
      const { 
        fullName, name, mobile, phone, dob, gender, collegeName, college, university, degree, branch, 
        currentYear, cgpa, preferredDomain, internship, duration, skills, resumeName, resumeData,
        linkedin, github, portfolio, whyWantJoin, careerGoals,
        tenthPercentage, twelfthPercentage, ug, pg, location, paymentId, email
      } = req.body;

      // Unify new vs old field names
      const finalName = fullName || name;
      const finalPhone = mobile || phone;
      const finalCollege = collegeName || college;
      const finalDomain = preferredDomain || internship;

      if (!finalName) {
        return res.status(400).json({ error: 'Input validation failed. Name is required.' });
      }
      if (!finalPhone) {
        return res.status(400).json({ error: 'Input validation failed. Phone number is required.' });
      }
      if (!finalCollege) {
        return res.status(400).json({ error: 'Input validation failed. College name is required.' });
      }
      if (!finalDomain) {
        return res.status(400).json({ error: 'Input validation failed. Internship Domain selection is required.' });
      }
      if (!branch) {
        return res.status(400).json({ error: 'Input validation failed. Academic Branch is required.' });
      }

      let activeUser: any = null;
      let generatedToken = null;

      // Check current session if token is provided
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('UABToken ')) {
        const base64Token = authHeader.substring(9);
        try {
          const decoded = Buffer.from(base64Token, 'base64').toString('utf-8');
          const [parsedEmail] = decoded.split('|');
          if (parsedEmail) {
            activeUser = dbStore.findUserByEmail(parsedEmail);
          }
        } catch (e) {}
      }

      // Find or auto-register using email field
      const finalEmail = (activeUser?.email || email || '').toLowerCase();
      if (!finalEmail) {
        return res.status(400).json({ error: 'Input validation failed. Registered Email is required.' });
      }

      if (!activeUser) {
        let existingUser: any = dbStore.findUserByEmail(finalEmail);
        if (!existingUser) {
          // Auto create user with default credential student123
          existingUser = dbStore.createUser(finalEmail, finalName, hashPassword('student123'), 'student');
        }
        activeUser = existingUser;
        generatedToken = Buffer.from(`${activeUser.email}|${activeUser.role}|${Date.now()}`).toString('base64');
      }

      const userEmail = activeUser.email;
      const currentApplications = dbStore.getApplicationsByEmail(userEmail);
      
      const alreadyHasThisDomain = currentApplications.some(app => app.preferredDomain === finalDomain);
      if (alreadyHasThisDomain) {
        return res.status(400).json({ error: `You have already submitted an active application for ${finalDomain}. Duplicate submissions for the same track are prohibited.` });
      }

      const appData = {
        email: userEmail,
        fullName: finalName,
        mobile: finalPhone,
        dob: dob || '2004-01-01',
        gender: gender || 'Prefer not to say',
        collegeName: finalCollege,
        university: university || finalCollege,
        degree: ug || degree || 'B.Tech',
        branch: branch,
        currentYear: currentYear || 'Completed / Graduate',
        cgpa: Number(cgpa) || Number(tenthPercentage) || 9.0,
        preferredDomain: finalDomain,
        duration: duration || '3 Months',
        skills: skills || 'Not Provided',
        resumeName: resumeName || 'Resume_Attached.pdf',
        resumeData: resumeData || '', // Base64 of pdf file or blank placeholder
        linkedin: linkedin || '',
        github: github || '',
        portfolio: portfolio || '',
        whyWantJoin: whyWantJoin || 'To gain professional domain-specific exposure and work alongside senior architects and engineers.',
        careerGoals: careerGoals || 'To secure a front-line engineer position focusing on advanced software architectures.',
        tenthPercentage: tenthPercentage || '',
        twelfthPercentage: twelfthPercentage || '',
        ug: ug || degree || 'B.Tech',
        pg: pg || '',
        location: location || '',
        paymentId: paymentId || ''
      };

      const application = dbStore.createApplication(appData);
      res.status(201).json({
        ...application,
        authUser: {
          id: activeUser.id,
          email: activeUser.email,
          fullName: activeUser.fullName,
          role: activeUser.role
        },
        authToken: generatedToken
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message || 'Error processing application form submission' });
    }
  });

  app.get('/api/applications/my', requireAuth, (req: any, res) => {
    res.json(dbStore.getApplicationsByEmail(req.user.email));
  });

  app.get('/api/notifications/my', requireAuth, (req: any, res) => {
    res.json(dbStore.getNotificationsByEmail(req.user.email));
  });

  app.post('/api/notifications/read', requireAuth, (req: any, res) => {
    dbStore.markNotificationsRead(req.user.email);
    res.json({ success: true });
  });

  app.get('/api/certificates/my', requireAuth, (req: any, res) => {
    res.json(dbStore.getCertificatesByEmail(req.user.email));
  });

  // --- ADMIN SECURE ENDPOINTS ---

  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    res.json(dbStore.getSystemStats());
  });

  app.get('/api/admin/applications', requireAdmin, (req, res) => {
    try {
      let apps = dbStore.getAllApplications();
      const { search, domain, status } = req.query;

      if (search) {
        const query = (search as string).toLowerCase();
        apps = apps.filter(app => 
          app.fullName.toLowerCase().includes(query) || 
          app.email.toLowerCase().includes(query) ||
          app.id.toLowerCase().includes(query)
        );
      }

      if (domain) {
        apps = apps.filter(app => app.preferredDomain === domain);
      }

      if (status) {
        apps = apps.filter(app => app.status === status);
      }

      res.json(apps);
    } catch (e: any) {
      res.status(500).json({ error: 'App filtering query failed' });
    }
  });

  app.patch('/api/admin/applications/:id/status', requireAdmin, (req, res) => {
    try {
      const { status, feedback } = req.body;
      const appId = req.params.id;

      if (!status) {
        return res.status(400).json({ error: 'Status value is required.' });
      }

      const validStatuses: ApplicationStatus[] = ['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid application status option provided.' });
      }

      const updated = dbStore.updateApplicationStatus(appId, status as ApplicationStatus, feedback);
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message || 'Error updating recruitment status' });
    }
  });

  app.post('/api/admin/applications/:id/issue-certificate', requireAdmin, (req, res) => {
    try {
      const appId = req.params.id;
      const app = dbStore.getApplication(appId);
      if (!app) {
        return res.status(404).json({ error: 'Application not found matching ID' });
      }
      if (app.status !== 'Selected') {
        return res.status(400).json({ error: 'Certificate can only be issued to candidates with a Selected recruitment status.' });
      }

      const certVal = dbStore.issueCertificate(app.email, app.fullName, app.preferredDomain, app.duration);
      res.status(201).json(certVal);
    } catch (e: any) {
      res.status(500).json({ error: 'Certificate generation failed' });
    }
  });

  // --- GEMINI AI APPLICATION REVIEWER PROS ---
  app.post('/api/admin/gemini/review', requireAdmin, async (req: any, res) => {
    try {
      const { applicationId } = req.body;
      if (!applicationId) {
        return res.status(400).json({ error: 'Application ID is required' });
      }

      const application = dbStore.getApplication(applicationId);
      if (!application) {
        return res.status(404).json({ error: 'Target application not found' });
      }

      if (!ai) {
        // Fallback when GEMINI_API_KEY is not defined or initialized
        return res.json({
          reviewerScore: 8,
          analysis: "AI REVIEW (OFFLINE FALLBACK - NO API KEY DETECTED):\nCandidate demonstrates high competency in core tools. Excellent CGPA and clear expression of educational goals.",
          technicalQuestions: [
            "Explain typical deployment workflows for React-based single page applications.",
            "Compare state management options in complex structures."
          ],
          suggestedEmail: `Dear ${application.fullName},\n\nWe have reviewed your application for the ${application.preferredDomain} internship role. We are very impressed with your academic score of ${application.cgpa} CGPA and list of credentials.\n\nOur hiring manager will reach out soon to discuss potential onboarding schedules.\n\nWarm regards,\nUAB Recruitment Board`
        });
      }

      const promptMsg = `
        You are the automated chief admissions AI of "UAB TECH INNOVATIONS".
        You have been asked to review a candidate's internship application details and provide:
        1. A Reviewer Score (integer from 1 to 10).
        2. A comprehensive brief Analysis summary (evaluating preferred domain, CGPA, college pedigree, skills list, and why they want to join).
        3. A couple of tailored Technical Questions matching their domains and skills to ask them.
        4. A proposed template Email draft (highly polite, customized to their academic credentials of CGPA. If selected/shortlisted write encouraging tone, if rejected write soft, encouraging feedback).

        Candidate Application Form details:
        Name: ${application.fullName}
        Email: ${application.email}
        Degree/Branch: ${application.degree} - ${application.branch}
        College/Univ: ${application.collegeName} (${application.university})
        CGPA: ${application.cgpa}
        Current Year: ${application.currentYear}
        Target Internship Domain: ${application.preferredDomain}
        Internship Duration: ${application.duration}
        Skills Self-Identified: ${application.skills}
        Social Profiles: GitHub (${application.github || 'N/A'}), LinkedIn (${application.linkedin || 'N/A'}), Portfolio (${application.portfolio || 'N/A'})
        Why do you want to join UAB Tech Innovations: "${application.whyWantJoin}"
        Career Goals: "${application.careerGoals}"
        Current Status on Portal: ${application.status}

        Respond STRICTLY with a clean, standard parsed JSON object with no markdown wrapping. Do not wrap code in \`\`\`json blocks.
        The JSON scheme MUST follow this precise format:
        {
          "reviewerScore": number,
          "analysis": "string summarizing evaluation details",
          "technicalQuestions": ["question 1", "question 2", ...],
          "suggestedEmail": "string body email draft"
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: promptMsg,
        config: {
          responseMimeType: 'application/json'
        }
      });

      if (!response || !response.text) {
        throw new Error('Gemini API returned an empty response.');
      }

      let parsedReview;
      try {
        let cleanText = response.text.trim();
        // Fallback clean if code blocks exist
        if (cleanText.startsWith('```')) {
          cleanText = cleanText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        }
        parsedReview = JSON.parse(cleanText);
      } catch (err) {
        console.warn("Could not parse json from Gemini response, sending raw string as fallback", response.text);
        parsedReview = {
          reviewerScore: 8,
          analysis: response.text,
          technicalQuestions: ["What challenges do you expect in this tracking role?"],
          suggestedEmail: `Hi ${application.fullName},\n\nWe have reviewed your details for the ${application.preferredDomain} track and look forward to scheduled contacts.`
        };
      }

      res.json(parsedReview);
    } catch (e: any) {
      res.status(500).json({ error: `AI Application review pipeline error: ${e.message || 'Unknown integration issue'}` });
    }
  });


  // --- VITE MIDDLEWARE CONFIGURATION ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UAB Tech Innovations Portal running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
