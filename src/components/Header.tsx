/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Brain, User, Briefcase, Sparkles, Building2, TrendingUp, Compass } from 'lucide-react';

interface HeaderProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  savedCount: number;
}

export default function Header({ currentPage, onPageChange, savedCount }: HeaderProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Compass },
    { id: 'jobs', label: 'All Jobs', icon: Briefcase },
    { id: 'remote-jobs', label: 'Remote Only', icon: Sparkles },
    { id: 'categories', label: 'Categories', icon: Brain },
    { id: 'salary-insights', label: 'Salary Insights', icon: TrendingUp },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#2c241e] bg-[#120e0a]/95 backdrop-blur-md" id="app-header">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo and branding */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onPageChange('home')} id="logo-trigger">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/20">
            <Brain className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              AI<span className="text-orange-400">Portal</span>
            </span>
            <span className="hidden sm:block text-[10px] font-mono tracking-wider text-stone-500 font-bold uppercase">
              RSS & Sheet Synced
            </span>
          </div>
        </div>

        {/* Navigation links - Desktop */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id || (item.id === 'jobs' && currentPage === 'job-detail');
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-500/10 text-orange-400 border border-orange-505/20'
                    : 'text-stone-300 hover:bg-[#1e1915] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Secondary controls - Dashboard / Employer view / Notifications */}
        <div className="flex items-center gap-3">
          {/* Candidate Dashboard */}
          <button
            onClick={() => onPageChange('candidate-dashboard')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-all ${
              currentPage === 'candidate-dashboard'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white hover:from-orange-500 hover:to-amber-500'
                : 'border border-[#2c241e] text-stone-300 hover:bg-[#1a1512] hover:text-white'
            }`}
          >
            <User className="h-4 w-4" />
            <span className="hidden md:inline">My Settings</span>
            {savedCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-500/20 text-[10px] font-bold text-orange-400">
                {savedCount}
              </span>
            )}
          </button>

          {/* Employer Dashboard */}
          <button
            onClick={() => onPageChange('employer-dashboard')}
            className={`flex items-center gap-1.5 rounded-lg border border-[#2c241e] px-3 py-1.5 text-xs sm:text-sm font-medium text-stone-300 transition-all hover:border-orange-500/30 hover:bg-[#1a1512] ${
              currentPage === 'employer-dashboard' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : ''
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span className="hidden md:inline">Employers</span>
          </button>
        </div>
      </div>

      {/* Navigation - Mobile Tab rail */}
      <div className="flex lg:hidden overflow-x-auto border-t border-[#2c241e] bg-[#120e0a] py-1.5 px-4 scrollbar-none justify-between">
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`flex-none rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                isActive ? 'text-orange-400 font-bold bg-[#1a1512]' : 'text-stone-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
