'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { Coffee, X, Loader2, Check } from 'lucide-react';
import { USDC_ADDRESS, USDC_RECEIVER, USDC_ABI } from '../lib/contract';

interface TipModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientName?: string;
}

export function TipModal({ isOpen, onClose, recipientName = 'Research Spell' }: TipModalProps) {
  const { address } = useAccount();
  const [amount, setAmount] = useState('0.5');
  const [customAmount, setCustomAmount] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  if (!isOpen) return null;

  const handleTip = async () => {
    if (!address) return;

    const tipAmount = useCustom ? customAmount : amount;
    if (!tipAmount || parseFloat(tipAmount) <= 0) return;

    try {
      // Convert to USDC (6 decimals)
      const amountInUsdc = parseUnits(tipAmount, 6);

      writeContract({
        address: USDC_ADDRESS,
        abi: USDC_ABI,
        functionName: 'transfer',
        args: [USDC_RECEIVER, amountInUsdc],
      });
    } catch (error) {
      console.error('Tip error:', error);
    }
  };

  const quickAmounts = ['0.5', '1', '3', '5'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md">
        {/* Glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-xl opacity-50"></div>
        
        {/* Modal content */}
        <div className="relative glass-effect rounded-3xl p-8">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {isSuccess ? (
            <div className="text-center py-8">
              <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Thank You! ☕</h3>
              <p className="text-gray-300 mb-6">
                Your support means the world to us!
              </p>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="text-center mb-6">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full flex items-center justify-center mb-4">
                  <Coffee className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold gradient-text mb-2">
                  Buy Us a Coffee
                </h3>
                <p className="text-gray-300">
                  Support {recipientName} with USDC on Base
                </p>
              </div>

              {/* Quick amounts */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Quick Select
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => {
                        setAmount(amt);
                        setUseCustom(false);
                      }}
                      className={`px-4 py-3 rounded-xl font-semibold transition-all ${
                        !useCustom && amount === amt
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600'
                          : 'glass-effect hover:bg-white/10'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom amount */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Or Enter Custom Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
                    $
                  </span>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setUseCustom(true);
                    }}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full pl-8 pr-4 py-3 glass-effect rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Send button */}
              <button
                onClick={handleTip}
                disabled={isPending || isConfirming || (!amount && !customAmount)}
                className="w-full relative group/btn"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
                <div className="relative w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center space-x-2 hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  {isPending || isConfirming ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="font-semibold">
                        {isPending ? 'Confirm in wallet...' : 'Processing...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Coffee className="w-5 h-5" />
                      <span className="font-semibold">
                        Send ${useCustom ? customAmount || '0' : amount} USDC
                      </span>
                    </>
                  )}
                </div>
              </button>

              <p className="mt-4 text-xs text-center text-gray-400">
                Transaction on Base Network • Gas fees apply
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
