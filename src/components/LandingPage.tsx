import React, { useState } from 'react';
import { 
  BarChart3, Brain, Globe, Smartphone, ShieldAlert, Cloud, Palette, Cpu, 
  Award, GraduationCap, Zap, CheckCircle2, ArrowRight, Star, Quote, Database
} from 'lucide-react';
import { DomainInfo } from '../types';

interface LandingPageProps {
  domains: DomainInfo[];
  onApplyClick: (domainTitle?: string) => void;
  onNavigate: (tab: string) => void;
  isAuthenticated: boolean;
}

export default function LandingPage({ domains, onApplyClick, onNavigate, isAuthenticated }: LandingPageProps) {
  const [eligibilityChecked, setEligibilityChecked] = useState(false);
  const [degree, setDegree] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [isEligible, setIsEligible] = useState<boolean | null>(null);

  const handleCheckEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const gpa = parseFloat(cgpa);
    if (!degree || isNaN(gpa)) return;
    
    // Simple criteria: All streams welcome, CGPA > 6.0 preferred
    if (gpa >= 6.0) {
      setIsEligible(true);
    } else {
      setIsEligible(false);
    }
    setEligibilityChecked(true);
  };

  // Helper dynamic map for Lucide icon string to Component
  const renderIcon = (name: string, sizeClass = "w-6 h-6") => {
    switch (name) {
      case 'BarChart3': return <BarChart3 className={sizeClass} />;
      case 'Brain': return <Brain className={sizeClass} />;
      case 'Globe': return <Globe className={sizeClass} />;
      case 'Smartphone': return <Smartphone className={sizeClass} />;
      case 'ShieldAlert': return <ShieldAlert className={sizeClass} />;
      case 'Cloud': return <Cloud className={sizeClass} />;
      case 'Palette': return <Palette className={sizeClass} />;
      case 'Cpu': return <Cpu className={sizeClass} />;
      default: return <Database className={sizeClass} />;
    }
  };

  const benefits = [
    {
      title: 'Expert Mentorship',
      desc: 'Work 1-on-1 with senior architects and engineering leads from elite tech ecosystems.',
      icon: <GraduationCap className="w-8 h-8 text-brand-accent" />
    },
    {
      title: 'Real-Time Projects',
      desc: 'Contribute to actual, production-ready corporate code bases deployed live to clients.',
      icon: <Zap className="w-8 h-8 text-brand-accent" />
    },
    {
      title: 'Certification Provided',
      desc: 'Receive secure QR-verifiable corporate certificates valid globally for future recruitments.',
      icon: <Award className="w-8 h-8 text-emerald-600" />
    },
    {
      title: 'Placement Assistance',
      desc: 'Top 15% performers receive direct PPO recommendations and resume indexing in elite pipelines.',
      icon: <Star className="w-8 h-8 text-amber-500" />
    }
  ];

  const testimonials = [
    {
      quote: "My 3-month ML cohort at UAB gave me hands-on training that DTU couldn't offer in 4 years. Direct focus on real cloud clusters.",
      author: "M Uday Kumar",
      role: "Full Stack Developer"
    },
    {
      quote: "The interface of the submission portal and the lightning-fast certificate issuance index instantly on my LinkedIn.",
      author: "B Ashok Kumar",
      role: "Full Stack Developer"
    },
    {
      quote: "Working on real corporate datasets and preparing ETL pipelines gave me the confidence to ace my corporate interviews.",
      author: "K C Balaji",
      role: "Full Stack Developer"
    }
  ];

  return (
    <div className="space-y-20 pb-12">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden py-20 px-6 md:px-12 rounded-3xl bg-white border border-brand-muted/15 shadow-xs">
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 bg-linear-to-tr from-[#faf9f6]/40 via-[#fbfaf8]/20 to-white opacity-95 z-0"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/4 rounded-full blur-3xl -mr-16 -mt-16 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-accent/2 rounded-full blur-3xl -ml-16 -mb-16"></div>

        <div className="relative max-w-4xl mx-auto text-center space-y-8 z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-bg border border-brand-muted/20 text-xs font-bold text-brand-accent uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Now Onboarding Fall 2026 Cohorts
          </div>

          <h1 className="text-4xl md:text-6xl font-black tracking-tight text-brand-text font-display leading-tight">
            UAB TECH INNOVATIONS <br />
            <span className="text-brand-accent text-3xl md:text-5xl font-black block mt-3 font-display">
              Internship Application Portal
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base md:text-lg text-brand-sub font-normal leading-relaxed">
            Explore. Learn. Grow. Accelerate your career with real microservice deployments, production ML architectures, and corporate system design modules.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            {isAuthenticated ? (
              <button
                onClick={() => onApplyClick()}
                id="hero-apply-btn"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl royal-gradient hover:opacity-90 text-white font-bold shadow-md hover:shadow-brand-accent/20 hover:-translate-y-0.5 transition duration-200 group text-base cursor-pointer"
              >
                Apply Now <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('register')}
                  id="hero-register-btn"
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl royal-gradient hover:opacity-90 text-white font-bold shadow-md hover:shadow-brand-accent/20 hover:-translate-y-0.5 transition duration-200 group text-base cursor-pointer"
                >
                  Register to Begin <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  id="hero-login-btn"
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl glass-btn-interactive text-brand-text font-bold text-base cursor-pointer shadow-sm"
                >
                  Student Login
                </button>
              </>
            )}
          </div>

          {/* Micro stats banner inside hero */}
          <div className="grid grid-cols-3 gap-4 pt-10 max-w-lg mx-auto border-t border-brand-muted/15 text-brand-sub text-xs">
            <div>
              <div id="stat-domains-count" className="text-lg md:text-2xl font-black text-brand-text font-display">12+</div>
              <div className="font-medium tracking-wider text-[10px] uppercase mt-1">Expert Domains</div>
            </div>
            <div>
              <div id="stat-placements" className="text-lg md:text-2xl font-black text-brand-text font-display">85%</div>
              <div className="font-medium tracking-wider text-[10px] uppercase mt-1">Placement Assist</div>
            </div>
            <div>
              <div id="stat-graduates" className="text-lg md:text-2xl font-black text-brand-text font-display">4,000+</div>
              <div className="font-medium tracking-wider text-[10px] uppercase mt-1">Alumni Worldwide</div>
            </div>
          </div>
        </div>
      </section>

      {/* Domain Section */}
      <section id="domains" className="space-y-10">
        <div className="text-center space-y-3">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-brand-text font-display">
            Available Internship Fields
          </h2>
          <p className="max-w-2xl mx-auto text-brand-sub text-sm leading-relaxed">
            Select an expert track designed and continuously updated by core tech leads.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {domains.map((domain) => (
            <div 
              key={domain.id} 
              id={`domain-card-${domain.id}`}
              className="group relative flex flex-col justify-between p-6 rounded-2xl bg-white border border-brand-muted/15 hover:border-brand-accent/50 shadow-xs hover:shadow-md transition-all duration-300"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center p-3 rounded-xl bg-brand-accent/5 text-brand-accent group-hover:scale-105 transition-transform border border-brand-accent/10">
                  {renderIcon(domain.iconName)}
                </div>
                <h3 className="text-lg font-bold text-brand-text group-hover:text-brand-accent transition-colors font-display">
                  {domain.title}
                </h3>
                <p className="text-sm leading-relaxed text-brand-sub">
                  {domain.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-brand-muted/10 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {domain.tags.map((tag, i) => (
                    <span 
                      key={i} 
                      className="inline-block px-2.5 py-1 rounded-md text-[10px] font-mono bg-brand-bg border border-brand-muted/15 text-brand-sub font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => onApplyClick(domain.title)}
                  className="w-full inline-flex items-center justify-center p-2.5 rounded-lg glass-btn-interactive text-brand-text font-extrabold text-[11px] uppercase tracking-wider cursor-pointer"
                >
                  Apply to this Domain <ArrowRight className="ml-1.5 w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-12 bg-white rounded-3xl p-8 border border-brand-muted/15 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">Why UAB Tech?</span>
            <h2 className="text-3xl font-black tracking-tight text-brand-text font-display leading-tight">
              A Leap Forward From Classroom Seminars
            </h2>
            <p className="text-brand-sub text-sm font-normal leading-relaxed">
              Our interns do not write mock snippets. We match you with actual systems. You write specifications, submit code reviews, and monitor servers.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onApplyClick()}
                className="inline-flex items-center text-sm font-bold text-brand-accent hover:underline transition cursor-pointer"
              >
                Launch application process <ArrowRight className="ml-2 w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {benefits.map((b, i) => (
              <div 
                key={i} 
                id={`benefit-card-${i}`}
                className="p-6 rounded-2xl bg-brand-bg/50 border border-brand-muted/12 hover:border-brand-accent/25 transition-colors"
              >
                <div className="mb-4">{b.icon}</div>
                <h3 className="text-lg font-bold text-brand-text mb-2 font-display">{b.title}</h3>
                <p className="text-sm text-brand-sub leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who Can Apply? */}
      <section id="applicants" className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-8">
          <h2 className="text-3xl font-black tracking-tight text-brand-text font-display">
            Who Can Apply?
          </h2>
          <p className="text-brand-sub text-sm leading-relaxed">
            We value passion, logical debugging capability, and curiosity above GPA scores and college rankings. Learn how you can align.
          </p>

          <div className="space-y-4">
            {[
              { title: "Current College Students", desc: "Across B.Tech, M.Tech, MCA, BCA, BSc (IT), or any streams passionate about coding." },
              { title: "Recent College Graduates", desc: "Freshers seeking an elite industry accelerator to launch professional profiles." },
              { title: "Determined Self-Learners", desc: "Anyone with foundational project building skills seeking experienced oversight." }
            ].map((elig, idx) => (
              <div key={idx} className="flex gap-4 p-4 rounded-xl bg-white border border-brand-muted/15 shadow-2xs">
                <div className="flex-none mt-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-brand-text text-sm font-sans">{elig.title}</h4>
                  <p className="text-xs text-brand-sub mt-1">{elig.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live UI Interactive Eligibility Calculator */}
        <div className="p-8 rounded-2xl bg-white border border-brand-muted/15 shadow-sm space-y-6">
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-brand-text font-display">Quick Eligibility Calculator</h3>
            <p className="text-xs text-brand-sub">Find if you match our core cohort criteria in 5 seconds.</p>
          </div>

          <form onSubmit={handleCheckEligibility} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-brand-sub mb-1.5 font-mono uppercase tracking-wider">Degree / Branch Stream</label>
              <select 
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                required
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-[#ffffff] border border-brand-muted/30 text-brand-text focus:outline-hidden focus:ring-1 focus:ring-brand-accent transition"
              >
                <option value="" className="bg-white text-brand-text">Select Stream</option>
                <option value="btech" className="bg-white text-brand-text">B.Tech / B.E (Engineering)</option>
                <option value="mca" className="bg-white text-brand-text">MCA / BCA</option>
                <option value="bsc" className="bg-white text-brand-text">B.Sc / M.Sc (Computer Science)</option>
                <option value="other" className="bg-white text-brand-text">Other Streams / Non-Technical</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-brand-sub mb-1.5 font-mono uppercase tracking-wider">Current CGPA Score</label>
              <input 
                type="number" 
                step="0.01"
                min="0"
                max="10"
                placeholder="e.g. 8.2"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                required
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-white border border-brand-muted/30 text-brand-text focus:outline-hidden focus:ring-1 focus:ring-brand-accent placeholder-brand-muted/70 transition"
              />
            </div>

            <button 
              type="submit"
              className="w-full font-bold py-2.5 px-4 rounded-lg royal-gradient hover:opacity-95 text-white text-sm shadow-md transition cursor-pointer"
            >
              Verify Intake Eligibility
            </button>
          </form>

          {eligibilityChecked && (
            <div id="eligibility-result" className={`p-4 rounded-xl text-center space-y-2 border ${
              isEligible 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <p className="text-sm font-bold font-display">
                {isEligible 
                  ? 'Criteria Matched! You are eligible.' 
                  : 'Alternative Admissions Stream'}
              </p>
              <p className="text-xs max-w-sm mx-auto opacity-90 leading-relaxed text-brand-sub">
                {isEligible 
                  ? 'Your CGPA qualifies for direct application indexing. Click apply below to submit your resume immediately.'
                  : 'A score of < 6.0 CGPA triggers a secondary micro-project verification. Apply anyway, our admissions review every profile!'}
              </p>
              <button
                type="button"
                onClick={() => onApplyClick()}
                className="mt-2 text-xs font-bold underline cursor-pointer text-brand-accent hover:text-brand-accent/80"
              >
                Proceed to Submit Application
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Corporate Review Testimonials */}
      <section className="space-y-10">
        <h3 className="text-2xl font-black text-center text-brand-text font-display">What Alumni Tell Us</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test, i) => (
            <div key={i} className="flex gap-4 p-6 rounded-2xl bg-white border border-brand-muted/15 shadow-xs relative">
              <Quote className="absolute top-4 right-4 w-10 h-10 text-brand-muted/10 -z-0" />
              <div className="relative z-10 space-y-4">
                <p className="italic text-brand-sub text-sm leading-relaxed">
                  "{test.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-accent/5 flex items-center justify-center font-bold text-brand-accent text-sm border border-brand-accent/10">
                    {test.author.charAt(0)}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-brand-text font-display">{test.author}</h5>
                    <p className="text-xs text-brand-muted">{test.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
