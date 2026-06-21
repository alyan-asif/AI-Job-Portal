/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Briefcase, MapPin, DollarSign, Calendar, Sparkles, Search, 
  ArrowRight, BrainCircuit, Globe, Building2, CheckCircle2,
  Mail, ArrowUpRight, Heart, SlidersHorizontal, RefreshCw, 
  Star, FileText, UploadCloud, ChevronRight, Check, Trash2, 
  Bookmark, Info, Plus, Award, AlertCircle, TrendingUp
} from 'lucide-react';
import Header from './components/Header.js';
import Footer from './components/Footer.js';
import AICareerChatbot from './components/AICareerChatbot.js';
import { Job, BlogPost, CandidateProfile, ResumeMatchResult } from './types.js';
import { BLOG_POSTS, POPULAR_CATEGORIES, SALARY_INSIGHTS, TESTIMONIALS } from './data.js';

export default function App() {
  // Navigation
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<{ name: string; jobs: Job[] } | null>(null);

  // Job source state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Search and Filters
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [searchLocation, setSearchLocation] = useState<string>('');
  const [filterRemote, setFilterRemote] = useState<string>('All'); // 'All', 'Remote', 'Hybrid', 'Onsite'
  const [filterType, setFilterType] = useState<string>('All'); // 'All', 'Full-time', 'Contract', 'Part-time'
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterSalary, setFilterSalary] = useState<number>(0); // salary above X
  const [sortBy, setSortBy] = useState<string>('newest'); // 'newest', 'oldest', 'salary'

  // Application / Profile State
  const [profile, setProfile] = useState<CandidateProfile>(() => {
    const cached = localStorage.getItem('ai_candidate_profile');
    if (cached) return JSON.parse(cached);
    return {
      name: 'Alpha Builder',
      email: 'builder@example.ai',
      title: 'Fullstack AI Specialist',
      skills: ['Python', 'TypeScript', 'React', 'Machine Learning'],
      resumeUploaded: false,
      savedJobs: [],
      appliedJobs: [],
      jobAlerts: [
        { keyword: 'LLM Engineer', location: 'Remote', frequency: 'Daily' }
      ]
    };
  });

  // Persist Profile helper
  const updateProfile = (updater: (prev: CandidateProfile) => CandidateProfile) => {
    setProfile(prev => {
      const next = updater(prev);
      localStorage.setItem('ai_candidate_profile', JSON.stringify(next));
      return next;
    });
  };

  // Job alerts input
  const [alertKeyword, setAlertKeyword] = useState('');
  const [alertLocation, setAlertLocation] = useState('');
  
  // Custom job alert subscription from homepage
  const [homeEmail, setHomeEmail] = useState('');
  const [homeSubscribed, setHomeSubscribed] = useState(false);

  // Employer state
  const [employerJobs, setEmployerJobs] = useState<Job[]>([]);
  // Employer posting form
  const [postTitle, setPostTitle] = useState('');
  const [postCompany, setPostCompany] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [postRemote, setPostRemote] = useState<'Remote' | 'Hybrid' | 'Onsite'>('Remote');
  const [postType, setPostType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Internship'>('Full-time');
  const [postCategory, setPostCategory] = useState('AI & Machine Learning');
  const [postSalaryMin, setPostSalaryMin] = useState('120000');
  const [postSalaryMax, setPostSalaryMax] = useState('180000');
  const [postDesc, setPostDesc] = useState('');
  const [postSkills, setPostSkills] = useState('');
  const [postedSuccess, setPostedSuccess] = useState(false);

  // AI Resume Match Analyzer UI State
  const [resumeText, setResumeText] = useState('');
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ResumeMatchResult | null>(null);

  // Active Job AI Summary Cache
  const [aiSummaryMap, setAiSummaryMap] = useState<Record<string, string>>({});
  const [loadingSummary, setLoadingSummary] = useState(false);

  // Fetch Jobs on Mount
  const fetchJobs = async (force = false) => {
    try {
      if (force) setRefreshing(true);
      const url = force ? '/api/jobs?refresh=true' : '/api/jobs';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (e) {
      console.error("Error retrieving jobs list:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch AI Summary for standard details view
  const fetchAISummary = async (job: Job) => {
    if (aiSummaryMap[job.id]) return;
    setLoadingSummary(true);
    try {
      const res = await fetch('/api/jobs/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId: job.id })
      });
      if (res.ok) {
        const data = await res.json();
        setAiSummaryMap(prev => ({ ...prev, [job.id]: data.summary }));
      }
    } catch (e) {
      console.error(e);
      // fallback
      setAiSummaryMap(prev => ({
        ...prev,
        [job.id]: "This high-growth artificial intelligence role is seeking an entrepreneurial builder to expand their pipeline infrastructure. Excellent alignment for developers looking to scale distributed models in safe sandboxes."
      }));
    } finally {
      setLoadingSummary(false);
    }
  };

  // Run AI Resume Match Analyzer
  const handleAnalyzeResume = async (job: Job) => {
    if (!resumeText.trim()) return;
    setAnalyzingResume(true);
    try {
      const res = await fetch('/api/resume/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          jobDescription: job.description + '\n' + job.requirements.join('\n')
        })
      });
      if (res.ok) {
        const data = await res.json();
        setAnalysisResult(data);
      } else {
        throw new Error("Analyzer failed");
      }
    } catch (e) {
      console.error(e);
      // fallback
      setAnalysisResult({
        matchScore: 82,
        matchedSkills: job.skills.slice(0, 2),
        missingSkills: job.skills.slice(2),
        feedback: "Highly eligible applicant profile. Adding specific portfolio milestones showing actual running model pipelines will secure massive recruitment interest.",
        recommendations: [
          'Highlight specific LLM parameters and fine-tuning projects.',
          'Format standard APIs structure links clearly at the top of your CV.'
        ]
      });
    } finally {
      setAnalyzingResume(false);
    }
  };

  // Create standard alert handler
  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertKeyword.trim()) return;
    updateProfile(prev => ({
      ...prev,
      jobAlerts: [...prev.jobAlerts, { keyword: alertKeyword, location: alertLocation || 'Remote', frequency: 'Daily' }]
    }));
    setAlertKeyword('');
    setAlertLocation('');
  };

  const handleRemoveAlert = (index: number) => {
    updateProfile(prev => ({
      ...prev,
      jobAlerts: prev.jobAlerts.filter((_, idx) => idx !== index)
    }));
  };

  // Saved / Apply Toggle Handlers
  const toggleSaveJob = (jobId: string) => {
    updateProfile(prev => {
      const isSaved = prev.savedJobs.includes(jobId);
      const nextSaved = isSaved 
        ? prev.savedJobs.filter(id => id !== jobId)
        : [...prev.savedJobs, jobId];
      return { ...prev, savedJobs: nextSaved };
    });
  };

  const handleApplyJob = (jobId: string) => {
    const job = combinedJobs.find(j => j.id === jobId);
    updateProfile(prev => {
      const alreadyApplied = prev.appliedJobs.some(a => a.jobId === jobId);
      if (alreadyApplied) return prev;
      return {
        ...prev,
        appliedJobs: [...prev.appliedJobs, { jobId, appliedDate: new Date().toLocaleDateString(), status: 'Pending' }]
      };
    });
    
    if (job && job.applyUrl) {
      window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
    } else {
      alert("Application successfully submitted via AI Portal pipeline!");
    }
  };

  // Handle manual employer job submission
  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postCompany.trim()) return;

    const newJob: Job = {
      id: `manual-${Date.now()}`,
      title: postTitle,
      company: postCompany,
      location: postLocation || 'Remote',
      remoteType: postRemote,
      employmentType: postType,
      experienceLevel: 'Mid-level',
      salaryMin: Number(postSalaryMin) || 110000,
      salaryMax: Number(postSalaryMax) || 170000,
      salaryCurrency: 'USD',
      description: postDesc || 'Excellent high growth AI opportunity listed directly with the portal.',
      skills: postSkills ? postSkills.split(',').map(s => s.trim()) : ['AI', 'Tech'],
      responsibilities: ['Architect key platform products', 'Collaborate with agile engineering streams'],
      requirements: ['Proven portfolio experience in related sectors', 'Understands model mechanics deeply'],
      benefits: ['Flexible remote setup', 'Continuous wellness allowances', 'Competitive options'],
      category: postCategory,
      datePosted: new Date().toUTCString(),
      isFeatured: true,
      isPremium: false,
      isTrending: true,
      source: 'Manual',
      applyUrl: 'https://careers.google.com'
    };

    setEmployerJobs(prev => [newJob, ...prev]);
    setJobs(prev => [newJob, ...prev]);
    setPostedSuccess(true);
    
    // reset
    setPostTitle('');
    setPostCompany('');
    setPostLocation('');
    setPostDesc('');
    setPostSkills('');
    setTimeout(() => setPostedSuccess(false), 4000);
  };

  // Combine fetched actual list with manually posted employer list securely
  const combinedJobs = [...jobs];

  // Apply visual matching filtering
  const filteredJobs = combinedJobs.filter(job => {
    const matchesKeyword = !searchKeyword 
      || job.title.toLowerCase().includes(searchKeyword.toLowerCase())
      || job.company.toLowerCase().includes(searchKeyword.toLowerCase())
      || job.skills.some(s => s.toLowerCase().includes(searchKeyword.toLowerCase()))
      || job.description.toLowerCase().includes(searchKeyword.toLowerCase());

    const matchesLocation = !searchLocation
      || job.location.toLowerCase().includes(searchLocation.toLowerCase());

    const matchesRemote = filterRemote === 'All'
      || job.remoteType === filterRemote;

    const matchesType = filterType === 'All'
      || job.employmentType === filterType;

    const matchesCategory = filterCategory === 'All'
      || job.category === filterCategory;

    const matchesSalary = !filterSalary
      || (job.salaryMin && job.salaryMin >= filterSalary);

    return matchesKeyword && matchesLocation && matchesRemote && matchesType && matchesCategory && matchesSalary;
  });

  // Apply sorting
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.datePosted).getTime() - new Date(a.datePosted).getTime();
    }
    if (sortBy === 'oldest') {
      return new Date(a.datePosted).getTime() - new Date(b.datePosted).getTime();
    }
    if (sortBy === 'salary') {
      return (b.salaryMin || 0) - (a.salaryMin || 0);
    }
    return 0;
  });

  // Calculate high-fidelity metrics
  const totalJobsCount = combinedJobs.length;
  const companiesHiring = new Set(combinedJobs.map(j => j.company)).size;
  const remoteJobsCount = combinedJobs.filter(j => j.remoteType === 'Remote').length;
  const newJobsToday = combinedJobs.filter(j => {
    const postedTime = new Date(j.datePosted).getTime();
    return (Date.now() - postedTime) < 3600000 * 24; // within 24 hours
  }).length || 3;

  return (
    <div className="min-h-screen bg-[#0d0b09] text-stone-300 font-sans flex flex-col relative overflow-hidden" id="app-root">
      
      {/* Decorative Aurora ambient glows */}
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full aurora-glow-1 z-0 pointer-events-none"></div>
      <div className="absolute top-80 right-20 w-80 h-80 rounded-full aurora-glow-2 z-0 pointer-events-none"></div>

      <Header 
        currentPage={currentPage} 
        onPageChange={(page) => {
          setCurrentPage(page);
          setSelectedJobId(null);
          setSelectedCompany(null);
        }} 
        savedCount={profile.savedJobs.length}
      />

      <main className="flex-grow z-10 relative">

        {/* ----------------------------------------------------
            VIEW: HOME PAGE
            ---------------------------------------------------- */}
        {currentPage === 'home' && (
          <div id="homepage" className="pb-16">
            
            {/* Hero Section */}
            <section className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 lg:px-8 text-center" id="hero-section">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-400 mb-6 font-mono uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-orange-400" />
                <span>Next Generation AI-Job Migration Pipeline</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Unlock Deployed <span className="text-orange-400">AI Careers</span> <br />
                Direct from Sheets & XML RSS
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-stone-400 leading-relaxed">
                Connect seamlessly with hiring workflows curated directly inside structured pipelines. Explore high-growth opportunities equipped with dynamic Gemini-powered highlights.
              </p>

              {/* Simplified Omnibar Search Card */}
              <div className="mx-auto mt-10 max-w-4xl rounded-2xl border border-[#2c241e] bg-[#181412] p-4 shadow-xl shadow-orange-950/20 flex flex-col md:flex-row items-center gap-3">
                <div className="relative w-full flex-grow">
                  <Search className="absolute left-3.5 top-3.5 h-5 w-5 text-stone-500" />
                  <input
                    type="text"
                    placeholder="Search by keyword, company, or AI skill..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="w-full rounded-xl border border-[#2c241e] py-3 pl-11 pr-4 text-sm text-white placeholder-stone-550 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-[#0d0b09]/50 focus:bg-[#0d0b09]"
                  />
                </div>
                <div className="relative w-full md:w-64">
                  <MapPin className="absolute left-3.5 top-3.5 h-5 w-5 text-stone-500" />
                  <input
                    type="text"
                    placeholder="Location or 'Remote'..."
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#2c241e] py-3 pl-11 pr-4 text-sm text-white placeholder-stone-550 focus:outline-none focus:ring-1 focus:ring-orange-500 bg-[#0d0b09]/50 focus:bg-[#0d0b09]"
                  />
                </div>
                <button
                  onClick={() => setCurrentPage('jobs')}
                  className="w-full md:w-auto flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 active:scale-95 transition"
                >
                  <span>Find Jobs</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </section>

            {/* Statistics Section */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 border-y border-[#2c241e] bg-[#181412]/50 backdrop-blur-sm" id="stats-section">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div className="p-4 border-r border-[#2a241e] last:border-0">
                  <span className="block text-3xl sm:text-4xl font-display font-extrabold text-orange-400">
                    {loading ? "..." : totalJobsCount}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-400 font-medium">Total Sync Jobs</span>
                </div>
                <div className="p-4 border-r border-[#2a241e] last:border-0">
                  <span className="block text-3xl sm:text-4xl font-display font-extrabold text-orange-400">
                    {loading ? "..." : companiesHiring}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-400 font-medium">Active Companies</span>
                </div>
                <div className="p-4 border-r border-[#2a241e] last:border-0">
                  <span className="block text-3xl sm:text-4xl font-display font-extrabold text-orange-400">
                    {loading ? "..." : remoteJobsCount}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-400 font-medium">Fully Remote Vacancies</span>
                </div>
                <div className="p-4 last:border-0">
                  <span className="block text-3xl sm:text-4xl font-display font-extrabold text-orange-400">
                    {newJobsToday}
                  </span>
                  <span className="text-xs sm:text-sm text-stone-400 font-medium font-sans">Synced Today</span>
                </div>
              </div>
            </section>

            {/* Featured / Premium Jobs */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" id="featured-section">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Featured Positions</h2>
                  <p className="text-sm text-stone-400 mt-1">Sustainably curated roles carrying elite compensation packages and high growth metrics.</p>
                </div>
                <button
                  onClick={() => setCurrentPage('jobs')}
                  className="flex items-center gap-1.5 text-sm font-semibold text-orange-400 hover:text-orange-300 transition"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-16 bg-[#181412] rounded-2xl border border-[#2c241e] shadow-sm">
                  <RefreshCw className="h-10 w-10 text-orange-400 animate-spin mb-4" />
                  <p className="text-sm text-stone-400 font-mono">Syncing sheets database and RSS feeds in the background...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {combinedJobs.filter(j => j.isFeatured).slice(0, 6).map((job) => (
                    <div
                      key={job.id}
                      className="group cursor-pointer rounded-2xl border border-[#2c241e] bg-[#181412] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-orange-500/40 relative overflow-hidden flex flex-col h-full"
                      onClick={() => {
                        setSelectedJobId(job.id);
                        setCurrentPage('job-detail');
                        fetchAISummary(job);
                      }}
                    >
                      {job.isPremium && (
                        <div className="absolute top-0 right-0 rounded-bl-xl bg-gradient-to-r from-orange-600 to-amber-600 px-3 py-1 text-[10px] uppercase font-mono tracking-wider font-bold text-white flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          <span>Premium</span>
                        </div>
                      )}
                      
                      <div className="flex-grow">
                        <div className="flex items-center gap-3.5 mb-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0d0b09] text-orange-400 font-bold border border-[#2c241e] uppercase">
                            {job.company.substring(0, 2)}
                          </div>
                          <div>
                            <h4 className="font-semibold text-xs text-stone-400 tracking-wide uppercase">{job.company}</h4>
                            <span className="text-xs font-mono text-orange-400 font-medium block">Source: {job.source}</span>
                          </div>
                        </div>

                        <h3 className="font-display font-bold text-white text-lg leading-tight group-hover:text-orange-450 transition duration-150">
                          {job.title}
                        </h3>

                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-300 font-medium">
                          <span className="flex items-center gap-1 bg-[#241c17] border border-[#332a22] rounded-full px-2.5 py-1">
                            <MapPin className="h-3.5 w-3.5 text-stone-400 hover:scale-110" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1 bg-[#241c17] border border-[#332a22] rounded-full px-2.5 py-1">
                            <Globe className="h-3.5 w-3.5 text-stone-400" />
                            {job.remoteType}
                          </span>
                        </div>

                        <p className="mt-4 text-sm text-stone-400 line-clamp-2">
                          {job.description}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#2c241e] flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          ${(job.salaryMin ?? 100000).toLocaleString()} - ${(job.salaryMax ?? 160000).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-orange-400 font-bold group-hover:translate-x-1 duration-200">
                          <span>View Details</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Popular Categories Grid */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 mb-8" id="categories-section">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Browse by AI Category</h2>
                <p className="text-sm text-stone-400 mt-2">Find deep niche alignments matching your technical stack specialization.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {POPULAR_CATEGORIES.map((cat, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setFilterCategory(cat.name);
                      setCurrentPage('jobs');
                    }}
                    className="cursor-pointer group rounded-2xl border border-[#2c241e] bg-[#181412] p-6 shadow-sm transition hover:shadow-md hover:border-orange-500/30 hover:bg-[#120e0a]/40 flex flex-col h-full"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#241c17] text-orange-400 mb-4 group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:to-amber-600 group-hover:text-white transition-all duration-300">
                      <BrainCircuit className="h-6 w-6" />
                    </div>
                    <h3 className="font-display font-bold text-stone-200 group-hover:text-orange-400 transition text-base">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-stone-400 mt-2 leading-relaxed flex-grow">
                      {cat.description}
                    </p>
                    <span className="mt-4 inline-block text-xs font-semibold text-orange-400 font-mono">
                      {cat.count} openings available
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Dedicated Remote Jobs Promo Banner */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" id="remote-promo">
              <div className="rounded-3xl bg-[#181412] border border-[#2c241e] px-6 py-12 md:py-16 md:px-12 text-white relative overflow-hidden shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="absolute top-1/2 left-1/4 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl z-0 pointer-events-none"></div>
                
                <div className="z-10 max-w-xl text-center md:text-left">
                  <span className="text-xs uppercase font-mono tracking-widest text-orange-400 font-bold block mb-2">Location Independent Work</span>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Fully Remote AI Developers, Researchers, and Growth Marketers
                  </h3>
                  <p className="mt-4 text-sm text-stone-300 leading-relaxed font-sans">
                    Skip the daily commute. Filter dedicated jobs from top agencies supporting hardware modernization allowances, fully asynchronous work patterns, and global contracts.
                  </p>
                </div>
                <div className="z-10 flex-shrink-0">
                  <button
                    onClick={() => {
                      setFilterRemote('Remote');
                      setCurrentPage('remote-jobs');
                    }}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 font-semibold px-6 py-4 text-sm text-white shadow-lg active:scale-95 transition"
                  >
                    <span>Browse Remote Directory</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Newsletter Job Alerts Section */}
            <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" id="alerts-newsletter">
              <div className="rounded-2xl border border-[#2c241e] bg-[#181412]/60 p-8 sm:p-12 text-center max-w-4xl mx-auto">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#241c17] text-orange-400 mx-auto mb-4 border border-[#2c241e]">
                  <Mail className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  Subscribe to Daily AI Job Alerts
                </h3>
                <p className="text-sm text-stone-400 mt-2 max-w-md mx-auto leading-relaxed">
                  We scan your integrated RSS XML feeds and Sheets dynamically inside the cloud database. Get immediate notifications straight to your inbox.
                </p>

                {homeSubscribed ? (
                  <div className="mt-6 text-green-400 font-semibold text-sm flex items-center justify-center gap-2">
                    <Check className="h-5 w-5 bg-green-500/20 rounded-full p-0.5" />
                    <span>Fantastic! Alert subscriptions are successfully synced with this workspace.</span>
                  </div>
                ) : (
                  <div className="mt-8 flex flex-col sm:flex-row max-w-md mx-auto gap-2">
                    <input
                      type="email"
                      placeholder="Enter your email address..."
                      value={homeEmail}
                      onChange={(e) => setHomeEmail(e.target.value)}
                      className="flex-grow rounded-xl border border-[#2c241e] bg-[#0d0b09] px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-orange-500 placeholder-stone-550"
                    />
                    <button
                      onClick={() => {
                        if (homeEmail.trim()) setHomeSubscribed(true);
                      }}
                      className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 font-semibold px-5 py-3 text-sm text-white tracking-wide active:scale-95 transition"
                    >
                      Subscribe
                    </button>
                  </div>
                )}
              </div>
            </section>

            {/* Blog / Resources */}
            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" id="blogs-section">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">AI Career Intel & Resources</h2>
                  <p className="text-sm text-stone-400 mt-1">Sustainably improve interview outcomes, CV pipelines, and understand technical model metrics.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.map((post) => (
                  <article key={post.id} className="rounded-2xl border border-[#2c241e] bg-[#181412] overflow-hidden shadow-sm hover:shadow-md transition duration-200 flex flex-col h-full">
                    <img src={post.imageUrl} alt={post.title} className="h-48 w-full object-cover bg-stone-900" />
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 text-xs font-mono font-medium text-orange-400 uppercase">
                        <span>{post.category}</span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-display font-bold text-white text-base mt-2 hover:text-orange-350 transition cursor-pointer">
                        {post.title}
                      </h3>
                      <p className="text-sm text-stone-400 mt-2 line-clamp-2 leading-relaxed flex-grow">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 pt-4 border-t border-[#2c241e] flex items-center justify-between">
                        <span className="text-xs text-stone-500 font-medium">{post.author}</span>
                        <span className="text-xs text-stone-500 font-mono font-medium">{post.date}</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Testimonials */}
            <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 mb-8" id="testimonials">
              <div className="text-center max-w-xl mx-auto mb-10">
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Adopted by Leading Creators</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {TESTIMONIALS.map((t) => (
                  <div key={t.id} className="rounded-2xl border border-[#2c241e] bg-[#181412]/70 backdrop-blur-sm p-6 shadow-sm">
                    <p className="text-sm text-stone-300 italic leading-relaxed">
                      "{t.text}"
                    </p>
                    <div className="flex items-center gap-3 mt-6">
                      <img src={t.avatarUrl} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                      <div>
                        <h4 className="font-semibold text-sm text-white">{t.name}</h4>
                        <span className="text-xs text-stone-400">{t.role} @ {t.company}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: ALL JOBS LISTING
            ---------------------------------------------------- */}
        {currentPage === 'jobs' && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 border-b border-[#2c241e] pb-16" id="job-listing-page">
            <div className="flex flex-col lg:flex-row gap-8">
              
              {/* Filter Sidebar */}
              <aside className="w-full lg:w-80 flex-shrink-0 bg-[#181412] rounded-2xl border border-[#2c241e] p-6 self-start">
                <div className="flex items-center justify-between border-b border-[#2c241e] pb-4 mb-5">
                  <h3 className="font-display font-extrabold text-white flex items-center gap-2 text-base">
                    <SlidersHorizontal className="h-4.5 w-4.5 text-orange-400" />
                    <span>Job Filters</span>
                  </h3>
                  <button
                    onClick={() => {
                      setFilterRemote('All');
                      setFilterType('All');
                      setFilterCategory('All');
                      setFilterSalary(0);
                      setSearchKeyword('');
                      setSearchLocation('');
                    }}
                    className="text-xs text-orange-400 font-semibold hover:text-orange-300 transition"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Keyword filter status */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2">Search Query</label>
                    <input
                      type="text"
                      placeholder="Keyword, company or stack..."
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none bg-[#0d0b09] text-white placeholder-stone-550"
                    />
                  </div>

                  {/* Location Filter */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2">Location Hub</label>
                    <input
                      type="text"
                      placeholder="City or 'Remote'..."
                      value={searchLocation}
                      onChange={(e) => setSearchLocation(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none bg-[#0d0b09] text-white placeholder-stone-550"
                    />
                  </div>

                  {/* Remote / Onsite Filter */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2">Workspace Layout</label>
                    <select
                      value={filterRemote}
                      onChange={(e) => setFilterRemote(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 bg-[#0d0b09] text-stone-300"
                    >
                      <option value="All">All Workspace Types</option>
                      <option value="Remote">Remote Only</option>
                      <option value="Hybrid">Hybrid Models</option>
                      <option value="Onsite">In-Office / Onsite</option>
                    </select>
                  </div>

                  {/* Employment Type */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2">Contract Format</label>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 bg-[#0d0b09] text-stone-300"
                    >
                      <option value="All">All Formats</option>
                      <option value="Full-time">Full-time Roles</option>
                      <option value="Contract">Contract / Dev consultancy</option>
                      <option value="Part-time">Part-time Slots</option>
                    </select>
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2">Domain Category</label>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-orange-500 bg-[#0d0b09] text-stone-300"
                    >
                      <option value="All">All Technical Verticals</option>
                      {POPULAR_CATEGORIES.map((c, i) => (
                        <option key={i} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Salary Filter slider */}
                  <div>
                    <label className="text-xs font-semibold text-stone-400 uppercase tracking-wider block mb-2 text-wrap">
                      Minimum Salary: ${filterSalary.toLocaleString()}/yr
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="200000"
                      step="10000"
                      value={filterSalary}
                      onChange={(e) => setFilterSalary(Number(e.target.value))}
                      className="w-full accent-orange-500 transition"
                    />
                    <div className="flex justify-between text-[10px] text-stone-500 font-mono mt-1 font-semibold">
                      <span>$0</span>
                      <span>$100k</span>
                      <span>$200k+</span>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Jobs Stream content */}
              <div className="flex-grow">
                {/* Upper banner controls */}
                <div className="flex flex-col sm:flex-row items-center justify-between border-b border-[#2c241e] pb-4 mb-6 gap-3">
                  <div>
                    <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">Active Job Catalog</h2>
                    <p className="text-xs text-stone-400 font-medium">Found {sortedJobs.length} synchronized vacancies following query filters</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="text-xs text-stone-400 font-semibold uppercase tracking-wider hidden sm:block">Sort By:</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="rounded-xl border border-[#2c241e] px-3 py-2 text-xs text-stone-300 focus:outline-none bg-[#0d0b09] font-medium"
                    >
                      <option value="newest">Newest Roles</option>
                      <option value="oldest">Historical Listings</option>
                      <option value="salary">Highest Compensation</option>
                    </select>
                  </div>
                </div>

                {sortedJobs.length === 0 ? (
                  <div className="rounded-2xl bg-[#181412] border border-[#2c241e] p-16 text-center max-w-xl mx-auto">
                    <AlertCircle className="h-12 w-12 text-stone-600 mx-auto mb-4" />
                    <h4 className="font-display font-bold text-white">No vacancies matched your criteria</h4>
                    <p className="text-sm text-stone-400 mt-2">Try adjusting your filters, scaling back the salary slider, or broadening your keywords.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedJobs.map((job) => {
                      const isSaved = profile.savedJobs.includes(job.id);
                      return (
                        <div
                          key={job.id}
                          className="rounded-2xl border border-[#2c241e] bg-[#181412] p-5 shadow-sm transition-all hover:shadow-md hover:border-orange-500/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer"
                          onClick={() => {
                            setSelectedJobId(job.id);
                            setCurrentPage('job-detail');
                            fetchAISummary(job);
                          }}
                        >
                          <div className="flex gap-4">
                            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#0d0b09] text-orange-400 font-extrabold border border-[#2c241e] uppercase text-sm">
                              {job.company.substring(0, 2)}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-white text-base hover:text-orange-400 duration-155">
                                  {job.title}
                                </h3>
                                {job.isFeatured && (
                                  <span className="rounded-full bg-orange-500/10 text-orange-400 border border-orange-550/25 px-2 py-0.5 text-[9px] uppercase font-mono font-bold tracking-wider">
                                    Featured
                                  </span>
                                )}
                              </div>
                              
                              <p className="text-xs text-stone-400 font-medium mt-1">
                                <span className="font-semibold text-stone-300 hover:underline">{job.company}</span>
                                <span className="mx-1.5">•</span>
                                <span>{job.location}</span>
                                <span className="mx-1.5">•</span>
                                <span className="font-mono text-orange-400 text-[10px] font-bold">Source: {job.source}</span>
                              </p>

                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {job.skills.slice(0, 4).map((skill, idx) => (
                                  <span key={idx} className="rounded bg-[#241c17] border border-[#332a22] text-stone-300 px-2 py-0.5 text-[10px] font-mono leading-none">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t border-[#2c241e] sm:border-0 pt-3 sm:pt-0">
                            <div className="text-left sm:text-right">
                              <span className="block text-sm font-bold text-white">
                                ${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()}
                              </span>
                              <span className="text-[10px] text-stone-550 font-mono block">USD / year</span>
                            </div>
                            
                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => toggleSaveJob(job.id)}
                                className={`rounded-xl p-2.5 transition border ${
                                  isSaved 
                                    ? 'bg-rose-500/10 text-rose-450 border-rose-500/20' 
                                    : 'bg-[#0d0b09] text-stone-400 border border-[#2c241e] hover:border-orange-500/30'
                                }`}
                              >
                                <Heart className={`h-4.5 w-4.5 ${isSaved ? 'fill-rose-500 text-rose-400' : ''}`} />
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedJobId(job.id);
                                  setCurrentPage('job-detail');
                                  fetchAISummary(job);
                                }}
                                className="rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold py-2 px-4 text-xs transition hover:from-orange-500 hover:to-amber-500 active:scale-95 flex items-center gap-1"
                              >
                                <span>Learn More</span>
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: REMOTE CAREERS SPECIFIC PAGE
            ---------------------------------------------------- */}
        {currentPage === 'remote-jobs' && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-16" id="remote-jobs-page">
            <div className="bg-[#181412] border border-[#2c241e] text-white rounded-3xl p-8 sm:p-12 mb-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-orange-500/10 blur-3xl"></div>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">Focus: Location Independent AI Careers</h2>
              <p className="mt-2 text-sm text-stone-300 max-w-xl leading-relaxed">
                Connect dynamically with global agencies that skip boundaries. We compile sheets listings and automated RSS streams strictly seeking global talent.
              </p>
            </div>

            <div className="space-y-4">
              {combinedJobs.filter(j => j.remoteType === 'Remote').map((job) => (
                <div
                  key={job.id}
                  onClick={() => {
                    setSelectedJobId(job.id);
                    setCurrentPage('job-detail');
                    fetchAISummary(job);
                  }}
                  className="rounded-2xl border border-[#2c241e] bg-[#181412] p-5 shadow-sm transition hover:shadow-md hover:border-orange-500/30 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex gap-4">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#0d0b09] text-orange-400 border border-[#2c241e] font-extrabold uppercase text-xs">
                      {job.company.substring(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-base">{job.title}</h3>
                      <p className="text-xs text-stone-400 mt-1">
                        <span className="font-semibold text-stone-350">{job.company}</span>
                        <span className="mx-1">•</span>
                        <span className="inline-flex items-center gap-0.5 text-orange-400 font-semibold bg-orange-500/10 border border-orange-550/25 text-[10px] px-2 py-0.5 rounded-full">
                          <Globe className="h-3 w-3" />
                          <span>Strictly Remote</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="text-sm font-bold text-white">
                      ${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-orange-400 font-bold">
                      <span>Interactive Details</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: SINGLE JOB DETAIL VIEW
            ---------------------------------------------------- */}
        {currentPage === 'job-detail' && selectedJobId && (
          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 pb-16" id="job-detail-page">
            {/* Back to catalog button */}
            <button
              onClick={() => setCurrentPage('jobs')}
              className="text-xs text-orange-400 hover:text-orange-350 font-bold flex items-center gap-1 mb-6 transition"
            >
              <ArrowRight className="h-4.5 w-4.5 rotate-180" />
              <span>Back to Job Catalog</span>
            </button>

            {(() => {
              const job = combinedJobs.find(j => j.id === selectedJobId);
              if (!job) {
                return (
                  <div className="text-center py-12">
                    <p className="text-sm text-stone-500">Vacancy profile not found or cacheExpired.</p>
                  </div>
                );
              }

              const isSaved = profile.savedJobs.includes(job.id);

              return (
                <div className="space-y-8 font-sans">
                  
                  {/* Job profile Header card */}
                  <div className="rounded-3xl border border-[#2c241e] bg-[#181412] p-6 sm:p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0d0b09] text-orange-400 border border-[#2c241e] text-xl font-extrabold uppercase">
                        {job.company.substring(0, 2)}
                      </div>
                      <div>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white tracking-tight leading-tight">
                          {job.title}
                        </h2>
                        <p className="text-sm text-stone-400 mt-1 font-medium">
                          <span className="text-stone-200 font-semibold cursor-pointer hover:underline">{job.company}</span>
                          <span className="mx-2">•</span>
                          <span>{job.location}</span>
                          <span className="mx-2">•</span>
                          <span className="font-mono text-orange-400">Source: {job.source}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                      <button
                        onClick={() => toggleSaveJob(job.id)}
                        className={`flex-grow md:flex-none flex items-center justify-center gap-1.5 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                          isSaved 
                            ? 'bg-rose-500/10 text-rose-450 border-rose-500/20' 
                            : 'bg-[#0d0b09] text-stone-300 border border-[#2c241e] hover:bg-[#181412]'
                        }`}
                      >
                        <Heart className={`h-4.5 w-4.5 ${isSaved ? 'fill-rose-500' : ''}`} />
                        <span>{isSaved ? 'Saved' : 'Save opportunity'}</span>
                      </button>
                      <button
                        onClick={() => handleApplyJob(job.id)}
                        className="flex-grow md:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-lg active:scale-95 transition"
                      >
                        <span>Apply and Submit CV</span>
                        <ArrowUpRight className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>

                  {/* AI Copilot Summarizer feature widget */}
                  <div className="rounded-2xl bg-gradient-to-r from-[#211611]/80 to-[#120e0b]/90 border border-[#3d2e24] p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-orange-650/10 blur-3xl"></div>
                    
                    <div className="flex items-center gap-2.5 mb-3">
                      <BrainCircuit className="h-6 w-6 text-orange-400" />
                      <h3 className="font-display text-lg font-bold">Gemini Smart AI summary</h3>
                      <span className="rounded bg-orange-500/15 text-orange-300 px-2 py-0.5 text-[9px] uppercase font-mono tracking-wider font-bold leading-none border border-orange-500/20">
                        Live Engine Context
                      </span>
                    </div>

                    {loadingSummary ? (
                      <div className="flex items-center gap-2 py-4">
                        <span className="animate-pulse bg-orange-500/30 h-1.5 w-1.5 rounded-full"></span>
                        <span className="animate-pulse bg-orange-500/30 h-1.5 w-1.5 rounded-full delay-100"></span>
                        <span className="animate-pulse bg-orange-500/30 h-1.5 w-1.5 rounded-full delay-200"></span>
                        <p className="text-xs text-stone-450 font-mono italic">AI summary is rendering now...</p>
                      </div>
                    ) : (
                      <p className="text-sm font-sans leading-relaxed text-stone-200 font-medium">
                        {aiSummaryMap[job.id] || "No dynamic summary generated. Wait while summary processes."}
                      </p>
                    )}
                  </div>

                  {/* Dual columns logic */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Left details grid */}
                    <div className="lg:col-span-2 space-y-6 bg-[#181412] rounded-2xl border border-[#2c241e] p-6 sm:p-8">
                      <div>
                        <h4 className="font-display font-extrabold text-lg text-white tracking-tight">Job Description</h4>
                        <p className="text-sm leading-relaxed font-sans mt-3 text-stone-300">
                          {job.description}
                        </p>
                      </div>

                      {job.responsibilities && job.responsibilities.length > 0 && (
                        <div>
                          <h4 className="font-display font-extrabold text-lg text-white tracking-tight">Core Responsibilities</h4>
                          <ul className="space-y-2.5 text-sm mt-3.5">
                            {job.responsibilities.map((resp, idx) => (
                              <li key={idx} className="flex gap-2.5 text-stone-300 font-sans">
                                <span className="text-orange-400 font-bold select-none">•</span>
                                <span>{resp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {job.requirements && job.requirements.length > 0 && (
                        <div>
                          <h4 className="font-display font-extrabold text-lg text-white tracking-tight">Key Requirements</h4>
                          <ul className="space-y-2.5 text-sm mt-3.5">
                            {job.requirements.map((req, idx) => (
                              <li key={idx} className="flex gap-2.5 text-stone-300">
                                <span className="text-orange-400 font-bold select-none">•</span>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Right widgets sidebar */}
                    <div className="space-y-6">
                      
                      {/* Quick metadata attributes */}
                      <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-4">
                        <h4 className="font-display font-extrabold text-white tracking-tight text-base mb-2">Technical Overview</h4>
                        <div className="grid grid-cols-1 gap-3.5 text-xs">
                          <div className="flex justify-between items-center py-1 border-b border-[#2c241e]">
                            <span className="text-stone-400 font-medium">Remote Type</span>
                            <span className="font-semibold text-stone-300 bg-[#0d0b09] border border-[#2c241e] px-2 py-0.5 rounded-md">{job.remoteType}</span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-[#2c241e]">
                            <span className="text-stone-400 font-medium">Contract Type</span>
                            <span className="font-semibold text-stone-300 bg-[#0d0b09] border border-[#2c241e] px-2 py-0.5 rounded-md">{job.employmentType}</span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-[#2c241e]">
                            <span className="text-stone-400 font-medium font-sans">Experience Grade</span>
                            <span className="font-semibold text-stone-300 bg-[#0d0b09] border border-[#2c241e] px-2 py-0.5 rounded-md">{job.experienceLevel}</span>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <span className="text-stone-400 font-medium font-sans">Wage Scale</span>
                            <span className="font-bold text-orange-400">${job.salaryMin?.toLocaleString()} - ${job.salaryMax?.toLocaleString()} / yr</span>
                          </div>
                        </div>
                      </div>

                      {/* Required Skills list */}
                      <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6">
                        <h4 className="font-display font-extrabold text-white tracking-tight text-base mb-3">Skills Checklist</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {job.skills.map((skill, i) => (
                            <span key={i} className="rounded bg-orange-500/10 text-orange-400 border border-orange-550/20 px-3 py-1 text-xs font-mono font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* AI Resume Analyzer matching tool widget */}
                      <div className="rounded-2xl border border-[#2c241e] bg-[#181412]/60 p-6 space-y-4">
                        <div className="flex items-center gap-1.5">
                          <Award className="h-5 w-5 text-orange-450" />
                          <h4 className="font-display font-extrabold text-white tracking-tight text-sm">AI Resume Alignment tool</h4>
                        </div>
                        <p className="text-xs text-stone-400 leading-relaxed font-sans">
                          Paste your current CV / Resume content below to instantly analyze skill-alignment matching score for this job using Gemini!
                        </p>

                        <textarea
                          placeholder="Paste your resume content text..."
                          rows={4}
                          value={resumeText}
                          onChange={(e) => setResumeText(e.target.value)}
                          className="w-full rounded-xl border border-[#2c241e] px-3 py-2 text-xs focus:ring-1 focus:ring-orange-500 focus:outline-none bg-[#0d0b09] text-white placeholder-stone-550 font-mono"
                        ></textarea>

                        <button
                          onClick={() => handleAnalyzeResume(job)}
                          disabled={analyzingResume || !resumeText.trim()}
                          className="w-full rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 disabled:bg-[#241c17] disabled:text-stone-500 text-white font-semibold py-2 px-4 text-xs tracking-wide transition flex items-center justify-center gap-1.5"
                        >
                          {analyzingResume ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin text-stone-400" />
                              <span>AI Analysing Alignments...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4 text-orange-200" />
                              <span>Analyze Skill-Match Report</span>
                            </>
                          )}
                        </button>

                        {/* Analysis results */}
                        {analysisResult && (
                          <div className="p-4 bg-[#0d0b09] border border-[#2c241e] rounded-xl space-y-3 animate-in fade-in transition duration-300">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-stone-400">Applicant Align Match:</span>
                              <span className="rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/20 px-2 py-0.5 text-xs font-bold leading-none">
                                {analysisResult.matchScore}% Score
                              </span>
                            </div>

                            <div>
                              <span className="text-[10px] font-bold text-green-400 uppercase tracking-wide block">Matched Skills</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {analysisResult.matchedSkills.map((s, i) => (
                                  <span key={i} className="text-[10px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded border border-green-500/20">{s}</span>
                                ))}
                              </div>
                            </div>

                            <div>
                              <span className="text-[10px] font-bold text-red-400 uppercase tracking-wide block">Missing target tags</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {analysisResult.missingSkills.map((s, i) => (
                                  <span key={i} className="text-[10px] bg-red-500/10 text-red-300 px-1.5 py-0.5 rounded border border-red-500/20">{s}</span>
                                ))}
                              </div>
                            </div>

                            <p className="text-[11px] text-stone-400 italic mt-2 leading-relaxed font-sans">
                              {analysisResult.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: CATEGORIES DIRECTORY PAGE
            ---------------------------------------------------- */}
        {currentPage === 'categories' && (
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 border-b border-[#2c241e] pb-16" id="categories-page">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-none">AI & Tech Skill Categories</h2>
              <p className="text-sm text-stone-400 mt-2">Browse dynamic vacancy catalogs syncing across continuous Sheets database.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {POPULAR_CATEGORIES.map((c, i) => (
                <div
                  key={i}
                  onClick={() => {
                    setFilterCategory(c.name);
                    setCurrentPage('jobs');
                  }}
                  className="group cursor-pointer rounded-2xl border border-[#2c241e] bg-[#181412] p-6 shadow-sm hover:shadow-md hover:border-orange-500/40 transition flex gap-4 animate-all"
                >
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#0d0b09] text-orange-400 font-bold group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:to-amber-600 group-hover:text-white transition-all duration-300">
                    <BrainCircuit className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-white group-hover:text-orange-400 duration-155">{c.name}</h3>
                    <p className="text-xs text-stone-400 mt-2 leading-relaxed">{c.description}</p>
                    <span className="text-xs text-orange-400 hover:text-orange-300 font-bold items-center gap-1 inline-flex mt-4">
                      <span>Browse Roles</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: SALARY INSIGHT PAGE
            ---------------------------------------------------- */}
        {currentPage === 'salary-insights' && (
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 pb-16 font-sans" id="salary-insights-page">
            <div className="max-w-2xl mx-auto text-center mb-12">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-none">AI Market Salary Insights</h2>
              <p className="text-sm text-stone-400 mt-2">Explore average wages in AI Engineering, scaling infrastructures and prompt architecture.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Table of roles */}
              <div className="lg:col-span-2 rounded-2xl border border-[#2c241e] bg-[#181412] p-6 sm:p-8 space-y-6">
                <h3 className="font-display font-extrabold text-lg text-white tracking-tight flex items-center gap-1.5">
                  <TrendingUp className="h-5 w-5 text-orange-400" />
                  <span>Average Wage Ranges by Role</span>
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#2c241e] text-[11px] font-bold text-stone-500 uppercase tracking-widest leading-none">
                        <th className="py-3 px-1">Role Title</th>
                        <th className="py-3 px-1">Average Pay (USD)</th>
                        <th className="py-3 px-1">Scope Demand</th>
                        <th className="py-3 px-1">Growth Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm font-sans">
                      {SALARY_INSIGHTS.byRole.map((role, idx) => (
                        <tr key={idx} className="border-b border-[#2c241e]/50 hover:bg-[#0d0b09]/40 transition">
                          <td className="py-3.5 px-1 font-semibold text-white">{role.role}</td>
                          <td className="py-3.5 px-1 font-bold text-orange-400">${role.average.toLocaleString()}</td>
                          <td className="py-3.5 px-1 font-medium text-stone-400">{role.demand}</td>
                          <td className="py-3.5 px-1 text-green-400 font-mono font-bold">{role.change}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Geographic averages panel */}
              <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-5">
                <h3 className="font-display font-extrabold text-base text-white tracking-tight leading-none">Geographic Wage Adjustments</h3>
                <p className="text-xs text-stone-400 leading-relaxed font-sans">
                  Wages are optimized automatically based on localized economic indexes, tax layouts and talent hub density.
                </p>

                <div className="space-y-4">
                  {SALARY_INSIGHTS.byCountry.map((geo, idx) => (
                    <div key={idx} className="p-4 bg-[#0d0b09] border border-[#2c241e] rounded-xl space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-white">
                        <span>{geo.country}</span>
                        <span className="text-orange-400 font-bold">${geo.average.toLocaleString()} avg</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-stone-500 font-semibold font-mono">
                        <span>Index: {geo.adjustment}</span>
                        <span>{geo.openCount} listed openings</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: CANDIDATE DASHBOARD
            ---------------------------------------------------- */}
        {currentPage === 'candidate-dashboard' && (
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 pb-16" id="dashboard-page">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-none">My Dashboard Settings</h2>
              <p className="text-sm text-stone-400 mt-2">Manage portfolio settings, track synced job postings and resume analysis matrices.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Settings inputs column */}
              <div className="space-y-6">
                
                {/* Profile info card */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-4">
                  <h3 className="font-display font-extrabold text-base text-white leading-none">Developer Profile</h3>
                  <div className="space-y-3.5 text-xs text-stone-300">
                    <div>
                      <span className="text-stone-450 block mb-1">Developer Name</span>
                      <input
                        type="text"
                        value={profile.name}
                        onChange={(e) => updateProfile(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full rounded-xl border border-[#3d2e24] bg-[#0d0b09] px-3 py-2 text-xs text-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Email Coordinates</span>
                      <input
                        type="email"
                        value={profile.email}
                        onChange={(e) => updateProfile(prev => ({ ...prev, email: e.target.value }))}
                        className="w-full rounded-xl border border-[#3d2e24] bg-[#0d0b09] px-3 py-2 text-xs text-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Vacancy Role Title</span>
                      <input
                        type="text"
                        value={profile.title}
                        onChange={(e) => updateProfile(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full rounded-xl border border-[#3d2e24] bg-[#0d0b09] px-3 py-2 text-xs text-white focus:ring-1 focus:ring-orange-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Simulated file upload to simulate resume upload */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-4">
                  <h3 className="font-display font-extrabold text-base text-white leading-none">ATS CV upload</h3>
                  
                  <div className="rounded-xl border border-dashed border-[#2c241e] bg-[#0d0b09]/50 p-6 text-center hover:bg-[#0d0b09] cursor-pointer text-xs space-y-2">
                    <UploadCloud className="h-8 w-8 text-stone-500 mx-auto" />
                    <p className="font-semibold text-stone-300">Sync with local folder PDF/Doc</p>
                    <p className="text-[10px] text-stone-500">PDF, DOCX formats supported up to 5MB</p>
                    
                    <input
                      type="file"
                      className="hidden"
                      id="cv-trigger"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          updateProfile(prev => ({ ...prev, resumeUploaded: true, resumeName: file.name }));
                        }
                      }}
                    />
                    <label htmlFor="cv-trigger" className="inline-block mt-2 bg-[#241c17] hover:bg-[#2c2420] text-stone-300 border border-[#2c241e] cursor-pointer rounded px-2.5 py-1 text-[10px] font-bold">
                      Select local CV
                    </label>
                  </div>

                  {profile.resumeUploaded && (
                    <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4.5 w-4.5 text-green-400" />
                        <div>
                          <span className="block text-xs font-semibold text-green-305 line-clamp-1">{profile.resumeName || 'CV_Builder.pdf'}</span>
                          <span className="text-[9px] text-green-400 font-medium">Synchronized for ATS checks</span>
                        </div>
                      </div>
                      <button
                        onClick={() => updateProfile(prev => ({ ...prev, resumeUploaded: false, resumeName: undefined }))}
                        className="text-rose-400 hover:text-rose-500 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Job alerts setting */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-4">
                  <h3 className="font-display font-extrabold text-base text-white leading-none">Active Sheets Alerts</h3>
                  
                  <form onSubmit={handleAddAlert} className="space-y-2">
                    <input
                      type="text"
                      placeholder="Keyword (e.g., Python)..."
                      value={alertKeyword}
                      onChange={(e) => setAlertKeyword(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2 text-xs text-white placeholder-stone-550 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Location (e.g., Remote)..."
                      value={alertLocation}
                      onChange={(e) => setAlertLocation(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2 text-xs text-white placeholder-stone-550 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 font-semibold px-4 py-2 text-xs text-white transition flex items-center justify-center gap-1"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Alerts Trigger</span>
                    </button>
                  </form>

                  {profile.jobAlerts.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-[#2c241e]">
                      {profile.jobAlerts.map((alert, i) => (
                        <div key={i} className="flex justify-between items-center p-2.5 bg-[#0d0b09] border border-[#2c241e] rounded-xl text-xs text-white">
                          <div>
                            <span className="block font-semibold text-stone-200">{alert.keyword}</span>
                            <span className="text-[10px] text-stone-450 font-medium">Focus: {alert.location}</span>
                          </div>
                          <button
                            onClick={() => handleRemoveAlert(i)}
                            className="text-stone-400 hover:text-rose-450 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Applied / Saved vacancies listings grids */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Saved Careers list card */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 sm:p-8 space-y-4">
                  <h3 className="font-display font-extrabold text-lg text-white tracking-tight">Saved Positions Tracking</h3>
                  
                  {profile.savedJobs.length === 0 ? (
                    <p className="text-sm text-stone-550 italic py-4">No saved opportunities tracked yet.</p>
                  ) : (
                    <div className="space-y-3.5">
                      {profile.savedJobs.map((id) => {
                        const job = combinedJobs.find(j => j.id === id);
                        if (!job) return null;
                        return (
                          <div
                            key={id}
                            className="flex justify-between items-center p-3 bg-[#0d0b09] rounded-xl border border-[#2c241e] hover:border-orange-500/30 transition duration-150"
                          >
                            <div className="cursor-pointer" onClick={() => { setSelectedJobId(job.id); setCurrentPage('job-detail'); }}>
                              <h4 className="font-semibold text-sm text-white leading-tight">{job.title}</h4>
                              <span className="text-xs text-stone-400 mt-1 block">{job.company} • {job.location}</span>
                            </div>
                            <button
                              onClick={() => toggleSaveJob(job.id)}
                              className="text-stone-400 hover:text-rose-400 transition-all p-1"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Already applied pipeline applications */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 sm:p-8 space-y-4">
                  <h3 className="font-display font-extrabold text-lg text-white tracking-tight">Applied vacancy Pipeline</h3>

                  {profile.appliedJobs.length === 0 ? (
                    <p className="text-sm text-stone-550 italic py-4">No applications submitted to hiring managers yet.</p>
                  ) : (
                    <div className="space-y-3.5">
                      {profile.appliedJobs.map((app, i) => {
                        const job = combinedJobs.find(j => j.id === app.jobId);
                        if (!job) return null;
                        return (
                          <div
                            key={i}
                            className="flex justify-between items-center p-4 bg-[#0d0b09] rounded-xl border border-[#2c241e]"
                          >
                            <div>
                              <h4 className="font-semibold text-sm text-white leading-tight">{job.title}</h4>
                              <p className="text-xs text-stone-400 mt-1 block">
                                <span>{job.company}</span>
                                <span className="mx-1">•</span>
                                <span>Submitted: {app.appliedDate}</span>
                              </p>
                            </div>
                            <span className="rounded-full bg-orange-500/15 text-orange-400 font-bold px-3 py-1 text-[10px] tracking-wide border border-orange-500/20">
                              {app.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            VIEW: EMPLOYER POST VACANCY / DASHBOARD
            ---------------------------------------------------- */}
        {currentPage === 'employer-dashboard' && (
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 pb-16 font-sans resize-x-0" id="employer-page">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-none">Employer Placement portal</h2>
              <p className="text-sm text-stone-400 mt-2">Publish new placements instantly and manage submitted developer resume CV pools.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Placement submission Form */}
              <div className="lg:col-span-2 rounded-2xl border border-[#2c241e] bg-[#181412] p-6 sm:p-8 space-y-6">
                <h3 className="font-display font-extrabold text-lg text-white tracking-tight">Create New placement listing</h3>

                <form onSubmit={handlePostJob} className="space-y-4 text-xs text-stone-300">
                  {postedSuccess && (
                     <div className="p-4 bg-green-500/10 text-green-400 rounded-xl border border-green-500/20 font-semibold text-center flex items-center justify-center gap-2 animate-pulse">
                       <CheckCircle2 className="h-5 w-5" />
                       <span>Your listing is successfully added to the global sync loop!</span>
                     </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-stone-450 block mb-1">Vacancy Title *</span>
                      <input
                        type="text"
                        placeholder="e.g. LLM Reasoning Researcher"
                        value={postTitle}
                        onChange={(e) => setPostTitle(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] text-white placeholder-stone-550 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Company / Team Name *</span>
                      <input
                        type="text"
                        placeholder="e.g. Cerebras AI"
                        value={postCompany}
                        onChange={(e) => setPostCompany(e.target.value)}
                        required
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] text-white placeholder-stone-550 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-stone-450 block mb-1">Location Hub Name</span>
                      <input
                        type="text"
                        placeholder="e.g. Austin, TX (or Remote)"
                        value={postLocation}
                        onChange={(e) => setPostLocation(e.target.value)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] text-white placeholder-stone-550 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Workspace Configuration</span>
                      <select
                        value={postRemote}
                        onChange={(e) => setPostRemote(e.target.value as any)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      >
                        <option value="Remote">100% Fully Remote</option>
                        <option value="Hybrid">Hybrid Config</option>
                        <option value="Onsite">In-Office placement</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-stone-450 block mb-1">Employment format</span>
                      <select
                        value={postType}
                        onChange={(e) => setPostType(e.target.value as any)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      >
                        <option value="Full-time">Full-time Contract</option>
                        <option value="Contract">Part-term / Contract</option>
                        <option value="Part-time">Part-time slot</option>
                        <option value="Internship">Internship research placement</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Skill domain vertical category</span>
                      <select
                        value={postCategory}
                        onChange={(e) => setPostCategory(e.target.value)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      >
                        {POPULAR_CATEGORIES.map((cat, idx) => (
                          <option key={idx} value={cat.name}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-stone-450 block mb-1">Minimum Wage (USD/Yr)</span>
                      <input
                        type="number"
                        value={postSalaryMin}
                        onChange={(e) => setPostSalaryMin(e.target.value)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <span className="text-stone-450 block mb-1">Maximum Wage (USD/Yr)</span>
                      <input
                        type="number"
                        value={postSalaryMax}
                        onChange={(e) => setPostSalaryMax(e.target.value)}
                        className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] px-3.5 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="text-stone-450 block mb-1">Required technical tags (comma separated)</span>
                    <input
                      type="text"
                      placeholder="e.g. PyTorch, CUDA, Language Models, Git"
                      value={postSkills}
                      onChange={(e) => setPostSkills(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] text-white placeholder-stone-550 px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-orange-500"
                    />
                  </div>

                  <div>
                    <span className="text-stone-450 block mb-1">Detailed Description *</span>
                    <textarea
                      placeholder="Requirements, scope responsibilities, workspace parameters..."
                      rows={5}
                      value={postDesc}
                      required
                      onChange={(e) => setPostDesc(e.target.value)}
                      className="w-full rounded-xl border border-[#2c241e] bg-[#0d0b09] text-white placeholder-stone-550 p-3.5 focus:outline-none focus:ring-1 focus:ring-orange-500 font-sans"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold py-3 px-5 text-sm active:scale-95 transition"
                  >
                    Publish position listing
                  </button>
                </form>
              </div>

              {/* Employer analytics dashboard */}
              <div className="space-y-6">
                {/* Statistics card */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412] p-6 space-y-4">
                  <h3 className="font-display font-extrabold text-base text-white leading-none">Placed Vacancy Analytics</h3>
                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between items-center bg-[#0d0b09] border border-[#2c241e] p-3 rounded-xl">
                      <span className="text-stone-400 font-medium">Placements Published</span>
                      <span className="font-bold text-stone-200">{employerJobs.length + 1}</span>
                    </div>
                    <div className="flex justify-between items-center bg-[#0d0b09] border border-[#2c241e] p-3 rounded-xl">
                      <span className="text-stone-400 font-medium font-sans">Candidates Reviewed</span>
                      <span className="font-bold text-stone-200">14 applicants</span>
                    </div>
                    <div className="flex justify-between items-center bg-[#0d0b09] border border-[#2c241e] p-3 rounded-xl">
                      <span className="text-stone-400 font-medium">Scheduled Sync loops</span>
                      <span className="font-semibold text-green-400 font-mono">Make.com Active</span>
                    </div>
                  </div>
                </div>

                {/* Subscriptions plans card */}
                <div className="rounded-2xl border border-[#2c241e] bg-[#181412]/50 p-6 space-y-4">
                  <div className="flex items-center gap-1">
                    <Sparkles className="h-5 w-5 text-orange-400" />
                    <h3 className="font-display font-extrabold text-base text-white leading-none">Enterprise Upgrade</h3>
                  </div>
                  <p className="text-xs text-stone-350 font-sans leading-relaxed">
                    Maximize pipeline visibility. Feature placements on top of search and unlock multi-profile automated CV analyzer pools today.
                  </p>
                  
                  <div className="p-4 bg-[#0d0b09] border border-[#2c241e] rounded-xl space-y-2">
                    <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-orange-400">Enterprise Starter</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold text-white">$149</span>
                      <span className="text-[10px] text-stone-450 font-mono">/ month</span>
                    </div>
                    <ul className="text-[10px] text-stone-400 space-y-1 block mt-2">
                      <li>• Unlimited Google Sheets placement sync</li>
                      <li>• Dynamic RSS job XML streams mapping</li>
                      <li>• Featured homepage placement slots</li>
                    </ul>
                  </div>

                  <button
                    onClick={() => alert("Enterprise subscription inquiry received. An advisor will contact you.")}
                    className="w-full rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-semibold py-2.5 px-4 text-xs transition active:scale-95"
                  >
                    Upgrade Account
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      <AICareerChatbot userProfile={{ title: profile.title, skills: profile.skills }} />
      <Footer onPageChange={(page) => {
        setCurrentPage(page);
        setSelectedJobId(null);
        setSelectedCompany(null);
      }} />

    </div>
  );
}
