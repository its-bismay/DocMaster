'use client';

import { useState } from 'react';
import { FileText, Upload, MessageSquare, Zap, Code, Brain, Sparkles, Database } from 'lucide-react';
import LoginModal from '@/components/login-modal';
import SignupModal from '@/components/signup-modal';

export default function Home() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    window.location.href = '/dashboard';
  };

  const handleSignupSuccess = () => {
    setShowSignupModal(false);
    window.location.href = '/dashboard';
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900">
        {/* Floating Background Icons */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-5 dark:opacity-10">
          <Upload className="absolute top-20 left-10 w-16 h-16 text-blue-600 animate-float" />
          <Code className="absolute top-40 right-20 w-20 h-20 text-purple-600 animate-float-delayed" />
          <Brain className="absolute top-1/3 left-1/4 w-24 h-24 text-blue-600 animate-float" />
          <Sparkles className="absolute top-1/2 right-1/3 w-16 h-16 text-purple-600 animate-float-delayed" />
          <Database className="absolute bottom-1/3 left-1/3 w-20 h-20 text-blue-600 animate-float" />
          <MessageSquare className="absolute bottom-40 right-10 w-16 h-16 text-purple-600 animate-float-delayed" />
          <FileText className="absolute bottom-20 left-20 w-18 h-18 text-blue-600 animate-float" />
        </div>

        {/* Hero Section */}
        <section className="relative pt-32 pb-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="text-center space-y-6">
              <div className="inline-block px-4 py-2 bg-blue-50 dark:bg-blue-950/30 rounded-full mb-4">
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  AI-Powered Document Intelligence
                </span>
              </div>
              
              <h1 className="text-5xl sm:text-6xl font-bold text-zinc-900 dark:text-white">
                Transform PDFs into
                <span className="block mt-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Searchable Knowledge
                </span>
              </h1>

              <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
                Upload documents, ask questions, and get instant AI-powered answers using advanced RAG technology powered by Gemini AI.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-4">
                <button 
                  onClick={() => setShowLoginModal(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all shadow-lg shadow-blue-500/25"
                >
                  Get Started Free
                </button>
                <button 
                  onClick={() => setShowLoginModal(true)}
                  className="px-6 py-3 bg-white dark:bg-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-lg font-medium transition-colors border border-zinc-200 dark:border-zinc-700"
                >
                  View Demo
                </button>
              </div>
            </div>
          </div>
        </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">
              Powerful Features
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Everything you need for intelligent document search
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon={<Upload className="h-6 w-6" />}
              title="Easy Upload"
              description="Drag and drop PDFs or click to upload"
              gradient="from-blue-500 to-cyan-500"
            />
            <FeatureCard
              icon={<FileText className="h-6 w-6" />}
              title="Smart Processing"
              description="Automatic text extraction and chunking"
              gradient="from-purple-500 to-pink-500"
            />
            <FeatureCard
              icon={<MessageSquare className="h-6 w-6" />}
              title="Ask Questions"
              description="Natural language queries with AI answers"
              gradient="from-green-500 to-emerald-500"
            />
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="Fast Search"
              description="Instant vector-based similarity search"
              gradient="from-orange-500 to-red-500"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 bg-white dark:bg-zinc-950">
        <div className="container mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">
              How It Works
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400">
              Three simple steps to unlock your document knowledge
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <StepCard
              number="1"
              title="Upload Documents"
              description="Upload your PDF files to the platform"
              icon={<Upload className="h-5 w-5" />}
            />
            <StepCard
              number="2"
              title="AI Processing"
              description="Documents are processed and indexed automatically"
              icon={<Brain className="h-5 w-5" />}
            />
            <StepCard
              number="3"
              title="Ask & Get Answers"
              description="Query your documents and receive instant answers"
              icon={<MessageSquare className="h-5 w-5" />}
            />
          </div>
        </div>
      </section>
    </div>

    {/* Modals */}
    <LoginModal
      isOpen={showLoginModal}
      onClose={() => setShowLoginModal(false)}
      onSuccess={handleLoginSuccess}
      onSwitchToSignup={() => {
        setShowLoginModal(false);
        setShowSignupModal(true);
      }}
    />
    <SignupModal
      isOpen={showSignupModal}
      onClose={() => setShowSignupModal(false)}
      onSuccess={handleSignupSuccess}
      onSwitchToLogin={() => {
        setShowSignupModal(false);
        setShowLoginModal(true);
      }}
    />
    </>
  );
}

function FeatureCard({ icon, title, description, gradient }) {
  return (
    <div className="group p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all hover:shadow-lg">
      <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${gradient} mb-4`}>
        <div className="text-white">
          {icon}
        </div>
      </div>
      <h3 className="font-semibold text-zinc-900 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description, icon }) {
  return (
    <div className="relative">
      <div className="flex flex-col items-center text-center">
        <div className="w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl flex items-center justify-center mb-4 font-bold text-xl shadow-lg">
          {number}
        </div>
        <div className="absolute top-3 right-3 text-blue-600 dark:text-blue-400 opacity-20">
          {icon}
        </div>
        <h3 className="font-semibold text-zinc-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      </div>
    </div>
  );
}
