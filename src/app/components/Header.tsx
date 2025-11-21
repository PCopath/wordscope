'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Menu, LogOut, User, X, Moon, Sun, Languages } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { fadeInDown } from '@/lib/animations';
import ModelSelector from '@/components/search/ModelSelector';
import LearningPairSelector from '@/components/LearningPairSelector';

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
      
      // Always redirect, even if there was an error
      setTimeout(() => {
        window.location.href = '/';
      }, 500); // Small delay to ensure cleanup is complete
      
    } catch {
      // Even if there's an error, redirect to home
      window.location.href = '/';
    }
  };

  const goToLogin = () => {
    window.location.href = '/login';
  };

  return (
    <motion.header
      initial="hidden"
      animate="visible"
      variants={fadeInDown}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="backdrop-blur-md shadow-md border-b border-primary/20 sticky top-0 z-20"
      style={{
        background: 'var(--header-bg)',
        paddingTop: 'env(safe-area-inset-top)',
      }}
    >
      <div className="max-w-6xl mx-auto px-3 py-2 md:px-4 md:py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <motion.button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-1.5 md:gap-0 px-1 md:px-3 py-1.5 md:py-2 rounded-lg -ml-1 md:ml-0"
              title="Home"
            >
              <Image
                src="/Cat_logo.png"
                alt="WordScopeAI"
                width={80}
                height={80}
                className="w-12 h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 flex-shrink-0 -mr-0.5 md:-mr-1"
              />
              <div className="flex flex-col items-start -ml-2 md:-ml-3 min-w-0">
                <span className="text-base md:text-lg lg:text-xl xl:text-2xl font-bold text-foreground truncate">
                  WordScopeAI
                </span>
                <p className="text-muted-foreground text-[10px] md:text-xs lg:text-sm hidden md:block">
                  Smart reading assistant for your books
                </p>
              </div>
            </motion.button>
          </div>

          <div className="flex items-center gap-1.5 md:gap-3 flex-shrink-0">
            {/* Settings Toggle - Desktop */}
            <div className="hidden md:block relative">
              <motion.button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2.5 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Language Settings"
              >
                <Languages className="w-5 h-5" />
              </motion.button>
              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 z-50 min-w-[280px]"
                  >
                    <div className="bg-popover/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5">
                        <LearningPairSelector />
                    </div>
                    {/* Backdrop */}
                    <div 
                       className="fixed inset-0 z-[-1]" 
                       onClick={() => setShowSettings(false)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dark Mode Toggle - Hidden on mobile, shown in menu */}
            <motion.button
              onClick={toggleTheme}
              className="hidden md:flex p-2.5 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors min-w-[44px] min-h-[44px] items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
              aria-label={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </motion.button>

            {/* Model Selector - Hidden on mobile, shown in menu */}
            <div className="hidden md:block">
              <ModelSelector />
            </div>
            
            {/* User Menu */}
            {user ? (
              <>
                {/* Notebook Link */}
                <motion.button
                  onClick={goToNotebook}
                  className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  title="Notebook"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Notebook</span>
                </motion.button>

                <div className="h-6 w-px bg-border/60 hidden md:block mx-1" />

                {/* User Menu Dropdown */}
                <div className="hidden md:block relative">
                  <motion.button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-muted/40 hover:bg-muted/60 rounded-full border border-border/40 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    title="User Menu"
                  >
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-primary" />
                    </div>
                  </motion.button>

                  <AnimatePresence>
                    {showUserMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full right-0 mt-2 z-50 w-64"
                      >
                        <div className="bg-popover/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5 p-2">
                          <div className="px-3 py-2 text-sm text-muted-foreground border-b border-border/50 mb-1">
                            <p className="font-medium text-foreground">Hesabım</p>
                            <p className="text-xs truncate mt-0.5 opacity-80">{user.email}</p>
                          </div>
                          
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Çıkış Yap</span>
                          </button>
                        </div>
                        
                        {/* Backdrop to close */}
                        <div 
                           className="fixed inset-0 z-[-1]" 
                           onClick={() => setShowUserMenu(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <motion.button
                onClick={goToLogin}
                className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg border border-primary/20 transition-all shadow-sm hover:shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Sign In"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-semibold">Sign In</span>
              </motion.button>
            )}

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border transition-all shadow-sm hover:shadow-md min-w-[44px] min-h-[44px] flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Menu"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="md:hidden backdrop-blur-md border-b border-primary/20 relative z-20"
              style={{
                background: 'var(--header-bg)',
              }}
            >
              <div className="px-3 py-3 space-y-2">
                {/* Settings Mobile */}
                <div className="p-2 bg-muted/30 rounded-lg space-y-2">
                  <div className="pt-1">
                     <LearningPairSelector />
                  </div>
                </div>
                <div className="h-px bg-border my-2" />

                {user ? (
                  <>
                    {/* User Info */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg border border-border mb-2">
                      <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-xs font-medium text-foreground truncate">
                        {user.email}
                      </span>
                    </div>

                    {/* Notebook Link */}
                    <motion.button
                      onClick={() => {
                        goToNotebook();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg border border-primary/20 hover:border-primary/30 transition-all shadow-sm min-h-[44px]"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <BookOpen className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm font-semibold">Notebook</span>
                    </motion.button>
                  </>
                ) : (
                  <motion.button
                    onClick={() => {
                      goToLogin();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg border border-primary/20 transition-all shadow-sm min-h-[44px]"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <User className="w-4 h-4 flex-shrink-0" />
                    <span className="text-sm font-semibold">Sign In</span>
                  </motion.button>
                )}

                {/* Divider */}
                <div className="h-px bg-border my-2" />

                {/* Dark Mode Toggle */}
                <motion.button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-2 px-3 py-2.5 bg-muted hover:bg-muted/80 text-foreground rounded-lg border border-border transition-all shadow-sm min-h-[44px]"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm font-semibold">Light Theme</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm font-semibold">Dark Theme</span>
                    </>
                  )}
                </motion.button>

                {/* Model Selector */}
                <div className="pt-1">
                  <ModelSelector />
                </div>

                {user && (
                  <>
                    {/* Divider */}
                    <div className="h-px bg-border my-2" />
                    
                    {/* Sign Out Button */}
                    <motion.button
                      onClick={() => {
                        handleSignOut();
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700/50 transition-all shadow-sm min-h-[44px]"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <LogOut className="w-4 h-4 flex-shrink-0" />
                      <span className="text-sm font-semibold">Sign Out</span>
                    </motion.button>
                  </>
                )}
              </div>
            </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
