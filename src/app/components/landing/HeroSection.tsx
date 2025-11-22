'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Upload, FileText, Search, Globe } from 'lucide-react';
import { fadeInUp, fadeInRight, smoothTransition } from '@/lib/animations';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function HeroSection() {
  const { user } = useAuth();
  const { theme } = useTheme();

  const gradientStyle = theme === 'dark' 
    ? { background: 'linear-gradient(to bottom right, #000000, #050505, #0a0a0a)' }
    : { background: 'linear-gradient(to bottom right, #eff6ff, #eff6ff80, #ffffff)' };

  return (
    <section className="relative overflow-hidden py-12 md:py-16 lg:py-24" style={gradientStyle}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Side - Content */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={smoothTransition}
            className="space-y-6 md:space-y-8"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Master New Languages Through Reading
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">
              Upload your books, click on words, get instant definitions and translations. 
              Build your vocabulary naturally while reading what you love.
            </p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {user ? (
                <motion.a
                  href="/app"
                  className="inline-flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold text-base md:text-lg shadow-lg hover:shadow-xl min-h-[44px]"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Upload className="w-5 h-5" />
                  Start Reading
                  <ArrowRight className="w-5 h-5" />
                </motion.a>
              ) : (
                <>
                  <motion.a
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold text-base md:text-lg shadow-lg hover:shadow-xl min-h-[44px]"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </motion.a>
                  <motion.a
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 px-6 md:px-8 py-3 md:py-4 bg-card border-2 border-border text-foreground rounded-lg hover:bg-muted transition-colors font-semibold text-base md:text-lg min-h-[44px]"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Sign In
                  </motion.a>
                </>
              )}
            </div>

            {/* Feature Icons */}
            <div className="flex items-center gap-2 md:gap-3 lg:gap-4 pt-4">
              <div className="flex items-center gap-1.5 md:gap-2 whitespace-nowrap flex-shrink-0">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <span className="text-xs md:text-sm text-muted-foreground font-medium">
                  PDF & Text Support
                </span>
              </div>
              
              <div className="flex items-center gap-1.5 md:gap-2 whitespace-nowrap flex-shrink-0">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Search className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <span className="text-xs md:text-sm text-muted-foreground font-medium">
                  Instant Lookups
                </span>
              </div>
              
              <div className="flex items-center gap-1.5 md:gap-2 whitespace-nowrap flex-shrink-0">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Globe className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                </div>
                <span className="text-xs md:text-sm text-muted-foreground font-medium">
                  Multi-Language Support
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Side - App Preview */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInRight}
            transition={{ ...smoothTransition, delay: 0.2 }}
            className="relative"
          >
            <div className="relative bg-card rounded-2xl border border-border shadow-2xl overflow-visible">
              {/* macOS Window Controls */}
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="flex-1 text-center">
                  <span className="text-xs font-medium text-muted-foreground">WordScopeAI Reader</span>
                </div>
              </div>

              {/* Reader Content */}
              <div className="p-6 md:p-8 bg-background relative">
                <div className="space-y-4">
                  <p className="text-base md:text-lg text-foreground leading-relaxed">
                    The <span className="bg-primary/20 text-primary font-semibold px-1 rounded">serendipitous</span> discovery changed everything. Through dedication and perseverance, they achieved remarkable success.
                  </p>
                  
                  {/* Word Definition Card - Light Gray Popup */}
                  <div className="bg-white/95 dark:bg-zinc-800/95 backdrop-blur-sm rounded-xl border border-border/50 shadow-xl p-4 md:p-5 mt-4 relative">
                    <div className="absolute top-4 right-4">
                      <button className="text-sm font-bold text-foreground hover:text-primary transition-colors">
                        Save
                      </button>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-lg font-bold text-foreground">serendipitous</h3>
                        <p className="text-sm text-muted-foreground">/ˌserənˈdipədəs/</p>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex gap-2">
                          <span className="text-sm font-bold text-foreground">adjective:</span>
                          <span className="text-sm text-muted-foreground leading-relaxed">
                            occurring or discovered by chance in a happy or beneficial way
                          </span>
                        </div>
                      </div>
                      
                      <div className="pt-2">
                        <button className="text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-lg transition-colors w-fit">
                          Examples
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Saved Words Badge - Outside card, bottom left */}
                <div className="absolute -bottom-6 -left-6 bg-white dark:bg-zinc-900 rounded-xl border border-border shadow-2xl px-4 py-3 flex items-center gap-3 z-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
                  <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-foreground">245 Words</span>
                    <span className="text-xs text-muted-foreground">Saved</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
