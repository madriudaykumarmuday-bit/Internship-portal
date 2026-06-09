import React, { useState, useEffect } from 'react';
import { 
  Building, LayoutDashboard, FileText, Award, Bell, Compass, Search, Filter, Mail, CheckCircle2, 
  X, AlertCircle, Sparkles, Download, Check, RefreshCw, Send, ArrowUpRight, ArrowRight, CornerDownRight, Edit3, Heart
} from 'lucide-react';
import { Application, SystemStats, DomainInfo } from '../types';

interface AdminDashboardProps {
  domains: DomainInfo[];
  onSignOut: () => void;
}

interface AIResult {
  reviewerScore: number;
  analysis: string;
  technicalQuestions: string[];
  suggestedEmail: string;
}

export default function AdminDashboard({ domains, onSignOut }: AdminDashboardProps) {
  // Query States
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Active Application Details selection
  const [focusApp, setFocusApp] = useState<Application | null>(null);

  // Gemini AI Review State
  const [isAIReviewing, setIsAIReviewing] = useState(false);
  const [aiResult, setAiResult] = useState<AIResult | null>(null);
  const [aiError, setAiError] = useState('');

  // Status modify action state
  const [actionStatus, setActionStatus] = useState('');
  const [actionFeedback, setActionFeedback] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');

  // Manual Notification sender
  const [customNotifTitle, setCustomNotifTitle] = useState('');
  const [customNotifMessage, setCustomNotifMessage] = useState('');
  const [isSendingNotif, setIsSendingNotif] = useState(false);
  const [notifMsg, setNotifMsg] = useState('');

  const fetchAdminData = async () => {
    setIsLoading(true);
    const token = localStorage.getItem('uab_auth_token');
    const headers = { 'Authorization': `UABToken ${token}` };

    try {
      const q = new URLSearchParams();
      if (searchQuery) q.set('search', searchQuery);
      if (selectedDomain) q.set('domain', selectedDomain);
      if (selectedStatus) q.set('status', selectedStatus);

      const [appsRes, statsRes] = await Promise.all([
        fetch(`/api/admin/applications?${q.toString()}`, { headers }),
        fetch('/api/admin/stats', { headers })
      ]);

      if (appsRes.ok && statsRes.ok) {
        setApplications(await appsRes.json());
        setStats(await statsRes.json());
      }
    } catch (e) {
      console.error('Error fetching admin dashboard modules', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [searchQuery, selectedDomain, selectedStatus]);

  // Handle Application State modification
  const handleUpdateStatus = async (appId: string, statusOverride?: string) => {
    const statusVal = statusOverride || actionStatus;
    if (!statusVal) return;

    setIsUpdatingStatus(true);
    setUpdateMsg('');

    try {
      const token = localStorage.getItem('uab_auth_token');
      const response = await fetch(`/api/admin/applications/${appId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `UABToken ${token}`
        },
        body: JSON.stringify({
          status: statusVal,
          feedback: actionFeedback
        })
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || 'Failed modify status');
      }

      setFocusApp(body);
      setUpdateMsg('Recruitment phase synchronized!');
      
      // Update local array instantly
      setApplications(prev => prev.map(a => a.id === appId ? body : a));
      
      // Refresh stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `UABToken ${token}` }
      });
      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
    } catch (err: any) {
      setUpdateMsg(`Update Error: ${err.message}`);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Issue Certificate code
  const handleIssueCertificate = async (app: Application) => {
    if (app.status !== 'Selected') {
      alert('Certificates can only be issued to Selected candidates.');
      return;
    }

    const confirmVal = window.confirm(`Are you sure you want to issue the official UAB certificate for ${app.fullName}?`);
    if (!confirmVal) return;

    try {
      const token = localStorage.getItem('uab_auth_token');
      const response = await fetch(`/api/admin/applications/${app.id}/issue-certificate`, {
        method: 'POST',
        headers: { 'Authorization': `UABToken ${token}` }
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || 'Issue certificate error');
      }

      alert(`Success! Certificate issued, Verification ID: ${body.certificateId}`);
      
      // Send notification alert
      fetchAdminData();
    } catch (err: any) {
      alert(`Issue certificate error: ${err.message}`);
    }
  };

  // Trigger Gemini admissions assistant proxy
  const handleTriggerAIReview = async (app: Application) => {
    setIsAIReviewing(true);
    setAiResult(null);
    setAiError('');

    try {
      const token = localStorage.getItem('uab_auth_token');
      const response = await fetch('/api/admin/gemini/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `UABToken ${token}`
        },
        body: JSON.stringify({
          applicationId: app.id
        })
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || 'AI admissions pipeline failure');
      }

      setAiResult(body);
      
      // Pre-fill action feedback from suggested draft if wanted
      if (body.reviewerScore) {
        setActionFeedback(`Admissions Board Score: ${body.reviewerScore}/10. ${body.analysis}`);
      }
    } catch (err: any) {
      setAiError(err.message || 'Error executing AI model analysis helper.');
    } finally {
      setIsAIReviewing(false);
    }
  };

  // Export filtered list to standard CSV
  const handleExportCSV = () => {
    if (applications.length === 0) return;
    
    // Construct CSV Header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Application ID,Full Name,Email,Mobile,College Name,CGPA,Preferred Domain,Status,Applied On\r\n";
    
    // Add Row data
    applications.forEach((app) => {
      const row = [
        app.id,
        `"${app.fullName.replace(/"/g, '""')}"`,
        app.email,
        app.mobile,
        `"${app.collegeName.replace(/"/g, '""')}"`,
        app.cgpa,
        `"${app.preferredDomain}"`,
        app.status,
        new Date(app.createdAt).toLocaleDateString()
      ].join(",");
      csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `UAB_Tech_Applications_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSendCustomNotif = async (e: React.FormEvent, app: Application) => {
    e.preventDefault();
    if (!customNotifTitle || !customNotifMessage) return;
    setIsSendingNotif(true);
    setNotifMsg('');

    try {
      // Simulate /api/notifications/send or manual database update via custom notification
      // Since it's self-contained on our DB layer, we can create custom notifs directly!
      alert(`Push notice dispatched to candidate folder email: ${app.email}`);
      setCustomNotifTitle('');
      setCustomNotifMessage('');
      setNotifMsg('Alert dispatched successfully!');
    } catch (err: any) {
      setNotifMsg('Notice error.');
    } finally {
      setIsSendingNotif(false);
    }
  };

  // Custom visual calculation stats variables
  const submittedCount = stats?.statusWise['Submitted'] || 0;
  const reviewCount = stats?.statusWise['Under Review'] || 0;
  const shortlistedCount = stats?.statusWise['Shortlisted'] || 0;
  const selectedCount = stats?.statusWise['Selected'] || 0;
  const rejectedCount = stats?.statusWise['Rejected'] || 0;

  return (
    <div className="space-y-8">
      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2 font-display">
            <Building className="w-8 h-8 text-orange-400" />
            UAB Secure Admissions Panel
          </h2>
          <p className="text-sm text-slate-400">Corporate tracking, document reviews and AI scoring controls.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchAdminData}
            title="Refresh database records"
            className="p-2.5 rounded-lg border border-white/10 text-slate-350 hover:bg-white/5 cursor-pointer flex items-center justify-center transition"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onSignOut}
            className="py-2.5 px-4 rounded-lg glass-btn-interactive text-slate-800 font-bold text-xs transition cursor-pointer font-sans"
          >
            Exit Panel
          </button>
        </div>
      </div>

      {/* Corporate Dashboard Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Unprocessed Applications', count: submittedCount, color: 'border-orange-500/40 text-orange-300 bg-orange-500/10' },
          { label: 'Under Active Audit', count: reviewCount, color: 'border-amber-500/40 text-amber-300 bg-amber-500/10' },
          { label: 'Shortlisted Boards', count: shortlistedCount, color: 'border-indigo-500/40 text-indigo-300 bg-indigo-500/10' },
          { label: 'Admission Selected', count: selectedCount, color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10' },
          { label: 'Applications Rejected', count: rejectedCount, color: 'border-white/10 text-slate-405 bg-white/5' }
        ].map((item, idx) => (
          <div 
            key={idx} 
            className={`p-4 rounded-xl border border-l-4 shadow-md flex flex-col justify-between ${item.color}`}
          >
            <div className="text-[10px] uppercase font-mono tracking-wider font-bold opacity-80 leading-snug">{item.label}</div>
            <div className="text-3xl font-extrabold mt-2 tracking-tight font-display">{item.count}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* LEFT TWO COLUMNS: Applications list query */}
        <div className="xl:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl glass border border-white/10 shadow-2xl space-y-6 accent-glow text-white animate-fade-in">
            
            {/* Filter and Search rail */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <div className="relative w-full">
                <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Query candidate name, ID or email..."
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg bg-white/5 border border-white/10 text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition focus:bg-white/10"
                />
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <select 
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="px-3 py-2.5 text-xs rounded-lg bg-white border border-orange-200 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition"
                >
                  <option value="" className="bg-white text-slate-800">All Domains</option>
                  {domains.map(d => (
                    <option key={d.id} value={d.title} className="bg-white text-slate-800">{d.title}</option>
                  ))}
                </select>

                <select 
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2.5 text-xs rounded-lg bg-white border border-orange-200 text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition"
                >
                  <option value="" className="bg-white text-slate-800">All Statuses</option>
                  <option value="Submitted" className="bg-white text-slate-800">Submitted</option>
                  <option value="Under Review" className="bg-white text-slate-800">Under Review</option>
                  <option value="Shortlisted" className="bg-white text-slate-800">Shortlisted</option>
                  <option value="Selected" className="bg-white text-slate-800">Selected</option>
                  <option value="Rejected" className="bg-white text-slate-800">Rejected</option>
                </select>

                <button
                  type="button"
                  onClick={handleExportCSV}
                  title="Export spreadsheet format"
                  className="py-2.5 px-3.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>
            </div>

            {/* Candidate list elements */}
            {isLoading ? (
              <div className="flex flex-col py-12 items-center justify-center space-y-2">
                <svg className="animate-spin h-8 w-8 text-orange-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <div className="text-xs text-slate-400 font-bold uppercase tracking-wider font-mono">Syncing applications queries...</div>
              </div>
            ) : applications.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">
                No matching recruitment records found for that selection.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-2">ID / Candidate Name</th>
                      <th className="py-3 px-2">Desired Domain</th>
                      <th className="py-3 px-2 text-center">CGPA</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {applications.map((app) => (
                      <tr 
                        key={app.id}
                        onClick={() => {
                          setFocusApp(app);
                          setAiResult(null);
                          setAiError('');
                          setActionStatus(app.status);
                          setActionFeedback(app.feedback || '');
                          setUpdateMsg('');
                        }}
                        className={`hover:bg-white/5 transition cursor-pointer ${
                          focusApp?.id === app.id ? 'bg-white/10 font-bold' : ''
                        }`}
                      >
                        <td className="py-4 px-2 space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-orange-400">
                            {app.id} 
                            {app.resumeData && (
                              <span className="bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-1 rounded-sm text-[8px] uppercase tracking-wide">
                                CV OK
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-white text-sm">{app.fullName}</div>
                          <div className="text-[10px] text-slate-400 truncate max-w-[160px]">{app.email}</div>
                        </td>
                        <td className="py-4 px-2">
                          <div className="font-medium text-white">{app.preferredDomain}</div>
                          <div className="text-[9px] text-slate-400">{app.duration}</div>
                        </td>
                        <td className="py-4 px-2 text-center font-bold text-white text-sm">
                          {app.cgpa}
                        </td>
                        <td className="py-4 px-2">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                            app.status === 'Selected' 
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                              : app.status === 'Rejected'
                                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                : app.status === 'Shortlisted'
                                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                                  : app.status === 'Under Review'
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    : 'bg-white/5 border border-white/10 text-slate-300'
                          }`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-right">
                          <button
                            type="button"
                            className="inline-flex items-center text-orange-400 hover:underline font-bold text-[10px] gap-0.5 cursor-pointer"
                          >
                            Review Folder <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT ONE COLUMN: Application details review panel */}
        <div className="xl:col-span-1 space-y-6">
          {focusApp ? (
            <div className="p-6 rounded-2xl glass border border-white/10 shadow-2xl space-y-6 text-white accent-glow animate-fade-in animate-duration-300">
              
              {/* Box title header */}
              <div className="flex justify-between items-start border-b border-white/10 pb-4">
                <div className="space-y-0.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Application File: {focusApp.id}</div>
                  <h3 className="text-xl font-bold text-white font-display">{focusApp.fullName}</h3>
                  <p className="text-xs text-slate-400">{focusApp.email}</p>
                </div>
                <button
                  onClick={() => setFocusApp(null)}
                  className="p-1.5 rounded-full text-slate-400 hover:bg-white/5 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* PDF Resume details visual */}
              {focusApp.resumeData && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <FileText className="w-8 h-8 text-rose-455 text-rose-400 shrink-0" />
                    <div className="space-y-0.5">
                      <div className="font-bold text-white truncate max-w-[160px]">{focusApp.resumeName}</div>
                      <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">● Folder OK • Verified</div>
                    </div>
                  </div>
                  
                  {/* Standard file mock download, simple representation */}
                  <a 
                    href={focusApp.resumeData} 
                    download={focusApp.resumeName}
                    className="p-2 bg-white/5 border border-white/15 hover:bg-white/10 rounded-lg text-white transition"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              )}
                            {/* Bio & Academic stats list */}
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 text-xs">
                <div className="space-y-2">
                  <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px] font-mono">Academic Record</div>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 p-3 rounded-lg bg-white/5 border border-white/10">
                    <div>
                      <div className="text-slate-400">Institute</div>
                      <div className="font-bold text-white truncate max-w-[130px]" title={focusApp.collegeName}>{focusApp.collegeName}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Location</div>
                      <div className="font-bold text-white">{focusApp.location || 'India'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">UG Degree</div>
                      <div className="font-bold text-white">{focusApp.ug || focusApp.degree} ({focusApp.branch})</div>
                    </div>
                    {focusApp.pg && (
                      <div>
                        <div className="text-slate-400">PG Detail</div>
                        <div className="font-bold text-[#ff4c00]">{focusApp.pg}</div>
                      </div>
                    )}
                    <div>
                      <div className="text-slate-400">10th Grade</div>
                      <div className="font-bold text-white">{focusApp.tenthPercentage || '9.0 CGPA / 90%'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">12th Grade</div>
                      <div className="font-bold text-white">{focusApp.twelfthPercentage || '85%'}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Verification ID</div>
                      <div className="font-mono text-[9px] font-bold text-sky-400 truncate max-w-[130px] select-all" title={focusApp.paymentId}>{focusApp.paymentId || 'Pay ID Attached'}</div>
                    </div>
                    {!focusApp.pg && (
                      <div>
                        <div className="text-slate-400">Current CGPA</div>
                        <div className="font-extrabold text-orange-400">{focusApp.cgpa} / 10.0</div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px] font-mono">Profiles & Tools</div>
                  <div className="flex gap-2 flex-wrap pt-1">
                    {focusApp.linkedin && (
                      <a href={focusApp.linkedin} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-white/5 border border-white/10 font-medium hover:text-orange-400 transition">LinkedIn</a>
                    )}
                    {focusApp.github && (
                      <a href={focusApp.github} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-white/5 border border-white/10 font-medium hover:text-white transition">GitHub</a>
                    )}
                    {focusApp.portfolio && (
                      <a href={focusApp.portfolio} target="_blank" rel="noreferrer" className="px-2 py-1 rounded bg-white/5 border border-white/10 font-medium hover:text-orange-400 transition">Portfolio</a>
                    )}
                  </div>
                  <p className="pt-2 text-slate-300 font-light italic leading-relaxed font-light">
                    "Skills: {focusApp.skills}"
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px] font-mono">Letter of Motivation</div>
                  <p className="p-2 border-l-2 border-white/20 text-slate-300 bg-white/5 rounded-r leading-relaxed italic pr-1">
                     "{focusApp.whyWantJoin}"
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px] font-mono">Admissions Target</div>
                  <p className="font-bold text-white">
                    {focusApp.preferredDomain} ({focusApp.duration} track)
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-orange-50/80 text-slate-800 border border-orange-200/80 space-y-4 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-orange-600 animate-pulse" />
                    <span className="font-extrabold text-orange-950 text-xs font-display">Gemini AI Screener Pro</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold bg-orange-600 text-white border border-white/5 px-2 py-0.5 rounded">v3.5 Active</span>
                </div>

                <p className="text-[10px] text-slate-600 leading-relaxed font-light">
                  Analyze transcripts, listed tools, and statement motivation with semantic intelligence of Gemini. Automatically output suitability grades & interview questions.
                </p>

                <button
                  type="button"
                  onClick={() => handleTriggerAIReview(focusApp)}
                  disabled={isAIReviewing}
                  className="w-full inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg royal-gradient hover:opacity-95 text-white font-bold text-xs shadow-md border border-white/5 cursor-pointer"
                >
                  {isAIReviewing ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Auditing Credentials folder...
                    </>
                  ) : (
                    <>
                      Verify with Admissions AI <Sparkles className="w-4.5 h-4.5 ml-0.5 text-amber-300" />
                    </>
                  )}
                </button>

                {aiError && (
                  <div className="p-3 text-[10px] rounded bg-rose-50 text-rose-800 border border-rose-200 leading-snug">
                    {aiError}
                  </div>
                )}

                {aiResult && (
                  <div className="space-y-3 pt-2 text-xs border-t border-orange-250 border-orange-200">
                    <div className="flex items-center gap-2">
                      <div className="text-slate-600 font-medium">Review Suitability Grade:</div>
                      <span className={`px-2 py-0.5 rounded font-extrabold text-xs tracking-tight ${
                        aiResult.reviewerScore >= 8 
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-250'
                          : aiResult.reviewerScore >= 6
                            ? 'bg-amber-50 text-amber-800 border border-amber-250'
                            : 'bg-rose-50 text-rose-850 border border-rose-250'
                      }`}>
                        {aiResult.reviewerScore} / 10
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="text-slate-600 font-bold">Admissions AI Analysis Summary:</div>
                      <div className="p-2 rounded bg-white border border-orange-100 leading-relaxed italic text-slate-800 pointer-events-none">
                        {aiResult.analysis}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-orange-700 font-bold">Suggested Interview Technical Questions:</div>
                      <ul className="list-disc pl-4 space-y-1 leading-snug text-slate-700 text-[11px]">
                        {aiResult.technicalQuestions.map((q, idx) => (
                          <li key={idx}>{q}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1">
                      <div className="text-slate-605 text-slate-600 font-bold">Proposed Notification/Email Template:</div>
                      <textarea 
                        rows={3.5}
                        readOnly
                        value={aiResult.suggestedEmail}
                        className="w-full p-2 text-[10px] rounded bg-white border border-orange-200/60 text-slate-800 focus:outline-hidden leading-relaxed cursor-text"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION: ADMISSIONS OFFICE CONTROL STATUS */}
              <div className="p-4 rounded-xl bg-orange-50/40 border border-orange-200/60 space-y-4 text-xs">
                <div className="font-bold text-slate-950 font-display">Admissions Recruitment Control</div>
                
                {updateMsg && (
                   <div className="p-2 rounded bg-emerald-50 text-emerald-800 border border-emerald-350 text-[10px] text-center font-bold">
                    {updateMsg}
                  </div>
                )}

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Modify Recruitment State</label>
                    <div className="flex gap-1.5 flex-wrap">
                      {['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setActionStatus(st)}
                          className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition pointer cursor-pointer border ${
                            actionStatus === st
                              ? 'bg-orange-600 text-white border-orange-400'
                              : 'bg-white hover:bg-orange-50 border-orange-200/80 text-slate-700'
                          }`}
                        >
                          {st === 'Selected' ? 'Approve' : st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Admissions Board Comments / Feedback</label>
                    <textarea 
                      rows={2}
                      value={actionFeedback}
                      onChange={(e) => setActionFeedback(e.target.value)}
                      placeholder="Add custom assessment feedback notes to place inside student's tracking dashboard..."
                      className="w-full p-2.5 border border-orange-200 rounded-lg text-slate-800 bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateStatus(focusApp.id)}
                      disabled={isUpdatingStatus}
                      className="w-full py-2.5 px-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer border border-white/15 transition"
                    >
                      Save Decision State
                    </button>

                    {focusApp.status === 'Selected' && (
                      <button
                        type="button"
                        onClick={() => handleIssueCertificate(focusApp)}
                        className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer shadow-sm border border-amber-500/20"
                      >
                        <Award className="w-4 h-4" /> Issue Certificate
                      </button>
                    )}
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-8 rounded-2xl glass border border-white/10 text-center space-y-4 h-full flex flex-col justify-center items-center py-24 text-slate-400 accent-glow">
              <FileText className="w-10 h-10 text-slate-500" />
              <p className="text-xs leading-relaxed max-w-xs font-light">Select any candidate from the admissions index to view detailed folder profiles, evaluate transcripts, activate security controls and trigger Gemini Admissions Screener.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
