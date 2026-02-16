import { FileText, Zap, Cloud, Database, Search, Brain, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16 mt-15">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 mb-6">
            <FileText className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            About DocMaster
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Your intelligent document companion powered by cutting-edge AI and cloud technologies
          </p>
        </div>

        {/* What is DocMaster */}
        <section className="mb-16">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-8 border border-zinc-200 dark:border-zinc-800 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="h-6 w-6 text-blue-600" />
              <h2 className="text-3xl font-semibold text-zinc-900 dark:text-white">
                What is DocMaster?
              </h2>
            </div>
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed text-lg">
              DocMaster is an AI-powered document analysis platform that transforms how you interact with PDF documents. 
              Upload any PDF, and our advanced RAG (Retrieval-Augmented Generation) system processes it intelligently, 
              enabling you to ask questions and receive accurate, context-aware answers extracted directly from your documents.
            </p>
          </div>
        </section>

        {/* Technology Stack - Detailed */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-8 text-center">
            Technology Stack
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Inngest */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Inngest
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">Background Task Processing</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Handles PDF processing asynchronously. When you upload a document, Inngest manages the entire 
                    workflow: text extraction, chunking, embedding generation, and vector storage—all without blocking 
                    your user experience. Provides automatic retries and error handling.
                  </p>
                </div>
              </div>
            </div>

            {/* Cloudinary */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500">
                  <Cloud className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Cloudinary
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">Cloud File Storage</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Stores your PDF files securely in the cloud with global CDN delivery. Provides fast, reliable 
                    access to your documents from anywhere. Handles file uploads, transformations, and serves PDFs 
                    through optimized URLs for the viewer.
                  </p>
                </div>
              </div>
            </div>

            {/* Neon DB */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500">
                  <Database className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Neon Database
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">Serverless PostgreSQL</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Stores all metadata about your documents: titles, upload dates, processing status, page counts, 
                    and user information. Serverless architecture means instant scaling and zero maintenance. 
                    Provides ACID compliance for data integrity.
                  </p>
                </div>
              </div>
            </div>

            {/* Qdrant */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-orange-500 to-red-500">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Qdrant
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">Vector Database</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Stores document embeddings (1024-dimensional vectors) for semantic search. When you ask a question, 
                    Qdrant finds the most relevant chunks using vector similarity. Enables lightning-fast retrieval 
                    across millions of document chunks with high accuracy.
                  </p>
                </div>
              </div>
            </div>

            {/* Jina AI */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Jina AI Embeddings
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">Text Embeddings API</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Converts text into numerical vectors (embeddings) that capture semantic meaning. Processes both 
                    your document chunks and search queries into the same vector space, enabling accurate similarity 
                    matching. Uses state-of-the-art models for high-quality embeddings.
                  </p>
                </div>
              </div>
            </div>

            {/* Gemini AI */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all hover:shadow-xl">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
                    Gemini 2.5 Flash
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
                    <strong className="text-zinc-900 dark:text-white">AI Language Model</strong>
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Generates intelligent answers to your questions using retrieved document chunks as context. 
                    Understands natural language, synthesizes information from multiple sources, and provides 
                    coherent, accurate responses. Fast inference with high-quality output.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-8 text-center">
            How It Works
          </h2>
          
          <div className="space-y-4">
            {[
              {
                step: 1,
                title: 'Upload Your PDF',
                description: 'Upload your document through the dashboard. File is sent to Cloudinary for secure storage.',
                icon: Cloud
              },
              {
                step: 2,
                title: 'Background Processing',
                description: 'Inngest triggers an async workflow: extracts text from PDF, splits into chunks (~500 words each).',
                icon: Zap
              },
              {
                step: 3,
                title: 'Generate Embeddings',
                description: 'Jina AI converts each chunk into a 1024-dimensional vector that captures semantic meaning.',
                icon: Brain
              },
              {
                step: 4,
                title: 'Store in Vector DB',
                description: 'Qdrant stores all embeddings with metadata (documentId, chunkIndex, text) for fast retrieval.',
                icon: Search
              },
              {
                step: 5,
                title: 'Ask Questions',
                description: 'Your question is embedded and Qdrant finds the most similar chunks from your document.',
                icon: FileText
              },
              {
                step: 6,
                title: 'AI Generates Answer',
                description: 'Gemini reads the relevant chunks and generates a comprehensive answer with source citations.',
                icon: Sparkles
              }
            ].map((item) => (
              <div key={item.step} className="bg-white dark:bg-zinc-900 rounded-xl p-6 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white flex items-center justify-center font-bold text-lg">
                      {item.step}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <item.icon className="h-5 w-5 text-blue-600" />
                      <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      {item.description}
                    </p>
                  </div>
                  {item.step < 6 && (
                    <ArrowRight className="h-5 w-5 text-zinc-400 dark:text-zinc-600 flex-shrink-0 mt-2" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key Features */}
        <section>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-8 text-center">
            Key Features
          </h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            {[
              'Smart PDF Processing with automatic text extraction',
              'Semantic search using vector embeddings',
              'AI-powered answers with source citations',
              'Async processing with Inngest for reliability',
              'Secure cloud storage with Cloudinary',
              'Fast vector search with Qdrant',
              'Document-specific chat isolation',
              'Beautiful, responsive UI with dark mode'
            ].map((feature, idx) => (
              <div key={idx} className="flex items-start gap-3 bg-white dark:bg-zinc-900 rounded-lg p-4 border border-zinc-200 dark:border-zinc-800">
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <span className="text-zinc-700 dark:text-zinc-300">{feature}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
