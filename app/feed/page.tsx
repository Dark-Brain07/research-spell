'use client';

import { useState } from 'react';
import { useReadContract } from 'wagmi';
import { Header } from '../components/Header';
import { ResearchCard } from '../components/ResearchCard';
import { CommentModal } from '../components/CommentModal';
import { TipModal } from '../components/TipModal';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';
import { Loader2, BookOpen, Coffee } from 'lucide-react';

interface Research {
  id: bigint;
  author: string;
  title: string;
  content: string;
  aiModel: string;
  timestamp: bigint;
  likes: bigint;
  commentCount: bigint;
}

export default function FeedPage() {
  const [selectedResearchId, setSelectedResearchId] = useState<bigint | null>(null);
  const [selectedResearchTitle, setSelectedResearchTitle] = useState('');
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);

  // Get all researches
  const { data: researchesData, isLoading } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getAllResearches',
  });

  const researches = (researchesData as Research[]) || [];
  const sortedResearches = [...researches].reverse(); // Newest first

  const handleComment = (researchId: bigint, title: string) => {
    setSelectedResearchId(researchId);
    setSelectedResearchTitle(title);
    setShowCommentModal(true);
  };

  return (
    <main className="min-h-screen">
      <Header />
      
      <div className="pt-24 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-12 text-center">
            <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
              <BookOpen className="w-4 h-4 text-purple-400" />
              <span className="text-purple-300 text-sm font-medium">
                Community Research
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="gradient-text">Research Feed</span>
            </h1>
            
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Explore on-chain research from the community. Like, comment, and engage!
            </p>
          </div>

          {/* Support Banner */}
          <div className="mb-8 relative group cursor-pointer" onClick={() => setShowTipModal(true)}>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
            <div className="relative glass-effect rounded-2xl p-6 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                  <Coffee className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Support Research Spell</h3>
                  <p className="text-sm text-gray-400">Buy us a coffee with USDC</p>
                </div>
              </div>
              <button className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all">
                Support ☕
              </button>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="text-center py-20">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin mx-auto mb-4" />
              <p className="text-gray-400">Loading research...</p>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && sortedResearches.length === 0 && (
            <div className="text-center py-20">
              <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No research yet</h3>
              <p className="text-gray-400 mb-6">Be the first to share your research!</p>
              <a
                href="/"
                className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all"
              >
                Start Researching
              </a>
            </div>
          )}

          {/* Research List */}
          <div className="space-y-6">
            {sortedResearches.map((research) => (
              <ResearchCard
                key={research.id.toString()}
                research={research}
                onComment={(id) => handleComment(id, research.title)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedResearchId && (
        <CommentModal
          isOpen={showCommentModal}
          onClose={() => setShowCommentModal(false)}
          researchId={selectedResearchId}
          researchTitle={selectedResearchTitle}
        />
      )}

      <TipModal
        isOpen={showTipModal}
        onClose={() => setShowTipModal(false)}
      />
    </main>
  );
}
