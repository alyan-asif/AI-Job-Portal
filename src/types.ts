/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Job {
  id: string;
  title: string;
  company: string;
  logoUrl?: string;
  companyWebsite?: string;
  location: string;
  remoteType: 'Remote' | 'Hybrid' | 'Onsite';
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  experienceLevel: 'Entry-level' | 'Mid-level' | 'Senior' | 'Lead' | 'Executive';
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  category: string;
  datePosted: string;
  isFeatured: boolean;
  isPremium: boolean;
  isTrending: boolean;
  source: 'Sheet' | 'RSS' | 'Manual';
  applyUrl: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
  category: string;
  imageUrl: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface ResumeMatchResult {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  feedback: string;
  recommendations: string[];
}

export interface CandidateProfile {
  name: string;
  email: string;
  title: string;
  skills: string[];
  resumeUploaded: boolean;
  resumeName?: string;
  savedJobs: string[]; // Job IDs
  appliedJobs: { jobId: string; appliedDate: string; status: 'Pending' | 'Reviewing' | 'Interviewing' | 'Offered' | 'Declined' }[];
  jobAlerts: { keyword: string; location: string; frequency: 'Daily' | 'Weekly' }[];
}

export interface EmployerStats {
  jobsPosted: number;
  applicantsCount: number;
  interviewsScheduled: number;
  activePostings: number;
}
