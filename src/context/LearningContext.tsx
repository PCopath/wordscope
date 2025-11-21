'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useUser } from '@/context/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { LANGUAGE_CODES, SourceLanguageCode, TargetLanguageCode, DEFAULT_SOURCE_LANGUAGE, DEFAULT_TARGET_LANGUAGE } from '@/lib/constants/languages';

interface LearningContextType {
  sourceLanguage: SourceLanguageCode;
  targetLanguage: TargetLanguageCode;
  setSourceLanguage: (lang: SourceLanguageCode) => Promise<void>;
  setTargetLanguage: (lang: TargetLanguageCode) => Promise<void>;
  isLoading: boolean;
}

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export function LearningContextProvider({ children }: { children: React.ReactNode }) {
  const { appUser, user } = useUser();
  const [sourceLanguage, setSourceState] = useState<SourceLanguageCode>(DEFAULT_SOURCE_LANGUAGE);
  const [targetLanguage, setTargetState] = useState<TargetLanguageCode>(DEFAULT_TARGET_LANGUAGE);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  // Load from local storage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedSource = localStorage.getItem('sourceLanguage') as SourceLanguageCode;
      const storedTarget = localStorage.getItem('targetLanguage') as TargetLanguageCode;

      if (storedSource && Object.values(LANGUAGE_CODES.SOURCE).includes(storedSource)) {
        setSourceState(storedSource);
      }
      if (storedTarget && Object.values(LANGUAGE_CODES.TARGET).includes(storedTarget)) {
        setTargetState(storedTarget);
      }
      setIsLoading(false);
    }
  }, []);

  // Sync with DB when user is loaded
  useEffect(() => {
    if (appUser) {
      if (appUser.default_source_language && appUser.default_source_language !== sourceLanguage) {
        setSourceState(appUser.default_source_language as SourceLanguageCode);
        // Also update local storage to keep in sync
        if (typeof window !== 'undefined') {
          localStorage.setItem('sourceLanguage', appUser.default_source_language);
        }
      }
      
      if (appUser.default_target_language && appUser.default_target_language !== targetLanguage) {
        setTargetState(appUser.default_target_language as TargetLanguageCode);
        if (typeof window !== 'undefined') {
          localStorage.setItem('targetLanguage', appUser.default_target_language);
        }
      }
    }
    // Remove dependencies sourceLanguage/targetLanguage to avoid loops, only react to appUser updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appUser]);

  const setSourceLanguage = async (lang: SourceLanguageCode) => {
    setSourceState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sourceLanguage', lang);
    }
    
    if (user) {
      await supabase
        .from('profiles')
        .update({ default_source_language: lang })
        .eq('id', user.id);
    }
  };

  const setTargetLanguage = async (lang: TargetLanguageCode) => {
    setTargetState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('targetLanguage', lang);
    }
    
    if (user) {
      await supabase
        .from('profiles')
        .update({ default_target_language: lang })
        .eq('id', user.id);
    }
  };

  return (
    <LearningContext.Provider value={{
      sourceLanguage,
      targetLanguage,
      setSourceLanguage,
      setTargetLanguage,
      isLoading
    }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearningContext() {
  const context = useContext(LearningContext);
  if (context === undefined) {
    throw new Error('useLearningContext must be used within a LearningContextProvider');
  }
  return context;
}

