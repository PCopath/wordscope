'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2 } from 'lucide-react';
import { WordSearchProps } from '@/types';
import { fadeInUp, smoothTransition } from '@/lib/animations';

interface SearchBarProps extends WordSearchProps {
  disabled?: boolean;
  selectedBookTitle?: string;
}

export default function SearchBar({ onSearch, isLoading = false, disabled = false, selectedBookTitle }: SearchBarProps) {
  const [word, setWord] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (word.trim() && !isLoading && !disabled) {
      onSearch(word.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && word.trim() && !isLoading && !disabled) {
      onSearch(word.trim());
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-6 md:p-8 mb-6"
    >
      <motion.h2 
        className="text-xl md:text-2xl font-semibold text-foreground mb-6 flex items-center gap-3"
        variants={fadeInUp}
      >
        <Search className="w-6 h-6 text-primary" />
        🔍 Kelime Ara
        {selectedBookTitle && (
          <span className="text-sm font-normal text-muted-foreground ml-2">
            ({selectedBookTitle.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())})
          </span>
        )}
      </motion.h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <motion.input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={disabled ? "Önce bir kitap yükleyin..." : "Aramak istediğiniz kelimeyi yazın..."}
            disabled={isLoading || disabled}
            className={`
              w-full px-4 py-4 pl-12 min-h-[44px] 
              border rounded-xl 
              bg-background text-foreground
              placeholder:text-muted-foreground
              focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200
              ${isFocused ? 'border-primary shadow-lg' : 'border-input hover:border-primary/50'}
            `}
            whileFocus={{ scale: 1.02 }}
            transition={smoothTransition}
          />
          
          <motion.div
            className="absolute left-4 top-1/2 transform -translate-y-1/2"
            animate={isLoading ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 1, repeat: isLoading ? Infinity : 0, ease: 'linear' }}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 text-primary" />
            ) : (
              <Search className="w-5 h-5 text-muted-foreground" />
            )}
          </motion.div>
        </div>

        <motion.button
          type="submit"
          disabled={!word.trim() || isLoading || disabled}
          className={`
            w-full md:w-auto px-8 py-4 min-h-[44px] 
            bg-primary text-primary-foreground 
            rounded-xl font-medium
            hover:bg-primary/90 focus:ring-2 focus:ring-primary/20 focus:ring-offset-2
            disabled:opacity-50 disabled:cursor-not-allowed
            transition-all duration-200
            flex items-center justify-center gap-3
          `}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={smoothTransition}
        >
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Aranıyor...</span>
              </motion.div>
            ) : (
              <motion.div
                key="search"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>Ara</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </form>
      
      <motion.p 
        className="text-sm text-muted-foreground mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {disabled ? (
          <>
            Kelime aramak için önce bir kitap yüklemeniz gerekiyor.
            <br />
            <span className="text-xs opacity-75">Yukarıdaki &quot;Kitap Yükle&quot; bölümünden PDF dosyanızı seçin.</span>
          </>
        ) : (
          <>
            Kitapta geçen cümleleri ve Türkçe çevirisini görmek için bir kelime arayın.
            <br />
            <span className="text-xs opacity-75">Enter tuşuna basarak da arama yapabilirsiniz.</span>
          </>
        )}
      </motion.p>
    </motion.div>
  );
}
