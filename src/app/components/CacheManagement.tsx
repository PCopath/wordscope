'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, ChevronDown, ChevronUp, Trash2, X } from 'lucide-react';
import { fadeInUp, smoothTransition } from '@/lib/animations';

interface CacheManagementProps {
  totalCachedWords: number;
  cachedWords: string[];
  onClearAllCache: () => void;
  onClearWordCache: (word: string) => void;
}

export default function CacheManagement({ 
  totalCachedWords, 
  cachedWords, 
  onClearAllCache, 
  onClearWordCache 
}: CacheManagementProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (totalCachedWords === 0) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-primary/10 dark:bg-primary/20 border border-primary/20 dark:border-primary/30 rounded-2xl shadow-lg overflow-hidden"
    >
      <motion.div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
        whileHover={{ scale: 1.01 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 dark:bg-primary/30 rounded-xl flex items-center justify-center">
              <Database className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                🗄️ Cache Yönetimi
              </h3>
              <p className="text-muted-foreground text-sm">
                <strong>{totalCachedWords}</strong> kelime cache&apos;de saklanıyor
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                onClearAllCache();
              }}
              className="px-3 py-1.5 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors flex items-center gap-1"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Trash2 className="w-3 h-3" />
              <span>Temizle</span>
            </motion.button>
            
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={smoothTransition}
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-foreground" />
              ) : (
                <ChevronDown className="w-5 h-5 text-foreground" />
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={smoothTransition}
            className="border-t border-border"
          >
            <div className="p-4 bg-card/50 dark:bg-muted/30">
              <p className="text-muted-foreground text-sm mb-4">
                Bu kelimeler tekrar arandığında API&apos;ye istek atılmayacak ve daha hızlı sonuç alacaksınız.
              </p>
              
              <div className="flex flex-wrap gap-2">
                {cachedWords.map((word, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center bg-card rounded-lg px-3 py-2 border border-border shadow-sm"
                  >
                    <span className="text-sm text-foreground mr-2 font-medium">{word}</span>
                    <motion.button
                      onClick={() => onClearWordCache(word)}
                      className="text-red-500 hover:text-red-600 dark:hover:text-red-400 text-xs p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title={`${word} cache'ini temizle`}
                    >
                      <X className="w-3 h-3" />
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
