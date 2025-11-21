'use client';

import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type ModelType = 'auto' | 'deepseek' | 'gemini';

interface ModelSelectorProps {
  onModelChange?: (model: ModelType) => void;
}

const MODELS: { value: ModelType; label: string; description: string }[] = [
  { value: 'auto', label: 'Auto (Recommended)', description: 'DeepSeek → Gemini → Other models' },
  { value: 'deepseek', label: 'DeepSeek V3', description: 'Hugging Face DeepSeek model' },
  { value: 'gemini', label: 'Google Gemini', description: 'Google Gemini 2.5 Flash' },
];

export default function ModelSelector({ onModelChange }: ModelSelectorProps) {
  const [selectedModel, setSelectedModel] = useState<ModelType>('auto');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // localStorage'dan model tercihini yükle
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

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3 py-2 text-xs md:text-sm bg-muted hover:bg-muted/80 rounded-lg transition-colors border border-border min-h-[44px]"
        title="Model Selection"
      >
        <Settings className="w-4 h-4 flex-shrink-0" />
        <span className="hidden sm:inline truncate max-w-[120px] md:max-w-none">{currentModel?.label}</span>
        <span className="sm:hidden">Model</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Overlay */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-64 max-w-[320px] bg-card rounded-lg shadow-lg border border-border z-50 overflow-hidden"
            >
              <div className="p-1.5 md:p-2">
                <div className="px-2.5 md:px-3 py-1.5 md:py-2 text-[10px] md:text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Model Selection
                </div>
                {MODELS.map((model) => (
                  <button
                    key={model.value}
                    onClick={() => handleModelChange(model.value)}
                    className={`w-full text-left px-2.5 md:px-3 py-2.5 md:py-2 rounded-md transition-colors min-h-[44px] ${
                      selectedModel === model.value
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    <div className="font-medium text-sm md:text-base">{model.label}</div>
                    <div className={`text-[11px] md:text-xs mt-0.5 ${
                      selectedModel === model.value
                        ? 'text-primary-foreground/80'
                        : 'text-muted-foreground'
                    }`}>
                      {model.description}
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}


