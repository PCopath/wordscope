'use client';

import { useState } from 'react';
import { BookOpen, Menu, LogOut, User, X, Languages } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import ModelSelector from '@/components/search/ModelSelector';
import LearningPairSelector from '@/components/LearningPairSelector';
import { SwissButton } from '@/components/swiss';

export default function Header() {
  const { user, signOut } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const goToNotebook = () => {
    window.location.href = '/notebook';
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    } catch {
      window.location.href = '/';
    }
  };

  const goToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <header
      className="sticky top-0 z-20 bg-white border-b-4 border-black relative"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
      }}
    >
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 swiss-grid-pattern" />

      <div className="relative max-w-7xl mx-auto px-4 md:px-12 py-3 md:py-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Section */}
          <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 md:gap-4 group"
              title="Home"
            >
              <div className="relative w-10 h-10 md:w-14 md:h-14 flex-shrink-0">
                <Image
                  src="/Cat_logo.png"
                  alt="WordScopeAI"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm md:text-base font-bold tracking-tight uppercase leading-tight">
                  WORDSCOPEAI
                </span>
                <p className="swiss-label text-black/60 text-[10px] md:text-xs hidden sm:block">
                  SMART READING ASSISTANT
                </p>
              </div>
            </button>
          </div>

          {/* Middle Controls Section */}
          <div className="hidden md:flex items-center gap-4 flex-1 justify-center">
            {/* Language Settings */}
            <div className="relative">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="w-12 h-12 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
                title="Language Settings"
              >
                <Languages className="w-5 h-5" />
              </button>
              {showSettings && (
                <>
                  <div className="absolute top-full right-0 mt-2 z-50 min-w-[280px] border-4 border-black bg-white">
                    <LearningPairSelector />
                  </div>
                  <div 
                    className="fixed inset-0 z-[-1]" 
                    onClick={() => setShowSettings(false)}
                  />
                </>
              )}
            </div>

            {/* Model Selector */}
            <div>
              <ModelSelector />
            </div>
          </div>

          {/* Right Navigation Section */}
          <div className="flex items-center gap-2 md:gap-3 flex-shrink-0">
            {user ? (
              <>
                {/* Notebook Button */}
                <button
                  onClick={goToNotebook}
                  className="hidden md:flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 h-12"
                  title="Notebook"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="swiss-label text-[10px] leading-tight">NOTEBOOK</span>
                </button>

                {/* Separator */}
                <div className="hidden md:block w-1 h-8 bg-black" />

                {/* User Menu */}
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="w-12 h-12 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
                    title="User Menu"
                  >
                    <User className="w-5 h-5" />
                  </button>

                  {showUserMenu && (
                    <>
                      <div className="absolute top-full right-0 mt-2 z-50 w-64 border-4 border-black bg-white p-2">
                        <div className="px-3 py-2 border-b-4 border-black mb-1">
                          <p className="swiss-heading-sm">MY ACCOUNT</p>
                          <p className="swiss-label text-black/60 text-xs truncate mt-1">{user.email}</p>
                        </div>
                        
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3 py-2 swiss-label hover:bg-accent hover:text-white transition-all duration-150"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                      
                      <div 
                        className="fixed inset-0 z-[-1]" 
                        onClick={() => setShowUserMenu(false)}
                      />
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Mobile Sign In Button */}
                <button
                  onClick={goToLogin}
                  className="md:hidden w-11 h-11 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
                  title="Sign In"
                  aria-label="Sign In"
                >
                  <User className="w-5 h-5" />
                </button>

                {/* Desktop Sign In Button */}
                <div className="hidden md:block">
                  <SwissButton
                    onClick={goToLogin}
                    variant="primary"
                    icon={User}
                    iconPosition="left"
                    title="Sign In"
                    className="h-12"
                  >
                    Sign In
                  </SwissButton>
                </div>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-11 h-11 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
              title="Menu"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t-2 border-black bg-white relative z-20">
          <div className="px-4 py-3 space-y-3">
            {/* Settings Section */}
            <div className="space-y-2">
              <p className="swiss-label text-[10px] text-black/50 uppercase tracking-wider">Settings</p>
              <div className="grid grid-cols-1 gap-2">
                <div className="p-3 border-2 border-black/20 bg-muted/50 rounded">
                  <LearningPairSelector />
                </div>
                <div className="p-3 border-2 border-black/20 bg-muted/50 rounded">
                  <ModelSelector />
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-black/20" />

            {user && (
              <div className="space-y-2">
                {/* User Info */}
                <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded">
                  <User className="w-4 h-4 flex-shrink-0 text-black/60" />
                  <span className="text-xs text-black/70 truncate">
                    {user.email}
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      goToNotebook();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 min-h-[44px] text-sm font-medium"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Notebook</span>
                  </button>

                  <button
                    onClick={() => {
                      handleSignOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 border-2 border-accent text-accent hover:bg-accent hover:text-white transition-all duration-150 min-h-[44px] text-sm font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
