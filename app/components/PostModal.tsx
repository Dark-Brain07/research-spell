'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { X, Loader2, Check, Send } from 'lucide-react';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';

interface PostModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
}

export function PostModal({ isOpen, onClose, title, content }: PostModalProps) {
  const { address } = useAccount();
  const [postTitle, setPostTitle] = useState(title);
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');

  // Check if user is registered
  const { data: userData } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'getUser',
    args: address ? [address] : undefined,
  });

  const isUserRegistered = userData ? (userData as any).exists : false;

  const { writeContract: registerUser, data: registerHash, isPending: isRegisterPending } = useWriteContract();
  const { isLoading: isRegisterConfirming, isSuccess: isRegisterSuccess } = useWaitForTransactionReceipt({ 
    hash: registerHash 
  });

  const { writeContract: postResearch, data: postHash, isPending: isPostPending } = useWriteContract();
  const { isLoading: isPostConfirming, isSuccess: isPostSuccess } = useWaitForTransactionReceipt({ 
    hash: postHash 
  });

  if (!isOpen) return null;

  const handleRegister = async () => {
    if (!username.trim() || !address) return;

    registerUser({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'registerUser',
      args: [username.trim()],
    });
  };

  const handlePost = async () => {
    if (!address || !postTitle.trim() || !content.trim()) return;

    postResearch({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'postResearch',
      args: [postTitle.trim(), content.trim(), 'grok-beta'],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl my-8">
        {/* Glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-xl opacity-50"></div>
        
        {/* Modal content */}
        <div className="relative glass-effect rounded-3xl p-8 max-h-[90vh] overflow-y-auto">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Success State */}
          {isPostSuccess ? (
            <div className="text-center py-8">
              <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Research Posted! 🎉</h3>
              <p className="text-gray-300 mb-6">
                Your research is now on-chain and visible to the community!
              </p>
              <button
                onClick={() => {
                  onClose();
                  window.location.href = '/feed';
                }}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all"
              >
                View in Feed
              </button>
            </div>
          ) : !isUserRegistered && !isRegisterSuccess ? (
            /* Registration Required */
            <>
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold gradient-text mb-2">
                  Create Your Account
                </h3>
                <p className="text-gray-300">
                  Choose a username to post research on-chain
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  maxLength={32}
                  className="w-full px-4 py-3 glass-effect rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="mt-2 text-xs text-gray-400">
                  This will be stored on-chain and cannot be changed
                </p>
              </div>

              <button
                onClick={handleRegister}
                disabled={isRegisterPending || isRegisterConfirming || !username.trim()}
                className="w-full relative group/btn"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
                <div className="relative w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center space-x-2 hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  {isRegisterPending || isRegisterConfirming ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="font-semibold">
                        {isRegisterPending ? 'Confirm in wallet...' : 'Creating account...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span className="font-semibold">Create Account</span>
                    </>
                  )}
                </div>
              </button>
            </>
          ) : (
            /* Post Research */
            <>
              <div className="mb-6">
                <h3 className="text-2xl font-bold gradient-text mb-2">
                  Post Your Research
                </h3>
                <p className="text-gray-300">
                  Share your findings with the community on-chain
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Research title"
                  className="w-full px-4 py-3 glass-effect rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content Preview
                </label>
                <div className="glass-effect rounded-xl p-4 max-h-64 overflow-y-auto">
                  <p className="text-gray-300 text-sm whitespace-pre-wrap">
                    {content.slice(0, 500)}...
                  </p>
                </div>
              </div>

              <button
                onClick={handlePost}
                disabled={isPostPending || isPostConfirming || !postTitle.trim()}
                className="w-full relative group/btn"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
                <div className="relative w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center space-x-2 hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  {isPostPending || isPostConfirming ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="font-semibold">
                        {isPostPending ? 'Confirm in wallet...' : 'Posting on-chain...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span className="font-semibold">Post Research</span>
                    </>
                  )}
                </div>
              </button>

              <p className="mt-4 text-xs text-center text-gray-400">
                Your research will be stored on Base blockchain forever
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
