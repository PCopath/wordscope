'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Menu, LogOut, User, X, Moon, Sun } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { fadeInDown } from '@/lib/animations';
import ModelSelector from '@/components/search/ModelSelector';

export default function Header() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  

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
      <div className="max-w-6xl mx-auto px-4 py-2 md:py-3">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <motion.button
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              title="Ana Sayfa"
            >
              <Image
                src="/Cat_logo.png"
                alt="WordScopeAI"
                width={80}
                height={80}
                className="w-20 h-20 md:w-24 md:h-24"
              />
              <div className="flex flex-col items-start">
                <span className="text-xl md:text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                  WordScopeAI
                </span>
                <p className="text-muted-foreground text-xs md:text-sm hidden md:block">
                  İngilizce kitaplarınız için akıllı okuma yardımcısı
                </p>
              </div>
            </motion.button>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle */}
            <motion.button
              onClick={toggleTheme}
              className="p-2.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border transition-all shadow-sm hover:shadow-md"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title={theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
              aria-label={theme === 'dark' ? 'Açık Tema' : 'Koyu Tema'}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </motion.button>

            {/* Model Selector */}
            <ModelSelector />
            
            {/* User Menu */}
            {user ? (
              <>
                {/* Notebook Link */}
                <motion.button
                  onClick={goToNotebook}
                  className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg border border-primary/20 hover:border-primary/30 transition-all shadow-sm hover:shadow-md"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Kelime Defteri"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm font-semibold">Defter</span>
                </motion.button>

                {/* User Info - Button style */}
                <motion.button
                  className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-all shadow-sm hover:shadow-md cursor-default"
                  whileHover={{ scale: 1.02 }}
                  title="Kullanıcı Bilgileri"
                  disabled
                >
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {user.email}
                  </span>
                </motion.button>

                {/* Sign Out Button */}
                <motion.button
                  onClick={handleSignOut}
                  className="hidden md:flex items-center gap-2 px-4 py-2.5 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700/50 transition-all shadow-sm hover:shadow-md"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Çıkış Yap"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-semibold">Çıkış</span>
                </motion.button>
              </>
            ) : (
              <motion.button
                onClick={goToLogin}
                className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg border border-primary/20 transition-all shadow-sm hover:shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Giriş Yap"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-semibold">Giriş Yap</span>
              </motion.button>
            )}

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-lg bg-muted hover:bg-muted/80 text-foreground border border-border transition-all shadow-sm hover:shadow-md"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              title="Menü"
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
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="md:hidden backdrop-blur-md border-b border-primary/20"
            style={{
              background: 'var(--header-bg)',
            }}
          >
            <div className="px-4 py-4 space-y-3">
              {/* Dark Mode Toggle - Mobile */}
              <motion.button
                onClick={toggleTheme}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-muted hover:bg-muted/80 text-foreground rounded-lg border border-border transition-all shadow-sm hover:shadow-md"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4" />
                    <span className="text-sm font-semibold">Açık Tema</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" />
                    <span className="text-sm font-semibold">Koyu Tema</span>
                  </>
                )}
              </motion.button>

              {/* Model Selector - Mobile */}
              <div className="md:hidden">
                <ModelSelector />
              </div>
              
              {user ? (
                <>
                  {/* User Info - Button style */}
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-muted rounded-lg border border-border shadow-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {user.email}
                    </span>
                  </div>

                  {/* Notebook Link */}
                  <motion.button
                    onClick={() => {
                      goToNotebook();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg border border-primary/20 hover:border-primary/30 transition-all shadow-sm hover:shadow-md"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm font-semibold">Kelime Defteri</span>
                  </motion.button>

                  {/* Sign Out Button */}
                  <motion.button
                    onClick={() => {
                      handleSignOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-3 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700/50 transition-all shadow-sm hover:shadow-md"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-semibold">Çıkış Yap</span>
                  </motion.button>
                </>
              ) : (
                <motion.button
                  onClick={() => {
                    goToLogin();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg border border-primary/20 transition-all shadow-sm hover:shadow-md"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm font-semibold">Giriş Yap</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
