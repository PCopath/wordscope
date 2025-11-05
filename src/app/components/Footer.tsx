'use client';

import { motion } from 'framer-motion';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function Footer() {
  return (
    <motion.footer
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-white dark:bg-card border-t border-border mt-12"
    >
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <motion.p 
            className="text-muted-foreground text-sm mb-2"
            whileHover={{ scale: 1.02 }}
          >
            WordScopeAI - İngilizce öğrenme yolculuğunuzda yanınızda
          </motion.p>
          <p className="text-xs text-muted-foreground/70">
            Akıllı okuma yardımcısı ile kelimelerinizi keşfedin
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
