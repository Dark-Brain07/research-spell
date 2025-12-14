'use client';

import { useState } from 'react';
import { Search, Loader2, Wand2 } from 'lucide-react';
import { useAccount } from 'wagmi';

interface ResearchPanelProps {
  onResearchComplete: (content: string, title: string) => void;
}

export function ResearchPanel({ onResearchComplete }: ResearchPanelProps) {
  const { isConnected } = useAccount();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleResearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResult('');

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to get research');
      }

      const data = await response.json();
      setResult(data.content);
      onResearchComplete(data.content, query);
    } catch (err) {
      setError('Failed to conduct research. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleResearch();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Search Input */}
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
        <div className="relative glass-effect rounded-2xl p-6">
          <div className="flex items-start space-x-4">
            <div className="flex-1">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="What would you like to research today?"
                className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none resize-none"
                rows={3}
                disabled={loading}
              />
            </div>
            <button
              onClick={handleResearch}
              disabled={loading || !query.trim()}
              className="relative group/btn"
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
              <div className="relative px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center space-x-2 hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    <span className="font-semibold">Research</span>
                  </>
                )}
              </div>
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="mt-8 glass-effect rounded-2xl p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
              <div className="absolute inset-0 bg-purple-500 blur-xl opacity-50 animate-pulse"></div>
            </div>
            <p className="text-gray-300 animate-pulse">Conducting research with Grok AI...</p>
          </div>
        </div>
      )}

      {result && !loading && (
        <div className="mt-8 glass-effect rounded-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold gradient-text">Research Results</h3>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <Wand2 className="w-4 h-4" />
              <span>Powered by Grok</span>
            </div>
          </div>
          <div 
            className="markdown-content"
            dangerouslySetInnerHTML={{ 
              __html: result
                .replace(/\n\n/g, '</p><p>')
                .replace(/\n/g, '<br />')
                .replace(/^(.+)$/gm, '<p>$1</p>')
            }}
          />
          
          {isConnected && (
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-sm text-gray-400 text-center">
                💡 Connect your wallet to post this research on-chain and share with the community
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
