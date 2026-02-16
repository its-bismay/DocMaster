'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogOut, FileText } from 'lucide-react';
import LoginModal from './login-modal';
import SignupModal from './signup-modal';
import { toast } from 'sonner';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      setUser(data.user);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      toast.success('Logged out successfully');
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Logout failed');
    }
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setShowLoginModal(false);
    window.location.href = '/dashboard';
  };

  const handleSignupSuccess = (userData) => {
    setUser(userData);
    setShowSignupModal(false);
    window.location.href = '/dashboard';
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 items-center h-16">
            {/* Logo - Left */}
            <Link href="/" className="flex items-center gap-2 justify-self-start">
              <FileText className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-semibold text-zinc-900 dark:text-white">
                DocMaster
              </span>
            </Link>

            {/* Center Navigation */}
            <div className="flex items-center gap-6 justify-self-center">
              {user && (
                <Link 
                  href="/dashboard"
                  className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Dashboard
                </Link>
              )}
              <Link 
                href="/about"
                className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                About
              </Link>
            </div>

            {/* User Section - Right */}
            <div className="flex items-center gap-3 justify-self-end">
              {loading ? (
                <div className="h-9 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              ) : user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    Hi, <span className="font-medium text-zinc-900 dark:text-white">{user.name || user.email.split('@')[0]}</span>
                  </span>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="sm"
                    className="gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => setShowLoginModal(true)}
                    variant="ghost"
                    size="sm"
                  >
                    Login
                  </Button>
                  <Button
                    onClick={() => setShowSignupModal(true)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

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
