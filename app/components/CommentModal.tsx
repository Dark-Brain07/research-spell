'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useReadContract } from 'wagmi';
import { X, Send, Loader2, User } from 'lucide-react';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';
import { formatAddress, formatTimestamp } from '../lib/utils';

interface CommentModalProps {
  isOpen: boolean;
  onClose: () => void;
  researchId: bigint;
  researchTitle: string;
}

interface Comment {
  id: bigint;
  researchId: bigint;
  author: string;
  content: string;
  timestamp: bigint;
}

export function CommentModal({ isOpen, onClose, researchId, researchTitle }: CommentModalProps) {
  const { address } = useAccount();
  const [comment, setComment] = useState('');

  // Get comments
  const { data: commentsData, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getResearchComments',
    args: [researchId],
  });

  const { writeContract, isPending } = useWriteContract();

  if (!isOpen) return null;

  const comments = (commentsData as Comment[]) || [];

  const handleAddComment = async () => {
    if (!address || !comment.trim()) return;

    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'addComment',
      args: [researchId, comment.trim()],
    }, {
      onSuccess: () => {
        setComment('');
        refetch();
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-xl opacity-50"></div>
        
        {/* Modal content */}
        <div className="relative glass-effect rounded-3xl flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="p-6 border-b border-white/10">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-xl font-bold text-white pr-8">
              Comments
            </h3>
            <p className="text-gray-400 text-sm mt-1 truncate">
              {researchTitle}
            </p>
          </div>

          {/* Comments list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-12">
                <MessageCircle className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-400">No comments yet. Be the first!</p>
              </div>
            ) : (
              comments.map((comment) => (
                <CommentItem key={comment.id.toString()} comment={comment} />
              ))
            )}
          </div>

          {/* Add comment */}
          {address && (
            <div className="p-6 border-t border-white/10">
              <div className="flex space-x-3">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  rows={3}
                  className="flex-1 px-4 py-3 glass-effect rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                />
                <button
                  onClick={handleAddComment}
                  disabled={isPending || !comment.trim()}
                  className="px-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  const { data: userData } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getUser',
    args: [comment.author],
  });

  const username = userData ? (userData as any).username : formatAddress(comment.author);

  return (
    <div className="flex space-x-3">
      <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
        <User className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="flex items-center space-x-2 mb-1">
          <span className="font-semibold text-white text-sm">{username}</span>
          <span className="text-gray-500 text-xs">
            {formatTimestamp(Number(comment.timestamp))}
          </span>
        </div>
        <p className="text-gray-300 text-sm whitespace-pre-wrap">
          {comment.content}
        </p>
      </div>
    </div>
  );
}

// Add missing import
import { MessageCircle } from 'lucide-react';
