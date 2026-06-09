import React, { useState, useEffect } from 'react';
import { 
  Building, LogIn, LogOut, LayoutDashboard, Award, GraduationCap, 
  Menu, X, Sun, Moon, Sparkles, Key, Mail, Lock, UserPlus, FileText, CheckCircle2, ChevronRight, Phone, MessageSquare, AlertCircle
} from 'lucide-react';

// Sub Components
import LandingPage from './components/LandingPage';
import ApplicationForm from './components/ApplicationForm';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import VerifyCertificate from './components/VerifyCertificate';

import { DomainInfo } from './types';

export default function App() {
  // Navigation states: 'home' | 'apply' | 'student-dashboard' | 'admin-dashboard' | 'verify' | 'login' | 'register'
  const [activeTab, setActiveTab] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  
  // Domains static state cached
  const [domains, setDomains] = useState<DomainInfo[]>([]);
  const [selectedDomainForForm, setSelectedDomainForForm] = useState('');

  // Authentication states
  const [user, setUser] = useState<{ email: string; fullName: string; role: 'student' | 'admin' } | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  // Initialize and check persistent states
  useEffect(() => {
    // Look for domains
    fetch('/api/domains')
      .then(res => res.json())
      .then(data => setDomains(data))
      .catch(e => console.error("Error loading domains profile", e));

    // Restore login session
    const savedToken = localStorage.getItem('uab_auth_token');
    const savedUser = localStorage.getItem('uab_auth_user');
    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.clear();
      }
    }

    // Default theme based on current hour, let's make it eyesafe dynamic
    setDarkMode(true); // Defaulting to the brand-new premium Frosted Glass Dark Design
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('uab_auth_token');
    localStorage.removeItem('uab_auth_user');
    setUser(null);
    setActiveTab('home');
    setAuthEmail('');
    setAuthPassword('');
    setAuthName('');
    setAuthError('');
    setAuthSuccess('');
  };

  const handleAuthSubmit = async (e: React.FormEvent, type: 'login' | 'register') => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setIsSubmittingAuth(true);

    try {
      const endpoint = type === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = type === 'login' 
        ? { email: authEmail, password: authPassword }
        : { email: authEmail, fullName: authName, password: authPassword };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication error.');
      }

      // Save Token
      localStorage.setItem('uab_auth_token', data.token);
      localStorage.setItem('uab_auth_user', JSON.stringify(data.user));
      setUser(data.user);

      setAuthSuccess(type === 'login' ? 'Successfully logged in!' : 'Account registered successfully!');
      setTimeout(() => {
        if (data.user.role === 'admin') {
          setActiveTab('admin-dashboard');
        } else {
          setActiveTab('student-dashboard');
        }
        setAuthEmail('');
        setAuthPassword('');
        setAuthName('');
        setAuthError('');
      }, 500);

    } catch (err: any) {
      setAuthError(err.message || 'System verification failed.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const syncUserSession = () => {
    const savedUser = localStorage.getItem('uab_auth_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  };

  const triggerSelectApply = (domainTitle?: string) => {
    if (domainTitle) {
      setSelectedDomainForForm(domainTitle);
    } else {
      setSelectedDomainForForm('');
    }
    setActiveTab('apply');
  };

  return (
    <div className={`min-h-screen flex flex-col justify-between font-sans mesh-bg text-slate-150`}>
      
      {/* 1. HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 z-50 glass-header shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Logo Brand Layout with Custom UAB Shield Crest */}
          <button 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <svg viewBox="0 0 120 120" className="w-11 h-11 group-hover:scale-105 duration-200 drop-shadow-md shrink-0" xmlns="http://www.w3.org/2000/svg">
              {/* UAB Collegiate Shield Crest */}
              <defs>
                <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              {/* Shield Base */}
              <path d="M 20,20 C 20,20 60,10 100,20 C 100,65 80,95 60,110 C 40,95 20,65 20,20 Z" fill="url(#shieldGrad)" stroke="#ffffff" strokeWidth="4.5" strokeLinejoin="round" />
              {/* Gold inner accent path */}
              <path d="M 30,26 C 30,26 60,18 90,26 C 90,58 75,85 60,98 C 45,85 30,58 30,26 Z" fill="none" stroke="#fed7aa" strokeWidth="1.5" opacity="0.6" />
              {/* Bold UAB Serif typography in white */}
              <text x="60" y="66" fill="#ffffff" fontSize="28" fontWeight="900" fontFamily="'Space Grotesk', system-ui, sans-serif" textAnchor="middle" dominantBaseline="middle" letterSpacing="-0.5">UAB</text>
              {/* Academic achievement star at bottom */}
              <polygon points="60,82 63,88 70,88 65,92 67,98 60,94 53,98 55,92 50,88 57,88" fill="#ffffff" />
            </svg>
            <div>
              <span id="header-brand-title" className="block text-base font-black uppercase tracking-wider text-orange-950">UAB TECH</span>
              <span className="block text-[10px] uppercase font-mono tracking-wider text-orange-600 font-extrabold">Innovations</span>
            </div>
          </button>

          {/* Desktop Nav Rail */}
          <nav className="hidden md:flex items-center gap-1">
            <button 
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-lg text-sm font-extrabold transition cursor-pointer border ${
                activeTab === 'home' 
                  ? 'text-orange-900 bg-orange-50 border-orange-200' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Explore Domains
            </button>
            
            <button 
              onClick={() => setActiveTab('verify')}
              className={`px-4 py-2 rounded-lg text-sm font-extrabold transition cursor-pointer border ${
                activeTab === 'verify' 
                  ? 'text-orange-900 bg-orange-50 border-orange-200' 
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              Verify Credentials
            </button>

            {user && user.role === 'student' && (
              <button 
                onClick={() => setActiveTab('student-dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-extrabold transition cursor-pointer border ${
                  activeTab === 'student-dashboard' 
                    ? 'text-orange-900 bg-orange-50 border-orange-200' 
                    : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Student Panel
              </button>
            )}

            {user && user.role === 'admin' && (
              <button 
                onClick={() => setActiveTab('admin-dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-extrabold transition cursor-pointer border ${
                  activeTab === 'admin-dashboard' 
                    ? 'text-orange-900 bg-orange-50 border-orange-200' 
                    : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                Admin Panel
              </button>
            )}
          </nav>

          {/* User Signin / Settings controls */}
          <div className="hidden md:flex items-center gap-3">
            <div className="text-xs px-3 py-1.5 rounded-lg border border-orange-200/60 bg-orange-50 font-mono text-orange-700 font-bold uppercase tracking-wider">
              UAB Portal UI
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 max-w-[120px] truncate">
                  Hi, <span className="font-extrabold text-orange-600">{user.fullName.split(' ')[0]}</span>
                </span>
                <button 
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-700 px-3 py-2 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button 
                  onClick={() => { setActiveTab('login'); setAuthError(''); }}
                  className="px-4 py-2 glass-btn-interactive text-slate-800 font-bold text-xs rounded-lg cursor-pointer"
                >
                  Student Sign In
                </button>
                <button 
                  onClick={() => { setActiveTab('apply'); setSelectedDomainForForm(''); setAuthError(''); }}
                  className="px-4 py-2 royal-gradient hover:opacity-90 text-white font-extrabold text-xs rounded-lg shadow-sm shadow-orange-500/10 hover:shadow-orange-500/20 transition cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}
            
            {/* Quick pre-login visual shortcuts helper for testing */}
            {!user && (
              <button
                onClick={() => {
                  setAuthEmail('admin@uabtech.com');
                  setAuthPassword('admin123');
                  setActiveTab('login');
                  setAuthError('Quick Demo Auto-Fill: Admin authorization ready.');
                }}
                className="text-[9px] font-mono font-bold uppercase py-1.5 px-2.5 border border-emerald-500/40 text-emerald-600 hover:bg-emerald-50 rounded-lg text-center cursor-pointer transition animate-pulse"
              >
                Demo Admin
              </button>
            )}
          </div>

          {/* Mobile responsive toggle */}
          <div className="flex md:hidden gap-2">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-white/10 text-slate-200 cursor-pointer hover:bg-white/5"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile menu overlays */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 glass p-4 space-y-3">
            <nav className="flex flex-col gap-2">
              <button 
                onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
                className="text-left p-2.5 rounded-lg text-sm font-bold text-slate-200 hover:bg-white/5"
              >
                Explore Tracks
              </button>
              <button 
                onClick={() => { setActiveTab('verify'); setMobileMenuOpen(false); }}
                className="text-left p-2.5 rounded-lg text-sm font-bold text-slate-200 hover:bg-white/5"
              >
                Verify Credentials
              </button>
              {user && (
                <button 
                  onClick={() => { setActiveTab(user.role === 'admin' ? 'admin-dashboard' : 'student-dashboard'); setMobileMenuOpen(false); }}
                  className="text-left p-2.5 rounded-lg text-sm font-bold text-slate-200 hover:bg-white/5"
                >
                  Dashboard ({user.role === 'admin' ? 'Admin' : 'Student'})
                </button>
              )}
            </nav>

            <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
              {user ? (
                <div className="space-y-2">
                  <div className="text-xs text-slate-400 font-bold px-2">Signed in: {user.fullName}</div>
                  <button 
                    onClick={() => { handleSignOut(); setMobileMenuOpen(false); }}
                    className="w-full text-left p-2.5 rounded-lg text-sm font-bold text-rose-400 hover:bg-rose-950/20"
                  >
                    Logout Session
                  </button>
                </div>
              ) : (
                <>
                  <button 
                    onClick={() => { setActiveTab('login'); setMobileMenuOpen(false); setAuthError(''); }}
                    className="w-full text-center py-2 glass rounded-lg font-bold text-xs text-slate-700"
                  >
                    Student Login
                  </button>
                  <button 
                    onClick={() => { setActiveTab('apply'); setSelectedDomainForForm(''); setMobileMenuOpen(false); setAuthError(''); }}
                    className="w-full text-center py-2 royal-gradient rounded-lg text-white font-extrabold text-xs"
                  >
                    Register Student
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. BODY CONTENT ROUTER CONTROLS */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        
        {/* TAB 2.A: HOME LANDING PAGE */}
        {activeTab === 'home' && (
          <LandingPage 
            domains={domains}
            onApplyClick={triggerSelectApply}
            onNavigate={(tab) => { setActiveTab(tab); setAuthError(''); }}
            isAuthenticated={!!user}
          />
        )}

        {/* TAB 2.B: VERIFICATION PUBLIC VIEW */}
        {activeTab === 'verify' && (
          <VerifyCertificate />
        )}

        {/* TAB 2.C: APPLICATIONS FORM VIEW */}
        {activeTab === 'apply' && (
          <ApplicationForm 
            user={user}
            domains={domains}
            preselectedDomain={selectedDomainForForm}
            onSubmitSuccess={() => {
              syncUserSession();
              setActiveTab('student-dashboard');
            }}
          />
        )}

        {/* TAB 2.D: SECURE STUDENT INSIGHTS PANEL */}
        {activeTab === 'student-dashboard' && user && (
          <StudentDashboard 
            user={user}
            onRefreshUser={syncUserSession}
          />
        )}

        {/* TAB 2.E: SECURE ADMINISTRATIVE PANEL */}
        {activeTab === 'admin-dashboard' && user && user.role === 'admin' && (
          <AdminDashboard 
            domains={domains}
            onSignOut={handleSignOut}
          />
        )}

        {/* EMBEDDED DYNAMIC LOGIN & REGISTRATION OVERLAYS */}
        {(activeTab === 'login' || activeTab === 'register') && (
          <div className="max-w-md mx-auto py-10 px-4">
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 shadow-2xl space-y-6">
              
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 rounded-full bg-orange-50 dark:bg-zinc-850 text-orange-600">
                  <Building className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  {activeTab === 'login' ? 'Authentication Required' : 'Enroll Student Portfolio'}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeTab === 'login' ? 'Log in to manage applications and certifications.' : 'Create an index folder to submit documents.'}
                </p>
              </div>

              {authError && (
                <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-850 dark:text-rose-300 border border-rose-100 dark:border-rose-900 text-xs flex gap-2 items-center leading-relaxed">
                  <AlertCircle className="w-5 h-5 flex-none text-rose-500" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccess && (
                <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900 text-xs flex gap-2 items-center">
                  <CheckCircle2 className="w-5 h-5 flex-none" />
                  <span>{authSuccess}</span>
                </div>
              )}

              <form onSubmit={(e) => handleAuthSubmit(e, activeTab as 'login' | 'register')} className="space-y-4">
                
                {activeTab === 'register' && (
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Full Name</label>
                    <input 
                      type="text" 
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Arjun Mehta"
                      required
                      className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                      type="email" 
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="e.g. math.arjun@gmail.com"
                      required
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1.5">Passcode Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                      type="password" 
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full py-2.5 px-4 rounded-xl royal-gradient text-white font-extrabold text-xs shadow-md disabled:bg-slate-400 pointer cursor-pointer"
                >
                  {isSubmittingAuth ? 'Processing registry auth...' : activeTab === 'login' ? 'Let me inside dashboard' : 'Submit student registration'}
                </button>
              </form>

              {/* Demo auto-fill helpers shown on Login */}
              {activeTab === 'login' ? (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 space-y-3">
                  <div className="text-[9px] uppercase font-mono tracking-widest font-extrabold text-slate-400 text-center">Demo Quick Authorization Keys</div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div 
                      onClick={() => {
                        setAuthEmail('admin@uabtech.com');
                        setAuthPassword('admin123');
                        setAuthError('Quick-Key Preloaded: Chief Admin Profile.');
                      }}
                      className="p-1 px-2 border border-slate-200 hover:border-emerald-500 rounded bg-white dark:bg-slate-900 cursor-pointer text-center select-none"
                    >
                      <div className="font-bold text-slate-900 dark:text-slate-200">Admin Account</div>
                      <div className="text-slate-405 font-mono">pwd: admin123</div>
                    </div>

                    <div 
                      onClick={() => {
                        setAuthEmail('arjun.mehta@university.edu');
                        setAuthPassword('student123');
                        setAuthError('Quick-Key Preloaded: Selected Candidate Arjun.');
                      }}
                      className="p-1 px-2 border border-slate-200 hover:border-orange-500 rounded bg-white dark:bg-slate-900 cursor-pointer text-center select-none"
                    >
                      <div className="font-bold text-slate-900 dark:text-slate-200">Student Account</div>
                      <div className="text-slate-405 font-mono">pwd: student123</div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Toggle option links */}
              <div className="text-center pt-2 border-t border-slate-50 dark:border-slate-800 text-xs">
                {activeTab === 'login' ? (
                  <p className="text-slate-500">
                    Seek enrollment folder? <span onClick={() => { setActiveTab('apply'); setSelectedDomainForForm(''); setAuthError(''); }} className="text-orange-600 font-bold underline cursor-pointer">Register profile</span>
                  </p>
                ) : (
                  <p className="text-slate-500">
                    Already registered? <span onClick={() => { setActiveTab('login'); setAuthError(''); }} className="text-orange-600 font-bold underline cursor-pointer">Sign in</span>
                  </p>
                )}
              </div>

            </div>
          </div>
        )}

      </main>

      {/* 3. PREMIUM FOOTER DESIGN DETAILS */}
      <footer className="mt-20 bg-[#161614] text-[#a1a19a] border-t border-[#6a6a60]/15 pt-16 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-[#6a6a60]/15">
          
          {/* Col 1 Brand detail */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-accent text-white flex items-center justify-center font-bold">U</div>
              <h4 className="font-bold text-lg uppercase tracking-widest text-[#f7f7f2] font-display">UAB TECH</h4>
            </div>
            <p className="text-xs text-[#a1a19a] leading-relaxed font-normal">
              Innovate • Inspire • Impact. Pioneering expert enterprise digital solutions and technical intake cohorts globally.
            </p>
            <div className="text-xs font-bold text-brand-accent">
              Contact Desk: +91 7981422156
            </div>
          </div>

          {/* Col 2 Explore directions */}
          <div className="space-y-4">
            <h5 className="font-bold text-xs uppercase tracking-widest text-[#f7f7f2]">Quick Portal Directs</h5>
            <ul className="space-y-2 text-xs text-[#a1a19a]">
              <li>
                <button onClick={() => setActiveTab('home')} className="hover:text-brand-accent transition cursor-pointer text-left font-medium">Explore Cohorts</button>
              </li>
              <li>
                <button onClick={() => setActiveTab('verify')} className="hover:text-brand-accent transition cursor-pointer text-left font-medium">Verify Internship Certificate</button>
              </li>
              <li>
                <button onClick={() => {
                  setAuthEmail('admin@uabtech.com');
                  setAuthPassword('admin123');
                  setActiveTab('login');
                  setAuthError('Quick Demo Auto-Fill: Admin authorized.');
                }} className="hover:text-brand-accent text-emerald-400 hover:underline transition cursor-pointer text-left text-xs font-bold">Secured Admin Console</button>
              </li>
            </ul>
          </div>

          {/* Col 3 Professional features listed */}
          <div className="space-y-4">
            <h5 className="font-bold text-xs uppercase tracking-widest text-[#f7f7f2]">Intake Domains</h5>
            <ul className="grid grid-cols-2 gap-2 text-[10px] text-[#a1a19a] leading-snug">
              <li className="font-medium hover:text-brand-accent transition cursor-default">Data Science</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Machine Learning & AI</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Web Development</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">UI/UX Engineering</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Cyber Security</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Cloud Computing</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Mobile App Dev</li>
              <li className="font-medium hover:text-brand-accent transition cursor-default">Blockchain Technology</li>
            </ul>
          </div>

          {/* Col 4 Contacts specifics */}
          <div className="space-y-4">
            <h5 className="font-bold text-xs uppercase tracking-widest text-[#f7f7f2]">Admissions Desk</h5>
            <p className="text-xs text-[#a1a19a] leading-relaxed font-light">
              UAB Labs Tech Cluster, Sector 62, Noida, NCR India.<br />
              Emergency Help: adm.support@uabtech.com
            </p>
          </div>

        </div>

        {/* Corporate copyright details bottom */}
        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-[#6a6a60] font-medium">
          <div>
            © {new Date().getFullYear()} UAB Tech Innovations. All Corporate Rights Reserved.
          </div>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-brand-accent transition">Corporate Terms</span>
            <span className="cursor-pointer hover:text-brand-accent transition">Registry Safety Statement</span>
            <span className="cursor-pointer hover:text-brand-accent transition">Admissions Hardening</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
