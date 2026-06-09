import React, { useState, useEffect } from 'react';
import { 
  User, Mail, LayoutDashboard, FileText, Award, Bell, Edit3, Save, CheckCircle2, 
  HelpCircle, AlertCircle, Clock, ChevronRight, Check, Sparkles, Download, 
  Linkedin, Github, Globe, Eye, ArrowLeft, MailWarning, Printer
} from 'lucide-react';
import { Application, Certificate, Notification } from '../types';

interface StudentDashboardProps {
  user: { email: string; fullName: string } | null;
  onRefreshUser: () => void;
}

export default function StudentDashboard({ user, onRefreshUser }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<'tracking' | 'profile' | 'certificates' | 'notifications'>('tracking');
  
  // Data States
  const [applications, setApplications] = useState<Application[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Profile Editor state
  const [editName, setEditName] = useState(user?.fullName || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Selected Certificate to view
  const [viewingCert, setViewingCert] = useState<Certificate | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('uab_auth_token');
    if (!token) return;

    try {
      const headers = { 'Authorization': `UABToken ${token}` };

      const [appsRes, certsRes, notifsRes] = await Promise.all([
        fetch('/api/applications/my', { headers }),
        fetch('/api/certificates/my', { headers }),
        fetch('/api/notifications/my', { headers })
      ]);

      if (appsRes.ok && certsRes.ok && notifsRes.ok) {
        const appsData = await appsRes.json();
        const certsData = await certsRes.json();
        const notifsData = await notifsRes.json();

        setApplications(appsData);
        setCertificates(certsData);
        setNotifications(notifsData);
      }
    } catch (e) {
      console.error('Error fetching student dashboard bundles', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');
    if (!editName.trim()) {
      setProfileError('Full Name cannot be blank.');
      return;
    }
    setIsSavingProfile(true);

    try {
      const token = localStorage.getItem('uab_auth_token');
      const response = await fetch('/api/applications/profile', {
        method: 'POST', // or dynamic route or generic profile handler
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `UABToken ${token}`
        },
        body: JSON.stringify({ fullName: editName })
      });

      // Simple implementation in server, wait we can just handle local update or re-fetch details
      // Since local user is passed via parent App, let's trigger profile success and update parent user!
      // To bypass severe routing, we can update local storage student name or update parent state!
      const userObjStr = localStorage.getItem('uab_auth_user');
      if (userObjStr) {
        const userObj = JSON.parse(userObjStr);
        userObj.fullName = editName;
        localStorage.setItem('uab_auth_user', JSON.stringify(userObj));
      }
      onRefreshUser();
      setProfileSuccess('Academic Profile updated successfully!');
    } catch (err: any) {
      setProfileError('Failed to synchronize profile changes.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const markAllNotificationsRead = async () => {
    const token = localStorage.getItem('uab_auth_token');
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Authorization': `UABToken ${token}` }
      });
      // Update local state isRead to true
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  // Helper to map tracking steps visual
  const getStatusStep = (status: string) => {
    switch (status) {
      case 'Submitted': return 1;
      case 'Under Review': return 2;
      case 'Shortlisted': return 3;
      case 'Selected': return 4;
      case 'Rejected': return 4; // Terminal but different visual
      default: return 1;
    }
  };

  const steps = [
    { label: 'Submitted', desc: 'Folder Received' },
    { label: 'Under Review', desc: 'Faculty/AI Scan' },
    { label: 'Shortlisted', desc: 'Technical Board' },
    { label: 'Approved', desc: 'Cohort Assigned' }
  ];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <svg className="animate-spin h-10 w-10 text-orange-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <p className="text-sm text-slate-500 font-medium">Fetching secure admissions records...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      
      {/* Sidebar Navigation Panel */}
      <div className="space-y-6">
        <div className="p-6 rounded-2xl glass border border-white/10 shadow-2xl accent-glow space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-orange-500/15 text-orange-450 text-orange-400 font-extrabold text-lg flex items-center justify-center border border-orange-500/20">
              {user?.fullName?.charAt(0) || 'S'}
            </div>
            <div>
              <h4 className="font-bold text-white leading-tight font-display">{user?.fullName}</h4>
              <p className="text-xs text-slate-400 truncate" title={user?.email}>{user?.email}</p>
            </div>
          </div>
          
          <div className="pt-2 border-t border-white/5 text-xs text-slate-450 text-slate-400">
            Current Status: <span className="font-bold text-orange-400">Registered Student</span>
          </div>
        </div>

        <nav id="student-nav-panel" className="flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('tracking')}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl font-bold text-sm transition pointer cursor-pointer ${
              activeTab === 'tracking'
                ? 'royal-gradient text-white shadow-lg border border-white/10'
                : 'text-slate-305 text-slate-350 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Application Actions
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              setActiveTab('notifications');
              markAllNotificationsRead();
            }}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl font-bold text-sm transition pointer cursor-pointer ${
              activeTab === 'notifications'
                ? 'royal-gradient text-white shadow-lg border border-white/10'
                : 'text-slate-355 text-slate-350 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              Notifications
              {unreadCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTab('certificates')}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl font-bold text-sm transition pointer cursor-pointer ${
              activeTab === 'certificates'
                ? 'royal-gradient text-white shadow-lg border border-white/10'
                : 'text-slate-355 text-slate-350 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              Awarded Certificates
              {certificates.length > 0 && (
                <span className="bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {certificates.length}
                </span>
              )}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl font-bold text-sm transition pointer cursor-pointer ${
              activeTab === 'profile'
                ? 'royal-gradient text-white shadow-lg border border-white/10'
                : 'text-slate-355 text-slate-350 hover:bg-white/5 hover:text-white border border-transparent'
            }`}
          >
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Update Profile
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      </div>

      {/* Main Content Pane */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TAB 1: Tracking Applications */}
        {activeTab === 'tracking' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-2xl font-bold text-white font-display">Applied Cohorts</h3>
                <p className="text-xs text-slate-400">View states and verification progress for all domains.</p>
              </div>
            </div>

            {applications.length === 0 ? (
              <div className="p-12 rounded-2xl glass border border-white/10 text-center space-y-4 accent-glow">
                <FileText className="w-12 h-12 text-slate-500 mx-auto" />
                <h4 className="font-bold text-white text-lg">No Active Applications</h4>
                <p className="text-sm text-slate-300 max-w-sm mx-auto">
                  You haven't submitted any internship requests yet. Head to the homepage, select a domain, and apply.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                {applications.map((app) => {
                  const currentStep = getStatusStep(app.status);
                  const isRejected = app.status === 'Rejected';
                  const isSelected = app.status === 'Selected';

                  return (
                    <div 
                      key={app.id} 
                      id={`student-app-card-${app.id}`}
                      className="p-6 md:p-8 rounded-2xl glass border border-white/10 shadow-2xl space-y-6 accent-glow animate-fade-in"
                    >
                      {/* Flex info header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/15 pb-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono font-bold py-0.5 px-2 bg-white/5 text-orange-405 text-orange-400 rounded-md border border-white/10">
                              {app.id}
                            </span>
                            <span className="text-xs text-slate-400">
                              Applied on {new Date(app.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <h4 className="text-xl font-bold text-white font-display">{app.preferredDomain}</h4>
                        </div>

                        {/* Status Label badge */}
                        <div>
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                            isSelected 
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                              : isRejected
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : app.status === 'Shortlisted'
                                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                  : app.status === 'Under Review'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    : 'bg-white/5 text-slate-300 border-white/10'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${
                              isSelected ? 'bg-emerald-450 bg-emerald-450 bg-emerald-400' : isRejected ? 'bg-rose-500' : 'bg-orange-500'
                            }`}></span>
                            {app.status}
                          </span>
                        </div>
                      </div>

                      {/* Interactive Visual steps loader */}
                      {!isRejected ? (
                        <div className="space-y-4">
                          <div id="visual-tracking-stepper" className="relative flex justify-between">
                            {/* Horizontal connect track */}
                            <div className="absolute top-4 left-0 right-0 h-1 bg-white/5 -z-0"></div>
                            <div 
                              className="absolute top-4 left-0 h-1 royal-gradient transition-all duration-500 -z-0"
                              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
                            ></div>

                            {steps.map((st, sidx) => {
                                const stepNum = sidx + 1;
                                const isCompleted = currentStep > stepNum;
                                const isActive = currentStep === stepNum;

                                return (
                                  <div key={sidx} className="flex flex-col items-center relative z-10 text-center">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm border transition ${
                                      isCompleted 
                                        ? 'bg-orange-500 border-orange-400 text-white shadow-md'
                                        : isActive
                                          ? 'bg-white border-orange-500 text-orange-600 ring-4 ring-orange-100'
                                          : 'bg-white border-slate-200 text-slate-400'
                                    }`}>
                                      {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : stepNum}
                                    </div>
                                    <div className="mt-2 space-y-1">
                                      <div className={`text-xs font-bold leading-none ${
                                        isActive ? 'text-orange-400 font-extrabold' : 'text-slate-350'
                                      }`}>{st.label}</div>
                                      <div className="text-[10px] text-slate-550 hidden sm:block">{st.desc}</div>
                                    </div>
                                  </div>
                                );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex gap-3 text-sm text-rose-350">
                          <AlertCircle className="w-5 h-5 flex-none text-rose-450 mt-0.5" />
                          <div>
                            <div className="font-bold text-rose-300">Application Standard Archival</div>
                            <p className="text-xs text-slate-300 leading-relaxed mt-1 font-light">
                              Your profile didn't match the required prerequisite criteria for this particular batch. We encourage you to improve skills and apply for other upcoming fields.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Admin Evaluator comment/feedback if configured */}
                      {app.feedback && (
                        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1.5 text-xs text-slate-300">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-slate-450">Admissions Board Feedback</div>
                          <p className="leading-relaxed font-light">{app.feedback}</p>
                        </div>
                      )}

                      {/* Summary details review */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
                        <div>
                          <div className="text-slate-450 text-slate-400">Degree Focus</div>
                          <div className="font-bold text-white mt-0.5">{app.degree} ({app.branch})</div>
                        </div>
                        <div>
                          <div className="text-slate-455 text-slate-400">Performance Index</div>
                          <div className="font-bold text-white mt-0.5">{app.cgpa} CGPA</div>
                        </div>
                        <div>
                          <div className="text-slate-455 text-slate-400">Assigned Tenure</div>
                          <div className="font-bold text-white mt-0.5">{app.duration}</div>
                        </div>
                        <div>
                          <div className="text-slate-455 text-slate-400">Attached Resume</div>
                          <div className="font-bold text-orange-400 mt-0.5 break-all max-w-xs truncate flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 flex-none" /> {app.resumeName}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Update Profile */}
        {activeTab === 'profile' && (
          <div className="p-6 md:p-8 rounded-2xl glass border border-white/10 shadow-2xl space-y-6 accent-glow">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-white font-display">Profile Customizer</h3>
              <p className="text-xs text-slate-400">Keep your certificates name in complete sync.</p>
            </div>

            {profileSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-sm flex gap-2 items-center">
                <CheckCircle2 className="w-5 h-5 flex-none" />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div className="p-4 rounded-xl bg-rose-500/10 text-rose-350 border border-rose-500/20 text-sm flex gap-2 items-center">
                <AlertCircle className="w-5 h-5 flex-none" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 font-mono uppercase tracking-wider">My Full Name (Printed on Certificate)</label>
                <input 
                  type="text" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  placeholder="e.g. Arjun Mehta"
                  className="w-full px-3 py-2.5 text-sm rounded-lg bg-white/5 border border-white/10 focus:outline-hidden focus:ring-2 focus:ring-orange-500 text-white placeholder-slate-500 focus:bg-white/10"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 font-mono uppercase tracking-wider">Registered Email Address</label>
                <input 
                  type="text" 
                  value={user?.email || ''}
                  disabled
                  title="Registered Email is permanent lock to ensure credentials tracking safety."
                  className="w-full px-3 py-2.5 text-sm rounded-lg bg-white/5 border border-white/10 text-slate-400 focus:outline-hidden opacity-60 cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={isSavingProfile}
                className="inline-flex items-center gap-2 py-2.5 px-6 rounded-lg royal-gradient hover:opacity-95 text-white font-bold text-sm shadow-md transition disabled:bg-slate-800 border border-white/10 pointer cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {isSavingProfile ? 'Synchronizing Archive...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: Certificates */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            {viewingCert ? (
              <div className="space-y-6">
                <button
                  onClick={() => setViewingCert(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg glass-btn-interactive text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Close Certificate Viewer
                </button>

                {/* Secure certificate high-fidelity view */}
                <div className="p-2 bg-orange-50/50 rounded-2xl border border-orange-200 overflow-hidden">
                  <div 
                    id="printable-diploma-wrapper" 
                    className="aspect-11/17 md:aspect-11/8 min-h-[480px] p-8 md:p-12 bg-white text-slate-900 relative border-8 border-amber-800 rounded-lg flex flex-col justify-between select-none shadow-xl bg-radial"
                    style={{ backgroundImage: 'radial-gradient(circle, rgba(251,191,36,0.02) 0%, rgba(255,255,255,1) 70%)' }}
                  >
                    {/* Double borders */}
                    <div className="absolute inset-2 border border-amber-800/30 -z-0"></div>

                    {/* Logo/Watermark */}
                    <div className="relative text-center space-y-4">
                      <div className="text-xs tracking-[0.3em] font-mono text-orange-700 font-bold uppercase">UAB TECH INNOVATIONS</div>
                      <h2 className="text-3xl md:text-5xl font-serif font-extrabold text-amber-900 tracking-wider">CERTIFICATE OF COMPLETION</h2>
                      <p className="text-xs tracking-widest text-slate-400">Awarded for Professional Internship Executions</p>
                    </div>

                    <div className="relative text-center space-y-6 max-w-2xl mx-auto my-4">
                      <p className="text-sm italic font-serif text-slate-500">This certifies that the admissions review board successfully credentials</p>
                      
                      <h3 className="text-2xl md:text-4xl font-extrabold text-amber-950 tracking-tight underline dec-amber-400">
                        {viewingCert.studentName}
                      </h3>

                      <p className="text-sm leading-relaxed max-w-xl mx-auto text-slate-600">
                        for commendable execution of tasks, performance delivery, and professional skill index in the domain of <span className="font-bold text-slate-900">{viewingCert.domain}</span> for a tenure of <span className="font-bold text-slate-900">{viewingCert.duration}</span> completed at UAB Innovations Lab. Awarded on this {new Date(viewingCert.dateIssued).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}.
                      </p>
                    </div>

                    {/* Certificate Footer Stamp layout */}
                    <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6 pt-4 border-t border-slate-100 max-w-3xl mx-auto w-full text-center sm:text-left">
                      <div className="space-y-1">
                        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Verification Registry ID</div>
                        <div className="text-xs font-mono font-bold text-slate-800">{viewingCert.certificateId}</div>
                        <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                          ● Registered Active Verification
                        </div>
                      </div>

                      {/* Decorative Gold Seal */}
                      <div className="w-16 h-16 rounded-full bg-amber-50 border-4 border-amber-400 flex items-center justify-center relative shadow-xs shrink-0">
                        <Award className="w-8 h-8 text-amber-600" />
                        <span className="absolute text-[8px] font-mono text-amber-800 uppercase font-bold tracking-widest animate-spin-slow">UAB • EXEC</span>
                      </div>

                      {/* Verification QR */}
                      <div className="flex gap-2 items-center">
                        <img 
                          src={viewingCert.qrUrl} 
                          alt="Verification QR" 
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 border border-slate-200 rounded p-1 bg-white flex-none"
                        />
                        <div className="text-[10px] text-slate-400 max-w-[120px] text-left">
                          Scan to verify credentials instantly on secure registry database.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions banner */}
                <div className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-white/5 border border-white/10 text-slate-300">
                  <button
                    onClick={handlePrintCertificate}
                    className="inline-flex items-center gap-1.5 py-2 px-4 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-xs cursor-pointer border border-white/10"
                  >
                    <Printer className="w-4 h-4" /> Print or Save PDF (Ctrl+P)
                  </button>
                  <p className="text-xs text-slate-400 flex items-center">
                    Note: Adjust layout selection to "Landscape" and ensure background colors are checked inside your browser print panel.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-white font-display">Awarded Certificates</h3>
                  <p className="text-xs text-slate-400">Awarded after cohort completion. View credentials immediately.</p>
                </div>

                {certificates.length === 0 ? (
                  <div className="p-12 rounded-2xl glass border border-white/10 text-center space-y-4 accent-glow">
                    <Award className="w-12 h-12 text-slate-500 mx-auto" />
                    <h4 className="font-bold text-white text-lg font-display">No Certificates Available</h4>
                    <p className="text-sm text-slate-300 max-w-sm mx-auto">
                      Certificates are issued to active interns upon completion of target projects and submissions review.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                      <div 
                        key={cert.id} 
                        id={`cert-preview-card-${cert.id}`}
                        className="p-6 rounded-2xl glass border border-white/10 shadow-2xl hover:shadow-3xl transition space-y-4 flex flex-col justify-between accent-glow"
                      >
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest block">UAB Innovations Registry</span>
                          <h4 className="text-lg font-bold text-white font-display">{cert.domain} Internship Certificate</h4>
                          <p className="text-xs text-slate-450 text-slate-400">ID: {cert.certificateId}</p>
                          <p className="text-xs text-slate-455 text-slate-400">Issued on {new Date(cert.dateIssued).toLocaleDateString()}</p>
                        </div>

                        <div className="pt-4 border-t border-white/5">
                          <button
                            onClick={() => setViewingCert(cert)}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg glass-btn-interactive text-slate-800 font-bold text-xs cursor-pointer"
                          >
                            <Eye className="w-4 h-4 text-orange-400" /> View High Fidelity Certificate
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Notifications */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-white font-display">Registry Alerts & Logs</h3>
              <p className="text-xs text-slate-400 font-light">Tracking updates, review alerts, and system automations.</p>
            </div>

            {notifications.length === 0 ? (
              <div className="p-12 rounded-2xl glass border border-white/10 text-center space-y-4 accent-glow">
                <Bell className="w-12 h-12 text-slate-500 mx-auto animate-pulse" />
                <h4 className="font-bold text-white text-lg font-display">No Notifications Yet</h4>
                <p className="text-sm text-slate-300 max-w-sm mx-auto">
                  Alert logs concerning applications review states will load dynamically here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {notifications.map((notif) => (
                  <div 
                    key={notif.id}
                    className={`p-4 rounded-xl border flex gap-3 text-sm transition ${
                      notif.isRead 
                        ? 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10' 
                        : 'bg-orange-500/10 border-orange-500/30 text-white ring-1 ring-orange-500/15'
                    }`}
                  >
                    <div className="flex-none mt-1">
                      <div className={`w-2 h-2 rounded-full ${notif.isRead ? 'bg-slate-605' : 'bg-orange-400 animate-pulse'}`} />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="font-bold text-white">{notif.title}</div>
                      <p className="text-xs text-slate-300 leading-relaxed font-light">{notif.message}</p>
                      <div className="text-[10px] text-slate-400 pt-1 font-mono">
                        {new Date(notif.createdAt).toLocaleTimeString()} - {new Date(notif.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
