'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { Header } from './components/Header';
import { ResearchPanel } from './components/ResearchPanel';
import { PostModal } from './components/PostModal';
import { TipModal } from './components/TipModal';
import { Coffee, Sparkles, Zap, Shield, Users } from 'lucide-react';

export default function Home() {
  const { isConnected } = useAccount();
  const [showPostModal, setShowPostModal] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  const [researchContent, setResearchContent] = useState('');
  const [researchTitle, setResearchTitle] = useState('');

  const handleResearchComplete = (content: string, title: string) => {
    setResearchContent(content);
    setResearchTitle(title);
  };

  return (
    <main className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-purple-300 text-sm font-medium">
                Powered by Grok AI on Base
              </span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="gradient-text">Research Spell</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto mb-8">
              AI-powered research platform where knowledge meets blockchain. 
              Conduct research with Grok, share on-chain, and support creators.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              {!isConnected && (
                <div className="text-gray-400 text-sm">
                  Connect your wallet to get started
                </div>
              )}
            </div>
          </div>

          {/* Research Panel */}
          <ResearchPanel onResearchComplete={handleResearchComplete} />

          {/* Action Buttons */}
          {researchContent && isConnected && (
            <div className="mt-8 flex justify-center gap-4">
              <button
                onClick={() => setShowPostModal(true)}
                className="relative group/btn"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
                <div className="relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all">
                  📝 Post Research On-Chain
                </div>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 gradient-text">
            Why Research Spell?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Zap className="w-8 h-8" />}
              title="Grok AI Research"
              description="Access powerful AI research capabilities with Grok. Get detailed, accurate information instantly."
            />
            <FeatureCard
              icon={<Shield className="w-8 h-8" />}
              title="On-Chain Storage"
              description="Store your research permanently on Base blockchain. Immutable, transparent, and verifiable."
            />
            <FeatureCard
              icon={<Users className="w-8 h-8" />}
              title="Community Driven"
              description="Share findings, engage with researchers, and support creators with USDC tips."
            />
          </div>
        </div>
      </section>

      {/* Support Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition duration-300"></div>
            <div className="relative glass-effect rounded-3xl p-12 text-center">
              <Coffee className="w-16 h-16 text-purple-400 mx-auto mb-6" />
              <h2 className="text-3xl font-bold gradient-text mb-4">
                Support Research Spell
              </h2>
              <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
                Help us maintain and improve this platform. Your support keeps the magic alive! ✨
              </p>
              <button
                onClick={() => setShowTipModal(true)}
                className="relative group/btn inline-flex"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-75 group-hover/btn:opacity-100 transition duration-300"></div>
                <div className="relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:from-purple-500 hover:to-pink-500 transition-all flex items-center space-x-2">
                  <Coffee className="w-5 h-5" />
                  <span>Buy Us a Coffee</span>
                </div>
              </button>
              <p className="mt-4 text-sm text-gray-400">
                Default: 0.5 USDC • Or choose your amount
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <PostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        title={researchTitle}
        content={researchContent}
      />

      <TipModal
        isOpen={showTipModal}
        onClose={() => setShowTipModal(false)}
      />
    </main>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="relative group">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
      <div className="relative glass-effect rounded-2xl p-8 hover:bg-white/5 transition-colors">
        <div className="text-purple-400 mb-4">{icon}</div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-gray-300">{description}</p>
      </div>
    </div>
  );
}
