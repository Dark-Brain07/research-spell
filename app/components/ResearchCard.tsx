'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useReadContract } from 'wagmi';
import { Heart, MessageCircle, User, Clock, Sparkles } from 'lucide-react';
import { formatAddress, formatTimestamp } from '../lib/utils';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';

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

interface ResearchCardProps {
  research: Research;
  onComment?: (researchId: bigint) => void;
}

export function ResearchCard({ research, onComment }: ResearchCardProps) {
  const { address } = useAccount();
  const [showFullContent, setShowFullContent] = useState(false);

  // Check if user has liked
  const { data: hasLiked, refetch: refetchLiked } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'hasUserLiked',
    args: address ? [research.id, address] : undefined,
  });

  // Get author info
  const { data: authorData } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getUser',
    args: [research.author],
  });

  const { writeContract: likeResearch } = useWriteContract();
  const { writeContract: unlikeResearch } = useWriteContract();

  const handleLike = async () => {
    if (!address) return;

    if (hasLiked) {
      unlikeResearch({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'unlikeResearch',
        args: [research.id],
      }, {
        onSuccess: () => refetchLiked(),
      });
    } else {
      likeResearch({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'likeResearch',
        args: [research.id],
      }, {
        onSuccess: () => refetchLiked(),
      });
    }
  };

  const authorUsername = authorData ? (authorData as any).username : formatAddress(research.author);
  const contentPreview = research.content.slice(0, 300);
  const hasMore = research.content.length > 300;

  return (
    <div className="relative group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
      <div className="relative glass-effect rounded-2xl p-6 hover:bg-white/5 transition-colors">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-semibold text-white">{authorUsername}</h4>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Clock className="w-3 h-3" />
                <span>{formatTimestamp(Number(research.timestamp))}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2 text-xs text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full">
            <Sparkles className="w-3 h-3" />
            <span>{research.aiModel}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white mb-3">
          {research.title}
        </h3>

        {/* Content */}
        <div className="text-gray-300 mb-4">
          <p className="whitespace-pre-wrap">
            {showFullContent ? research.content : contentPreview}
            {hasMore && !showFullContent && '...'}
          </p>
          {hasMore && (
            <button
              onClick={() => setShowFullContent(!showFullContent)}
              className="text-purple-400 hover:text-purple-300 text-sm mt-2 font-medium"
            >
              {showFullContent ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-6 pt-4 border-t border-white/10">
          <button
            onClick={handleLike}
            disabled={!address}
            className={`flex items-center space-x-2 transition-colors ${
              hasLiked 
                ? 'text-pink-400 hover:text-pink-300' 
                : 'text-gray-400 hover:text-pink-400'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Heart 
              className={`w-5 h-5 ${hasLiked ? 'fill-current' : ''}`} 
            />
            <span className="font-medium">{research.likes.toString()}</span>
          </button>

          <button
            onClick={() => onComment?.(research.id)}
            disabled={!address}
            className="flex items-center space-x-2 text-gray-400 hover:text-purple-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">{research.commentCount.toString()}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
