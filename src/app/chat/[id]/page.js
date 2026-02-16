'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Send, Loader2, FileText, ChevronLeft, User, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ChatPage({ params }) {
  const router = useRouter();
  const messagesEndRef = useRef(null);
  const [documentId, setDocumentId] = useState(null);
  const [document, setDocument] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Handle async params in Next.js 15
    const getParams = async () => {
      const resolvedParams = await params;
      setDocumentId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  useEffect(() => {
    if (documentId) {
      fetchDocument();
    }
  }, [documentId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchDocument = async () => {
    try {
      const res = await fetch(`/api/documents/${documentId}`);
      const data = await res.json();
      
      if (data.document) {
        setDocument(data.document);
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      console.error('Failed to fetch document:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId: documentId,
          query: input,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        const aiMessage = { 
          role: 'assistant', 
          content: data.answer,
          sources: data.sources || [],
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const errorMessage = { 
          role: 'assistant', 
          content: `Error: ${data.error || 'Failed to get response'}`,
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = { 
        role: 'assistant', 
        content: 'Network error. Please try again.',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!document) {
    return null;
  }

  return (
    <div className="h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 flex flex-col">
      {/* Header */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/dashboard')}
              className="text-zinc-600 dark:text-zinc-400"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-zinc-900 dark:text-white">
                  {document.title}
                </h1>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {document.pages} pages • {document.chunkCount} chunks
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* PDF Viewer - Left Side */}
        <div className="w-1/2 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex flex-col">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <h2 className="font-semibold text-zinc-900 dark:text-white">PDF Preview</h2>
          </div>
          <div className="flex-1 relative">
            <iframe
              src={document.pdfViewerUrl}
              className="absolute inset-0 w-full h-full border-0"
              title="PDF Preview"
            />
          </div>
        </div>

        {/* Chat Interface - Right Side */}
        <div className="w-1/2 flex flex-col bg-white dark:bg-zinc-900">
          <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-white">AI Assistant</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Ask questions about your document
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-auto p-6 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center max-w-md">
                  <div className="inline-flex p-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mb-4">
                    <Send className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                    Start a conversation
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Ask questions about your PDF and get AI-powered answers based on the content.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Bot Avatar - Left side */}
                  {message.role === 'assistant' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                  )}

                  <div className={`max-w-[75%] ${message.role === 'user' ? '' : 'space-y-2'}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white'
                      }`}
                    >
                      {message.role === 'assistant' ? (
                        <div className="text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-1 prose-strong:text-zinc-900 dark:prose-strong:text-white">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                    
                    {/* Sources - only for AI messages */}
                    {message.role === 'assistant' && message.sources && message.sources.length > 0 && (
                      <div className="space-y-1 ml-1">
                        <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 px-2">
                          Sources:
                        </p>
                        {message.sources.map((source, idx) => (
                          <div
                            key={idx}
                            className="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-lg p-2"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                                Chunk {source.chunkIndex + 1}
                              </span>
                              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                {(source.score * 100).toFixed(1)}% match
                              </span>
                            </div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                              {source.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* User Avatar - Right side */}
                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center">
                      <User className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>
              ))
            )}
            {sending && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div className="bg-zinc-100 dark:bg-zinc-800 rounded-2xl px-4 py-3">
                  <Loader2 className="h-4 w-4 animate-spin text-zinc-600 dark:text-zinc-400" />
                </div>
              </div>
            )}
            {/* Auto-scroll anchor */}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask a question about this document..."
                className="flex-1"
                disabled={sending}
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || sending}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
