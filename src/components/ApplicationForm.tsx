import React, { useState } from 'react';
import { 
  CheckCircle2, AlertCircle, X, CreditCard, RefreshCw, Sparkles, ShieldCheck
} from 'lucide-react';
import { Application, DomainInfo } from '../types';

interface ApplicationFormProps {
  user: { email: string; fullName: string } | null;
  domains: DomainInfo[];
  onSubmitSuccess: () => void;
  preselectedDomain: string;
}

export default function ApplicationForm({ user, domains, onSubmitSuccess, preselectedDomain }: ApplicationFormProps) {
  // Form States
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [branch, setBranch] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [collegeName, setCollegeName] = useState('');
  const [mobile, setMobile] = useState('');
  const [tenthPercentage, setTenthPercentage] = useState('');
  const [twelfthPercentage, setTwelfthPercentage] = useState('');
  const [ug, setUg] = useState('B.Tech');
  const [pg, setPg] = useState('');
  const [location, setLocation] = useState('');
  const [preferredDomain, setPreferredDomain] = useState(preselectedDomain || 'Software Development');
  const [duration, setDuration] = useState('1W');
  const [paymentId, setPaymentId] = useState('');

  // UI / Modal States
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [isStripeProcessing, setIsStripeProcessing] = useState(false);
  const [stripeSuccessMsg, setStripeSuccessMsg] = useState('');
  
  // Custom Card Input States
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('421');

  // Submit states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  // Reset Handler
  const handleReset = () => {
    setFullName(user?.fullName || '');
    setBranch('');
    setEmail(user?.email || '');
    setCollegeName('');
    setMobile('');
    setTenthPercentage('');
    setTwelfthPercentage('');
    setUg('B.Tech');
    setPg('');
    setLocation('');
    setPreferredDomain('Software Development');
    setDuration('1W');
    setPaymentId('');
    setErrorMsg('');
    setStripeSuccessMsg('');
  };

  // Mock Payment Processor Handler
  const handleStripeCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setIsStripeProcessing(true);
    
    setTimeout(() => {
      setIsStripeProcessing(false);
      const generatedMockId = `ch_stripe_mock_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      setPaymentId(generatedMockId);
      setStripeSuccessMsg('Authorized successfully! Payment ID generated and filled.');
      
      // Auto close after brief display
      setTimeout(() => {
        setShowStripeModal(false);
        setStripeSuccessMsg('');
      }, 1500);
    }, 1500);
  };

  // Handle Main Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName) { setErrorMsg('Please specify Name.'); return; }
    if (!branch) { setErrorMsg('Please specify Branch.'); return; }
    if (!email) { setErrorMsg('Please specify Email.'); return; }
    if (!collegeName) { setErrorMsg('Please specify College.'); return; }
    if (!mobile) { setErrorMsg('Please specify Phone.'); return; }
    if (!tenthPercentage) { setErrorMsg('10th Percentage value is required.'); return; }
    if (!twelfthPercentage) { setErrorMsg('12th Percentage value is required.'); return; }
    if (!ug) { setErrorMsg('UG Degree detail is required.'); return; }
    if (!location) { setErrorMsg('Location is required.'); return; }
    if (!preferredDomain) { setErrorMsg('Please select your preferred Internship domain track.'); return; }
    if (!duration) { setErrorMsg('Please specify internship duration.'); return; }
    if (!paymentId) { setErrorMsg('A valid Payment Verification ID is required to secure registration.'); return; }

    setIsSubmitting(true);

    try {
      const payload = {
        name: fullName,
        branch,
        email,
        college: collegeName,
        phone: mobile,
        tenthPercentage,
        twelfthPercentage,
        ug,
        pg,
        location,
        internship: preferredDomain,
        duration,
        paymentId
      };

      const token = localStorage.getItem('uab_auth_token');
      const response = await fetch('/api/applications/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `UABToken ${token}`
        },
        body: JSON.stringify(payload)
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || 'Admissions registration submission failed.');
      }

      if (body.authToken && body.authUser) {
        localStorage.setItem('uab_auth_token', body.authToken);
        localStorage.setItem('uab_auth_user', JSON.stringify(body.authUser));
      }

      setSubmittedAppId(body.id || body.paymentId);
    } catch (err: any) {
      setErrorMsg(err.message || 'System error transmitting application form. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedAppId) {
    return (
      <div className="max-w-xl mx-auto py-12 px-6 rounded-2xl bg-white border border-[#cccccc] shadow-lg text-center space-y-6 animate-fade-in text-slate-800">
        <div className="inline-flex items-center justify-center p-4 rounded-full bg-emerald-100 text-emerald-650 text-emerald-600">
          <CheckCircle2 className="w-16 h-16" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold font-display text-slate-900">Registration Successful!</h2>
          <p className="text-slate-650 text-sm font-normal text-slate-650">
            Thank you for enrolling in UAB Tech. Your application with tuition clearance fee has been registered!
          </p>
        </div>

        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-[10px] text-slate-550 font-mono font-bold uppercase tracking-widest">Your Application Tracking ID</div>
          <div id="issued-app-id" className="text-2xl font-mono font-extrabold text-[#ff4c00]">
            {submittedAppId}
          </div>
          <div className="text-xs text-emerald-650 font-bold">
            ● Status: Active & Fee Paid
          </div>
        </div>

        <p className="text-xs text-slate-550 leading-relaxed max-w-sm mx-auto">
          An automated tuition receipt was recorded under your profile. You may monitor selection phases on your active student panel.
        </p>

        <div className="pt-4 flex justify-center">
          <button
            onClick={() => onSubmitSuccess()}
            className="px-6 py-2.5 rounded-md bg-[#10b981] hover:bg-[#059669] text-white font-extrabold text-xs uppercase tracking-wider transition cursor-pointer"
          >
            Go to Student Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {errorMsg && (
        <div className="flex gap-2.5 p-4 items-center rounded-lg bg-rose-50 text-rose-850 border border-rose-250 text-sm">
          <AlertCircle className="w-5 h-5 flex-none text-rose-600 animate-pulse" />
          <span className="font-semibold text-rose-750">{errorMsg}</span>
        </div>
      )}

      {/* Styled exactly like the user's uploaded form picture */}
      <form onSubmit={handleSubmit} className="p-10 bg-white border border-[#cccccc] shadow-xs rounded-xs text-slate-800 space-y-4 font-sans text-left">
        
        {/* Name Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Name <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* Branch Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Branch <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* Email Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Email <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* College Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            College <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={collegeName}
            onChange={(e) => setCollegeName(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* Phone Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Phone <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="number" 
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* 10th Percentage Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            10th Percentage <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={tenthPercentage}
            onChange={(e) => setTenthPercentage(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* 12th Percentage Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            12th Percentage <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={twelfthPercentage}
            onChange={(e) => setTwelfthPercentage(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* UG Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            UG <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={ug}
            onChange={(e) => setUg(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* PG Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            PG
          </label>
          <input 
            type="text" 
            value={pg}
            onChange={(e) => setPg(e.target.value)}
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* Location Field */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Location <span className="text-red-500 font-bold">*</span>
          </label>
          <input 
            type="text" 
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
        </div>

        {/* Internship Dropdown */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Internship <span className="text-red-500 font-bold">*</span>
          </label>
          <select 
            value={preferredDomain}
            onChange={(e) => setPreferredDomain(e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition cursor-pointer"
          >
            {domains.map(d => (
              <option key={d.id} value={d.title}>{d.title}</option>
            ))}
            <option value="Software Development">Software Development</option>
            <option value="Web Development">Web Development</option>
            <option value="Machine Learning & AI">Machine Learning & AI</option>
          </select>
        </div>

        {/* Internship Looking For Dropdown */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Internship Looking For(months) <span className="text-red-500 font-bold">*</span>
          </label>
          <select 
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
            className="w-full px-3 py-2.5 border border-[#cccccc] rounded-xs text-[#2c3e50] text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition cursor-pointer"
          >
            <option value="1W">1W</option>
            <option value="1 Month">1 Month</option>
            <option value="3 Months">3 Months</option>
            <option value="6 Months">6 Months</option>
          </select>
        </div>

        {/* Payment link & ID field wrapper */}
        <div className="space-y-1.5 pt-2">
          <div>
            <button 
              type="button" 
              onClick={() => setShowStripeModal(true)}
              className="text-[#3182ce] hover:text-[#2b6cb0] hover:underline transition cursor-pointer text-xs font-semibold text-left p-0"
            >
              Click Here (Registration Fee Rs. 999/-)
            </button>
            <span className="text-red-500 font-bold ml-1">*</span>
          </div>

          <input 
            type="text" 
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
            placeholder="Payment Id"
            required
            className="w-full px-3 py-2 border border-[#cccccc] rounded-xs text-[#2c3e50] font-mono text-sm focus:outline-hidden focus:border-[#3182ce] bg-white transition"
          />
          
          {paymentId && (
            <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Linked Verified Payment Receipt: {paymentId}
            </div>
          )}
        </div>

        {/* SUBMIT & RESET buttons at bottom centered */}
        <div className="flex items-center justify-center gap-4 pt-6">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 rounded-xs bg-[#10b981] hover:bg-[#059669] text-white font-extrabold uppercase text-xs tracking-wider transition cursor-pointer flex items-center gap-1.5 min-w-[100px] justify-center"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="animate-spin w-3.5 h-3.5" />
                Wait...
              </>
            ) : (
              'SUBMIT'
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-2 rounded-xs bg-[#ffbe1a] hover:bg-[#e6a80f] text-white font-extrabold uppercase text-xs tracking-wider transition cursor-pointer min-w-[100px] text-center"
          >
            RESET
          </button>
        </div>

      </form>

      {/* STRIPE PAYMENT MODAL SIMULATION */}
      {showStripeModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="w-full max-w-sm bg-white rounded-lg border border-[#cccccc] shadow-2xl p-6 text-slate-800 space-y-4 relative text-left">
            
            {/* Modal Closer Header */}
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-sm text-slate-900">Mock Stripe Gateway</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowStripeModal(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Success Prompt Overlay */}
            {stripeSuccessMsg ? (
              <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-emerald-600 text-sm">{stripeSuccessMsg}</p>
                  <p className="text-[10px] text-slate-500 font-mono">Receipt Generated</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleStripeCheckout} className="space-y-4">
                
                <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-0.5">
                  <div className="text-[9px] text-slate-500 uppercase font-mono tracking-widest font-bold">Transaction Sum</div>
                  <div className="text-2xl font-black text-slate-900">₹999.00</div>
                  <div className="text-[9px] text-slate-400">Tuition Application Fee</div>
                </div>

                {/* Card input field mock */}
                <div className="space-y-1">
                  <label className="block text-[10px] uppercase font-mono font-bold text-slate-600">Card Number</label>
                  <input 
                    type="text" 
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    className="w-full px-3 py-1.5 border border-[#cccccc] text-slate-900 font-mono text-xs focus:outline-hidden rounded-xs bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-mono font-bold text-slate-600">Expiry</label>
                    <input 
                      type="text" 
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                      placeholder="MM/YY"
                      className="w-full px-3 py-1.5 border border-[#cccccc] text-slate-900 font-mono text-xs focus:outline-hidden rounded-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase font-mono font-bold text-slate-600">CVC</label>
                    <input 
                      type="text" 
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      required
                      placeholder="CVC"
                      maxLength={3}
                      className="w-full px-3 py-1.5 border border-[#cccccc] text-slate-900 font-mono text-xs focus:outline-hidden rounded-xs bg-white"
                    />
                  </div>
                </div>

                {/* Secure Button */}
                <button
                  type="submit"
                  disabled={isStripeProcessing}
                  className="w-full py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isStripeProcessing ? (
                    <>
                      <RefreshCw className="animate-spin w-3.5 h-3.5 text-white" />
                      Processing Secure Transfer...
                    </>
                  ) : (
                    <>
                      Pay ₹999.00 Securely
                    </>
                  )}
                </button>

              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
