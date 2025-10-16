'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function AuthCodeErrorPage() {
  const [error, setError] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    setError(urlParams.get('error') || 'unknown_error');
    setDescription(urlParams.get('description') || 'An unknown error occurred during authentication.');
  }, []);

  const goHome = () => {
    window.location.href = '/';
  };

  const retryAuth = () => {
    window.location.href = '/login';
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="max-w-md w-full bg-white dark:bg-card rounded-2xl shadow-lg border border-border p-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </motion.div>

        <h1 className="text-2xl font-bold text-foreground mb-4">
          Authentication Error
        </h1>

        <div className="space-y-4 mb-8">
          <p className="text-muted-foreground">
            There was an error during the authentication process.
          </p>
          
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-sm text-red-800 dark:text-red-200 font-medium">
              Error: {error}
            </p>
            {description && (
              <p className="text-sm text-red-600 dark:text-red-300 mt-2">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <motion.button
            onClick={retryAuth}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </motion.button>

          <motion.button
            onClick={goHome}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Home className="w-4 h-4" />
            Go Home
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
