'use client';

import { useState } from 'react';
import { BookOpen, Menu, LogOut, User, X, Moon, Sun, Languages } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import ModelSelector from '@/components/search/ModelSelector';
import LearningPairSelector from '@/components/LearningPairSelector';
import { SwissButton } from '@/components/swiss';

export default function Header() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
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

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 py-4 md:py-6">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Section */}
          <div className="flex items-center gap-3 md:gap-4 flex-shrink-0">
            <button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-3 md:gap-4 group"
              title="Home"
            >
              <div className="relative w-12 h-12 md:w-14 md:h-14 flex-shrink-0">
                <Image
                  src="/Cat_logo.png"
                  alt="WordScopeAI"
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col items-start">
                <span className="swiss-heading-sm leading-tight">
                  WORDSCOPEAI
                </span>
                <p className="swiss-label text-black/60 text-[10px] md:text-xs hidden sm:block">
                  SMART READING ASSISTANT FOR YOUR BOOKS
                </p>
              </div>
            </button>
          </div>

          {/* Middle Controls Section */}
          <div className="hidden md:flex items-center gap-3 flex-1 justify-center">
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

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="w-12 h-12 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
              title={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              aria-label={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            {/* Model Selector */}
            <div>
              <ModelSelector />
            </div>
          </div>

          {/* Right Navigation Section */}
          <div className="flex items-center gap-3 flex-shrink-0">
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
                          <p className="swiss-heading-sm">HESABIM</p>
                          <p className="swiss-label text-black/60 text-xs truncate mt-1">{user.email}</p>
                        </div>
                        
                        <button
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2 px-3 py-2 swiss-label hover:bg-accent hover:text-white transition-all duration-150"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Çıkış Yap</span>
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
              <SwissButton
                onClick={goToLogin}
                variant="primary"
                className="hidden md:inline-flex"
                title="Sign In"
              >
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </SwissButton>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-12 h-12 border-4 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 flex items-center justify-center"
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
        <div className="md:hidden border-t-4 border-black bg-white relative z-20">
          <div className="px-3 py-3 space-y-1">
            {/* Settings Mobile */}
            <div className="p-2 border-4 border-black bg-muted">
              <LearningPairSelector />
            </div>
            <div className="h-1 bg-black my-2" />

            {user ? (
              <>
                {/* User Info */}
                <div className="flex items-center gap-2 px-3 py-2 border-4 border-black bg-muted mb-2">
                  <User className="w-4 h-4 flex-shrink-0" />
                  <span className="swiss-label text-xs truncate">
                    {user.email}
                  </span>
                </div>

                {/* Notebook Link */}
                <SwissButton
                  onClick={() => {
                    goToNotebook();
                    setIsMobileMenuOpen(false);
                  }}
                  variant="secondary"
                  className="w-full"
                >
                  <BookOpen className="w-4 h-4 flex-shrink-0" />
                  <span>Notebook</span>
                </SwissButton>
              </>
            ) : (
              <SwissButton
                onClick={() => {
                  goToLogin();
                  setIsMobileMenuOpen(false);
                }}
                variant="primary"
                className="w-full"
              >
                <User className="w-4 h-4 flex-shrink-0" />
                <span>Sign In</span>
              </SwissButton>
            )}

            {/* Divider */}
            <div className="h-1 bg-black my-2" />

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-2 px-3 py-2.5 border-4 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 min-h-[44px]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 flex-shrink-0" />
                  <span className="swiss-label">Light Theme</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 flex-shrink-0" />
                  <span className="swiss-label">Dark Theme</span>
                </>
              )}
            </button>

            {/* Model Selector */}
            <div className="pt-1">
              <ModelSelector />
            </div>

            {user && (
              <>
                {/* Divider */}
                <div className="h-1 bg-black my-2" />
                
                {/* Sign Out Button */}
                <button
                  onClick={() => {
                    handleSignOut();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 border-4 border-accent bg-white hover:bg-accent hover:text-white transition-all duration-150 min-h-[44px]"
                >
                  <LogOut className="w-4 h-4 flex-shrink-0" />
                  <span className="swiss-label">Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
