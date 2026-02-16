'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FileText, Upload, Plus, Search, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import UploadModal from '@/components/upload-modal';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      
      if (!data.user) {
        router.push('/');
        return;
      }
      
      setUser(data.user);
      
      // Fetch user's documents
      const docsRes = await fetch('/api/documents');
      const docsData = await docsRes.json();
      
      if (docsData.documents) {
        setDocuments(docsData.documents);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUploadSuccess = (document) => {
    // Add new document to the list
    setDocuments(prev => [document, ...prev]);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900 pt-20 pb-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
            My Knowledge Base
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Manage and search through your uploaded documents
          </p>
        </div>

        {/* Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Upload Button */}
          <Button 
            onClick={() => setShowUploadModal(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload PDF
          </Button>
        </div>

        {/* Documents Grid */}
        {filteredDocuments.length === 0 ? (
          <div className="text-center py-16">
            <div className="inline-flex p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 mb-4">
              <FileText className="h-12 w-12 text-zinc-400" />
            </div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">
              {searchQuery ? 'No documents found' : 'No PDFs in your knowledge base yet'}
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6">
              {searchQuery 
                ? 'Try a different search term' 
                : 'Add PDFs to your knowledge base and interact with them using AI'}
            </p>
            {!searchQuery && (
              <Button 
                onClick={() => setShowUploadModal(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Your First PDF
              </Button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((doc) => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  );
}

function DocumentCard({ document }) {
  const router = useRouter();
  
  const getStatusBadge = (status) => {
    const statusConfig = {
      uploading: { color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', text: 'Uploading' },
      processing: { color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', text: 'Processing' },
      ready: { color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', text: 'Ready' },
      failed: { color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', text: 'Failed' },
    };
    
    const config = statusConfig[status] || statusConfig.uploading;
    return (
      <span className={`text-xs px-2 py-1 rounded-full ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const handleCardClick = () => {
    if (document.status === 'ready') {
      router.push(`/chat/${document.id}`);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation(); // Prevent card click
    
    if (!confirm(`Are you sure you want to delete "${document.title}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/documents/${document.id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Document deleted successfully!');
        // Refresh documents list
        window.location.reload();
      } else {
        toast.error(data.error || 'Failed to delete document');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Network error. Please try again.');
    }
  };

  return (
    <div 
      onClick={handleCardClick}
      className={`group p-6 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all hover:shadow-lg ${
        document.status === 'ready' ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Icon */}
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500">
          <FileText className="h-6 w-6 text-white" />
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleDelete}
            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            title="Delete document"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Title & Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-semibold text-zinc-900 dark:text-white truncate flex-1">
          {document.title}
        </h3>
        {getStatusBadge(document.status)}
      </div>

      {/* Metadata */}
      <div className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
        <div className="flex justify-between">
          <span>Uploaded</span>
          <span>{document.uploadedAt}</span>
        </div>
        <div className="flex justify-between">
          <span>Pages</span>
          <span>{document.pages}</span>
        </div>
        <div className="flex justify-between">
          <span>Size</span>
          <span>{document.size}</span>
        </div>
      </div>

      {/* Action Button */}
      <Button className="w-full mt-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white">
        <MessageSquare className="h-4 w-4 mr-2" />
        Ask Questions
      </Button>
    </div>
  );
}

function MessageSquare({ className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
