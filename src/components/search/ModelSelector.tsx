'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Check, Bot, Zap, type LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type ModelType = 'auto' | 'deepseek' | 'gemini';

interface ModelSelectorProps {
  onModelChange?: (model: ModelType) => void;
}

const MODELS: { value: ModelType; label: string; description: string; icon: LucideIcon }[] = [
  { value: 'auto', label: 'Auto Mode', description: 'Smart routing (Recommended)', icon: Zap },
  { value: 'deepseek', label: 'DeepSeek V3', description: 'Optimized for reasoning', icon: Bot },
  { value: 'gemini', label: 'Google Gemini', description: 'Fast & efficient processing', icon: Sparkles },
];

export default function ModelSelector({ onModelChange }: ModelSelectorProps) {
  const [selectedModel, setSelectedModel] = useState<ModelType>('auto');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load preference from localStorage
    const savedModel = localStorage.getItem('preferredModel') as ModelType;
    if (savedModel && MODELS.some(m => m.value === savedModel)) {
      setSelectedModel(savedModel);
    }
  }, []);

  const handleModelChange = (model: ModelType) => {
    setSelectedModel(model);
    localStorage.setItem('preferredModel', model);
    setIsOpen(false);
    onModelChange?.(model);
  };

  const currentModel = MODELS.find(m => m.value === selectedModel);
  const CurrentIcon = currentModel?.icon || Sparkles;

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors border border-transparent hover:border-border/50 min-h-[44px]"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        title="AI Model Selection"
      >
        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/10 text-primary">
            <CurrentIcon className="w-3.5 h-3.5" />
        </div>
        <span className="text-sm font-medium hidden sm:inline-block text-foreground/90">
            {currentModel?.label}
        </span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Popover */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2 w-72 z-50"
            >
               <div className="bg-popover/95 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5 p-1.5">
                <div className="px-3 py-2 text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider border-b border-border/40 mb-1.5">
                  Select AI Model
                </div>
                <div className="space-y-0.5">
                    {MODELS.map((model) => {
                    const Icon = model.icon;
                    const isSelected = selectedModel === model.value;
                    return (
                        <button
                        key={model.value}
                        onClick={() => handleModelChange(model.value)}
                        className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg transition-all group text-left ${
                            isSelected 
                            ? 'bg-primary/10 text-primary' 
                            : 'hover:bg-muted/60 text-foreground'
                        }`}
                        >
                        <div className={`mt-0.5 p-1.5 rounded-md transition-colors ${
                            isSelected 
                            ? 'bg-primary/20' 
                            : 'bg-muted/80 group-hover:bg-muted'
                        }`}>
                            <Icon className={`w-4 h-4 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className={`font-medium text-sm flex items-center gap-2 ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                                {model.label}
                                {isSelected && <Check className="w-3.5 h-3.5 ml-auto" />}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {model.description}
                            </div>
                        </div>
                        </button>
                    );
                    })}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
