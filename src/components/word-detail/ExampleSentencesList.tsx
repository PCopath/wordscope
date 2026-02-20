'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, Volume2 } from 'lucide-react';
import { useLearningContext } from '@/context/LearningContext';
import { fadeInUp, staggerContainer, staggerItem, smoothTransition } from '@/lib/animations';
import Highlighter from '@/components/ui/Highlighter';

interface ExampleSentencesListProps {
  exampleSentences: string[];
  word: string;
  wordTranslation?: string;
}

export default function ExampleSentencesList({ exampleSentences, word, wordTranslation }: ExampleSentencesListProps) {
  const { sourceLanguage } = useLearningContext();
  
  // Ensure voices are loaded (some browsers load voices asynchronously)
  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        // Trigger voice loading
        speechSynthesis.getVoices();
      };
      
      loadVoices();
      
      // Some browsers fire 'voiceschanged' event when voices are loaded
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);
  
  if (!exampleSentences || exampleSentences.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={smoothTransition}
        className="bg-background border-2 border-border mb-8"
      >
        <div className="border-b-2 border-border p-4 md:p-6 bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-foreground flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-background" />
            </div>
            <h3 className="text-base md:text-lg font-black uppercase tracking-tight">
              Example Sentences
            </h3>
          </div>
        </div>
        <div className="p-8 md:p-12">
          <p className="text-muted-foreground text-center text-sm uppercase tracking-wide">
            No example sentences found for this word.
          </p>
        </div>
      </motion.div>
    );
  }

  const highlightWord = (sentence: string, searchWord: string, allowSuffix = false) => {
    const escaped = searchWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Use Unicode-aware boundaries (\p{L} matches any Unicode letter, including Turkish chars)
    // allowSuffix=true: match the stem even when followed by letters (Turkish agglutinative suffixes)
    const pattern = allowSuffix
      ? `(?<![\\p{L}\\p{M}])(${escaped})`
      : `(?<![\\p{L}\\p{M}])(${escaped})(?![\\p{L}\\p{M}])`;
    const regex = new RegExp(pattern, 'giu');
    const parts = sentence.split(regex);

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchWord.toLowerCase()) {
        return (
          <Highlighter key={index} color="orange">
            {part}
          </Highlighter>
        );
      }
      return part;
    });
  };

  const speakSentence = (sentence: string) => {
    if ('speechSynthesis' in window) {
      // Stop any ongoing speech
      speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(sentence);
      
      // Set language code according to source language
      const langMap: Record<string, string> = {
        'en': 'en-US',
        'pt': 'pt-BR',
        'es': 'es-ES',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'it': 'it-IT',
        'ru': 'ru-RU',
        'tr': 'tr-TR'
      };
      
      const targetLang = langMap[sourceLanguage] || 'en-US';
      utterance.lang = targetLang;
      
      // Optimize speech settings
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      
      // Helper function to select the best voice
      const selectBestVoice = () => {
        const voices = speechSynthesis.getVoices();
        if (voices.length === 0) {
          // If voices aren't loaded yet, wait a bit and try again
          setTimeout(() => {
            const retryVoices = speechSynthesis.getVoices();
            if (retryVoices.length > 0) {
              setVoiceForUtterance(utterance, retryVoices, targetLang);
              speechSynthesis.speak(utterance);
            } else {
              // Fallback: speak without voice selection
              speechSynthesis.speak(utterance);
            }
          }, 100);
          return;
        }
        
        setVoiceForUtterance(utterance, voices, targetLang);
        speechSynthesis.speak(utterance);
      };
      
      // Helper function to set voice for utterance
      const setVoiceForUtterance = (utt: SpeechSynthesisUtterance, voicesList: SpeechSynthesisVoice[], lang: string) => {
        // For English, prefer high-quality voices (Google, Microsoft, or cloud-based voices)
        // Also check for en-GB, en-AU, en-CA as alternatives for en-US
        let selectedVoice: SpeechSynthesisVoice | undefined;
        
        if (lang === 'en-US') {
          // First try: en-US with high-quality providers
          selectedVoice = voicesList.find(voice => 
            (voice.lang === 'en-US' || voice.lang.startsWith('en-US')) && 
            (voice.name.includes('Google') || 
             voice.name.includes('Microsoft') || 
             voice.name.includes('Enhanced') ||
             voice.name.includes('Premium') ||
             voice.name.includes('Neural') ||
             voice.localService === false) // Cloud-based voices are usually better
          );
          
          // Second try: any en-US voice
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang === 'en-US');
          }
          
          // Third try: other English variants (en-GB, en-AU, en-CA)
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => 
              voice.lang.startsWith('en-') && 
              (voice.name.includes('Google') || voice.name.includes('Microsoft') || voice.localService === false)
            );
          }
          
          // Final fallback: any English voice
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang.startsWith('en-'));
          }
        } else {
          // For other languages, prefer high-quality voices
          selectedVoice = voicesList.find(voice => 
            voice.lang === lang && 
            (voice.name.includes('Google') || 
             voice.name.includes('Microsoft') || 
             voice.name.includes('Enhanced') ||
             voice.name.includes('Premium') ||
             voice.localService === false)
          );
          
          // Fallback to any voice matching the language prefix
          if (!selectedVoice) {
            const langPrefix = lang.split('-')[0];
            selectedVoice = voicesList.find(voice => voice.lang.startsWith(langPrefix));
          }
          
          // Final fallback to any voice with the exact language code
          if (!selectedVoice) {
            selectedVoice = voicesList.find(voice => voice.lang === lang);
          }
        }
        
        if (selectedVoice) {
          utt.voice = selectedVoice;
        }
      };
      
      selectBestVoice();
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-background border-2 border-border mb-8"
    >
      {/* Header Section */}
      <div className="border-b-2 border-border p-4 md:p-6 bg-muted/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-foreground flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-background" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-black uppercase tracking-tight">
              Example Sentences
            </h3>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mt-0.5">
              AI-Generated Examples
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 md:p-6">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {exampleSentences.map((sentence, index) => {
            const parts = sentence.split('\n');
            const sourceSentence = parts[0];
            const targetTranslation = parts[1];

            return (
              <motion.div
                key={index}
                variants={staggerItem}
                className="border-l-4 border-accent bg-accent/5 p-4 hover:bg-accent/10 transition-colors group"
              >
                <div className="flex flex-col gap-3">
                  {/* Number badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-accent text-accent-foreground flex items-center justify-center text-xs font-black">
                        {index + 1}
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Example {index + 1}
                      </span>
                    </div>

                    <motion.button
                      onClick={() => speakSentence(sourceSentence)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 bg-foreground text-background text-xs font-bold uppercase tracking-wide hover:bg-accent hover:text-accent-foreground transition-colors touch-target"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      title="Pronounce sentence"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Play</span>
                    </motion.button>
                  </div>

                  {/* Sentence content */}
                  <div className="space-y-2">
                    <p className="text-foreground text-base leading-relaxed font-normal">
                      {highlightWord(sourceSentence, word)}
                    </p>

                    {targetTranslation && (
                      <p className="text-muted-foreground text-sm leading-relaxed italic">
                        {wordTranslation ? highlightWord(targetTranslation, wordTranslation, true) : targetTranslation}
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Footer Info */}
      <div className="border-t-2 border-border p-4 md:p-6 bg-muted/30">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <p className="text-xs text-muted-foreground uppercase tracking-wider">
            AI-Generated • Usage Examples
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
