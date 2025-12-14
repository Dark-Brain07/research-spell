'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Sparkles, BookOpen } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="relative">
              <Sparkles className="w-8 h-8 text-purple-400 group-hover:text-purple-300 transition-colors" />
              <div className="absolute inset-0 bg-purple-500 blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
            </div>
            <span className="text-xl font-bold gradient-text">
              Research Spell
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              href="/"
              className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Research</span>
            </Link>
            <Link 
              href="/feed"
              className="text-gray-300 hover:text-white transition-colors flex items-center space-x-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Feed</span>
            </Link>
          </nav>

          {/* Connect Button */}
          <div className="flex items-center">
            <ConnectButton 
              chainStatus="icon"
              showBalance={false}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
