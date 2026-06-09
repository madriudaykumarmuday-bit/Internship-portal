import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, AlertCircle, Search, ShieldCheck, ArrowRight, CornerDownRight, Landmark } from 'lucide-react';
import { Certificate } from '../types';

export default function VerifyCertificate() {
  const [certIdInput, setCertIdInput] = useState('');
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Check URL specs
  useEffect(() => {
    // Check if verification query exists in browser parameters
    const params = new URLSearchParams(window.location.search);
    const idFromParam = params.get('id');
    if (idFromParam) {
      setCertIdInput(idFromParam);
      triggerAutoVerification(idFromParam);
    }
  }, []);

  const triggerAutoVerification = async (certId: string) => {
    setIsVerifying(true);
    setCertificate(null);
    setErrorMsg('');
    try {
      const response = await fetch(`/api/certificates/verify/${certId}`);
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || 'Identity certificate is not registered on secure servers.');
      }
      setCertificate(body);
    } catch (err: any) {
      setErrorMsg(err.message || 'System validation failed to securely index identification.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certIdInput.trim()) return;
    triggerAutoVerification(certIdInput.trim());
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8">
      
      {/* Visual Title Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center p-3 rounded-xl bg-white/5 border border-white/10 w-12 h-12 text-orange-500 mx-auto">
          <Landmark className="w-6 h-6 text-orange-500" />
        </div>
        <h2 className="text-3xl font-extrabold text-white font-display">UAB Registries Verification</h2>
        <p className="text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
          Verify corporate internship accomplishments. Enter the Certificate ID printed on your document.
        </p>
      </div>

      {/* Verification ID search bar */}
      <form onSubmit={handleVerify} className="p-6 rounded-2xl glass border border-white/10 shadow-2xl space-y-4 accent-glow">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-350 uppercase tracking-widest font-mono">Admissions Certificate ID</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative w-full">
              <Search className="absolute left-3 top-3.5 w-4.5 h-4.5 text-slate-400" />
              <input 
                type="text" 
                value={certIdInput}
                onChange={(e) => setCertIdInput(e.target.value)}
                placeholder="e.g. UAB-AI-2026-0498"
                required
                className="w-full pl-9 pr-3 py-3 text-sm rounded-lg bg-white/5 border border-white/10 focus:outline-hidden focus:ring-2 focus:ring-orange-500 text-white placeholder-slate-500 focus:bg-white/10"
              />
            </div>
            <button
              type="submit"
              disabled={isVerifying}
              className="px-6 py-3 rounded-lg royal-gradient hover:opacity-90 text-white font-bold text-sm shadow-md transition cursor-pointer shrink-0 border border-white/10"
            >
              Verify Credentials
            </button>
          </div>
        </div>
      </form>

      {/* Validation progress indicator */}
      {isVerifying && (
        <div className="text-center space-y-2 text-slate-400 uppercase font-mono text-xs tracking-wider">
          <div className="animate-ping w-2.5 h-2.5 rounded-full bg-orange-500 mx-auto"></div>
          <div>Audit server registries handshake...</div>
        </div>
      )}

      {/* Verification FAILED block */}
      {errorMsg && (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex gap-4 text-sm text-slate-300">
          <AlertCircle className="w-8 h-8 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-rose-400 text-md">Verification Rejected</h4>
            <p className="text-xs leading-relaxed max-w-md text-slate-300">
              No matching records exist inside the UAB Tech Innovations public certificates ledger for ID: <span className="font-mono text-xs font-extrabold text-rose-400">{certIdInput}</span>. Verify formatting or contact Admissions Desk at verify@uabtech.com
            </p>
          </div>
        </div>
      )}

      {/* Verification SUCCESS Block */}
      {certificate && (
        <div className="p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 shadow-2xl relative overflow-hidden space-y-6 accent-glow">
          {/* Subtle watermark background stamp */}
          <div className="absolute top-2 right-2 w-32 h-32 border-4 border-emerald-500/10 rounded-full flex items-center justify-center select-none rotate-12 -z-0">
            <span className="text-[10px] font-mono font-bold text-emerald-500/10 uppercase tracking-widest">VERIFIED REGISTRY</span>
          </div>

          <div className="flex gap-4 relative z-10">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 shrink-0 mt-1" />
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest uppercase font-bold text-emerald-400">PUBLIC REGISTRY LEDGER</span>
              <h3 className="text-2xl font-black text-white font-display">Credentials Verified Official</h3>
              <p className="text-xs text-slate-300">This certificate corresponds to an authentic corporate accomplishment record.</p>
            </div>
          </div>

          <div className="p-6 rounded-xl glass border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-white leading-relaxed relative z-10 shadow-xs">
            
            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono text-slate-400">Accomplished Student</div>
              <div className="text-sm font-extrabold text-white">{certificate.studentName}</div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono text-slate-400">Internship Domain</div>
              <div className="text-sm font-extrabold text-white">{certificate.domain}</div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono text-slate-400">Internship Duration</div>
              <div className="text-sm font-bold text-white">{certificate.duration}</div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] uppercase font-mono text-slate-400">Certificate Generation ID</div>
              <div className="text-sm font-mono font-bold text-orange-500">{certificate.certificateId}</div>
            </div>

            <div className="space-y-1 md:col-span-2 pt-2 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-400 font-normal">
              <div>Issued on {new Date(certificate.dateIssued).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              <div className="flex items-center gap-1 text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" /> SECURE HANDSHAKE SUCCESS
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
