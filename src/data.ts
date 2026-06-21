/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BlogPost, Testimonial } from './types.js';

export const POPULAR_CATEGORIES = [
  {
    name: "AI & Machine Learning",
    description: "Training model layers, scaling vision outputs, RLHF tuning, and training LLMs.",
    iconName: "BrainCircuit",
    count: 142
  },
  {
    name: "Software Engineering",
    description: "Full stack engineering, API wrappers, performance latency, and backend infra.",
    iconName: "Code2",
    count: 219
  },
  {
    name: "Data Science",
    description: "Vector database indexing, data pipeline analytics, embeddings, and predictive models.",
    iconName: "Database",
    count: 98
  },
  {
    name: "Product Management",
    description: "AI SDK roadmap definition, contextual token economics, and client solutions.",
    iconName: "Layers",
    count: 67
  },
  {
    name: "Marketing",
    description: "SEO algorithmic optimization, content loops, and user acquisition funnels.",
    iconName: "Megaphone",
    count: 84
  },
  {
    name: "Design",
    description: "UX workflows for generative tools, micro-interactions, responsive systems.",
    iconName: "Palette",
    count: 45
  },
  {
    name: "Sales",
    description: "Founding account developers, partnership operations, and API licensing.",
    iconName: "Sparkles",
    count: 32
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    title: 'The Ultimate AI Resume Blueprint for 2026',
    excerpt: 'How to structure your CV to match modern ATS (Applicant Tracking Systems) and get hired by Anthropic, OpenAI, or fast-growing AI scaleups.',
    content: `Securing a job in modern Artificial Intelligence requires demonstrating actual "builder capacity" rather than just reciting generic course certificates. Recruiters are getting thousands of applications daily, and they filter rapidly using automated keywords or scanning for tangible code.

Here are the 3 pillars of a high-converting AI Engineering resume:
1. **Showcase Actual Running Labs**: Instead of just lists of skills, provide clickable links to running Hugging Face spaces or deployed web applets. 
2. **Mention Multi-GPU Metrics**: Write: "Optimized model distributed training over 16x H100 GPU cluster with DeepSpeed, cutting training epochs by 45%" instead of "experienced with PyTorch".
3. **Detail Context Window Management**: Mention how you handled latency and price optimization under large 128k context windows. Explain token-saving prompts or caching mechanisms you implemented.`,
    author: 'Elena Rostova (Lead Recruiter @ TalentedAI)',
    date: 'June 18, 2026',
    readTime: '5 min read',
    category: 'Resume Tips',
    imageUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'blog-2',
    title: 'How to Answer: Fine-Tuning vs. RAG in Interviews',
    excerpt: 'A technical framework for discussing context architectures, latency bounds, and token costs under pressure.',
    content: `One of the most common questions in AI Engineer and ML Product Manager interviews is: "If we need our system to access private financial documents, do you fine-tune a model or build a RAG pipeline?"

Here is the correct framework to structure your answer:
- **RAG for Real-Time Accuracy**: Retrieval Augmented Generation (RAG) is optimal when data updates constantly (e.g., stock grids, updated policies) and you need 100% precision with clear source citations.
- **Fine-Tuning for Style, Syntax, & Behavior**: Fine-tuning should be chosen when you need the model to output a custom syntax, respond in a highly specialized jargon format, or adapt to narrow constraints (e.g., structured medical codes).
- **Cost & Latency Realities**: Fine-tuning requires heavy GPU computational setup, whereas RAG involves vector search indexing (like Pinecone) which can be updated cheaply list-by-list.

To impress the interviewer, outline a hybrid approach: "We use RAG to retrieve live facts, and a lightweight fine-tuned model to parse the outputs and format them cleanly with 99.8% lexical compliance."`,
    author: 'Liam Vance (ML Architect)',
    date: 'June 10, 2026',
    readTime: '8 min read',
    category: 'Interview Preparation',
    imageUrl: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'blog-3',
    title: 'Breaking Into Prompt Engineering As A Creative Designer',
    excerpt: 'The rise of thematic prompt templates and aesthetic UX systems. How to leverage visual literacy into AI carrier paths.',
    content: `Large visual networks (Midjourney, Stable Diffusion, Veo) need prompt-architects who understand visual lighting, focus, camera perspectives, and classic art movements. A software developer might specify "highly detailed, hyperreal", while a trained designer knows to write: "35mm anamorphic wide-angle shot, cinematic golden-hour key light, split-tone cyan/orange grading, 4k digital photography."

Action items to transition from standard design to AI prompt architecture:
1. **Curate an Aesthetic Embed Library**: Catalogue prompts that result in specific spatial proportions or layout constraints.
2. **Build Conditional App Templates**: Use low-code frameworks to bridge custom prompt inputs into elegant UI selectors for non-technical users.
3. **Master Parameter Controls**: In image systems, study seed control, aspect ratio scaling, noise injecting thresholds, and prompt weights (::) to build 100% repeatable output designs.`,
    author: 'Maya Lin (UX Lead @ Midjourney Labs)',
    date: 'May 28, 2026',
    readTime: '6 min read',
    category: 'AI Career Guides',
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=600'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    name: 'Siddharth Patel',
    role: 'ML Engineer',
    company: 'Anthropic Labs',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=85&w=150',
    text: 'Thanks to the direct RSS integrations and public sheets listing, I was able to find a cutting-edge hybrid vision engineering role. The skill extraction tool saved me hours by showing me exactly which CUDA layers to brush up on.'
  },
  {
    id: 't-2',
    name: 'Chloe Tremblay',
    role: 'AI Product Specialist',
    company: 'Synthesia Ecosystem',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=85&w=150',
    text: 'A truly phenomenal job portal. The built-in AI career chatbot gave me actionable, resume-specific advice that literally earned me three major interviews within the same week. Highly recommended for any serious tech builders!'
  }
];

export const SALARY_INSIGHTS = {
  byRole: [
    { role: 'Research ML Scientist', average: 215000, range: '180k - 290k', demand: 'Extreme', change: '+12.4% YoY' },
    { role: 'Large Model Infrastructure Lead', average: 235000, range: '200k - 310k', demand: 'Critical', change: '+18.6% YoY' },
    { role: 'AI Fullstack Integration Engineer', average: 165000, range: '130k - 210k', demand: 'High', change: '+9.2% YoY' },
    { role: 'Generative Prompt Architect', average: 135000, range: '110k - 180k', demand: 'Moderate', change: '+4.5% YoY' },
    { role: 'AI Solutions/Developer Relations PM', average: 175000, range: '145k - 230k', demand: 'High', change: '+7.8% YoY' }
  ],
  byCountry: [
    { country: 'United States (Tech Hubs)', average: 195000, adjustment: '100% of base', openCount: 1245 },
    { country: 'United Kingdom', average: 145000, adjustment: '75% of base', openCount: 421 },
    { country: 'Canada', average: 155000, adjustment: '80% of base', openCount: 382 },
    { country: 'Germany / Western Europe', average: 138000, adjustment: '71% of base', openCount: 298 },
    { country: 'Remote Globally', average: 168000, adjustment: '86% of base', openCount: 890 }
  ]
};
