/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Brain, Heart, Github, Network, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onPageChange: (page: string) => void;
}

export default function Footer({ onPageChange }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#120e0a] text-stone-400 font-sans border-t border-[#2c241e]" id="app-footer">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onPageChange('home')}>
              <div className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-orange-500 to-amber-600 text-white font-bold">
                <Brain className="h-5 w-5" />
              </div>
              <span className="font-display font-bold text-lg text-white tracking-tight">
                AI<span className="text-orange-400">Portal</span>
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed font-sans">
              Deploying real-time connected job boards linking top machine learning creators with cutting-edge enterprises. Fully synchronized with your Make.com RSS and public Google Sheet dashboards.
            </p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              <span className="text-xs text-stone-505 font-mono uppercase tracking-wider font-semibold">
                Make.com RSS: Live Active
              </span>
            </div>
          </div>

          {/* Site Pages list */}
          <div>
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">Core Portal</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => onPageChange('jobs')} className="hover:text-orange-400 transition">Search Jobs</button>
              </li>
              <li>
                <button onClick={() => onPageChange('remote-jobs')} className="hover:text-orange-400 transition">Remote Careers</button>
              </li>
              <li>
                <button onClick={() => onPageChange('categories')} className="hover:text-orange-400 transition">Skill Categories</button>
              </li>
              <li>
                <button onClick={() => onPageChange('salary-insights')} className="hover:text-orange-400 transition">Salary Analytics</button>
              </li>
            </ul>
          </div>

          {/* Resources & Integrations */}
          <div>
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">Integrations</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-1.5 text-stone-400 hover:text-white transition">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange-400" />
                <span>Google Sheet DB Synced</span>
              </li>
              <li className="flex items-center gap-1.5 text-stone-400 hover:text-white transition">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange-400" />
                <span>RSS App XML Stream</span>
              </li>
              <li className="flex items-center gap-1.5 text-stone-400 hover:text-white transition">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange-400" />
                <span>Gemini Pro Analyzer</span>
              </li>
              <li className="flex items-center gap-1.5 text-stone-400 hover:text-white transition">
                <CheckCircle2 className="h-3.5 w-3.5 text-orange-400" />
                <span>Make.com Webhooks Active</span>
              </li>
            </ul>
          </div>

          {/* Legal / Policy */}
          <div>
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">Policies & Help</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#" className="hover:text-orange-400 transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-orange-400 transition">Terms & Employment Standards</a></li>
              <li><a href="#" className="hover:text-orange-400 transition font-sans">Sitemap Structure</a></li>
              <li><a href="#" className="hover:text-orange-400 transition">API Documentation</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom credits */}
        <div className="border-t border-[#2c241e] mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p className="font-sans">
            &copy; {currentYear} AI Job Portal Labs Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            <span>Crafted for</span>
            <Heart className="h-3 w-3 text-orange-500 fill-orange-500" />
            <span>artificial intelligence teams with Sleek Design</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
