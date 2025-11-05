'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Menu, LogOut, User, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fadeInDown } from '@/lib/animations';
import ModelSelector from '@/components/search/ModelSelector';

export default function Header() {
  const { user, signOut } = useAuth();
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
      
    } catch (error) {
      console.error('❌ Header: Sign out error:', error);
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
      className="bg-white/80 dark:bg-card/80 backdrop-blur-md shadow-sm border-b border-border sticky top-0 z-20"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className="max-w-6xl mx-auto px-4 py-2 md:py-3">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <motion.h1 
              className="text-xl md:text-2xl font-bold text-foreground flex items-center"
              whileHover={{ scale: 1.02 }}
            >
              <Image
                src="/android-chrome-512x512.png"
                alt="WordScope"
                width={40}
                height={40}
                className="w-10 h-10 md:w-12 md:h-12 -mr-1"
              />
              WordScope
            </motion.h1>
            <p className="text-muted-foreground mt-0.5 text-xs md:text-sm">
              İngilizce kitaplarınız için akıllı okuma yardımcısı
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Model Selector */}
            <ModelSelector />
            
            {/* User Menu */}
            {user ? (
              <>
                {/* Notebook Link */}
                <motion.button
                  onClick={goToNotebook}
                  className="hidden md:flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Kelime Defteri"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm font-medium">Defter</span>
                </motion.button>

                {/* User Info */}
                <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium text-foreground">
                    {user.email}
                  </span>
                </div>

                {/* Sign Out Button */}
                <motion.button
                  onClick={handleSignOut}
                  className="hidden md:flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  title="Çıkış Yap"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm font-medium">Çıkış</span>
                </motion.button>
              </>
            ) : (
              <motion.button
                onClick={goToLogin}
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="Giriş Yap"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">Giriş Yap</span>
              </motion.button>
            )}

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-muted hover:bg-muted/80 text-foreground transition-colors"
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
            className="md:hidden bg-white/95 dark:bg-card/95 backdrop-blur-md border-b border-border"
          >
            <div className="px-4 py-4 space-y-3">
              {/* Model Selector - Mobile */}
              <div className="md:hidden">
                <ModelSelector />
              </div>
              
              {user ? (
                <>
                  {/* User Info */}
                  <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
                    <User className="w-4 h-4" />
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
                    className="w-full flex items-center gap-2 px-4 py-3 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="text-sm font-medium">Kelime Defteri</span>
                  </motion.button>

                  {/* Sign Out Button */}
                  <motion.button
                    onClick={() => {
                      handleSignOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Çıkış Yap</span>
                  </motion.button>
                </>
              ) : (
                <motion.button
                  onClick={() => {
                    goToLogin();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">Giriş Yap</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
