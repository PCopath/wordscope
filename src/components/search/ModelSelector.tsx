'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Check, Bot, Zap, type LucideIcon } from 'lucide-react';

export type ModelType = 'auto' | 'deepseek' | 'gemini';

interface ModelSelectorProps {
  onModelChange?: (model: ModelType) => void;
}

const MODELS: {
  value: ModelType;
  label: string;
  description: string;
  icon: LucideIcon;
  disabled?: boolean;
  badge?: string;
}[] = [
  { value: 'auto', label: 'Auto Mode', description: 'Smart routing (Recommended)', icon: Zap },
  {
    value: 'deepseek',
    label: 'DeepSeek V3',
    description: 'Currently unavailable',
    icon: Bot,
    disabled: true,
    badge: 'UNAVAILABLE',
  },
  { value: 'gemini', label: 'Google Gemini', description: 'Fast & efficient processing', icon: Sparkles },
];

export default function ModelSelector({ onModelChange }: ModelSelectorProps) {
  const [selectedModel, setSelectedModel] = useState<ModelType>('auto');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load preference from localStorage (reset disabled models back to auto)
    const savedModel = localStorage.getItem('preferredModel') as ModelType;
    const matched = MODELS.find(m => m.value === savedModel);
    if (matched && !matched.disabled) {
      setSelectedModel(savedModel);
    } else if (savedModel) {
      localStorage.setItem('preferredModel', 'auto');
      setSelectedModel('auto');
    }
  }, []);

  const handleModelChange = (model: ModelType) => {
    const target = MODELS.find(m => m.value === model);
    if (!target || target.disabled) return;
    setSelectedModel(model);
    localStorage.setItem('preferredModel', model);
    setIsOpen(false);
    onModelChange?.(model);
  };

  const currentModel = MODELS.find(m => m.value === selectedModel);
  const CurrentIcon = currentModel?.icon || Zap;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center gap-2 px-3 py-2 border-2 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 min-h-[44px]"
        title="AI Model Selection"
      >
        <div className="w-8 h-8 rounded-full bg-muted group-hover:bg-white/20 flex items-center justify-center transition-colors duration-150">
          <CurrentIcon className="w-4 h-4" />
        </div>
        <span className="swiss-body text-sm">
          {currentModel?.label}
        </span>
      </button>

      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Popover */}
          <div className="absolute right-0 mt-2 w-72 z-50 border-4 border-black bg-white">
            <div className="p-2">
              <div className="px-3 py-2 border-b-4 border-black mb-2">
                <p className="swiss-label">SELECT AI MODEL</p>
              </div>
              <div className="space-y-1">
                {MODELS.map((model) => {
                  const Icon = model.icon;
                  const isSelected = selectedModel === model.value;
                  const isDisabled = Boolean(model.disabled);
                  return (
                    <button
                      key={model.value}
                      type="button"
                      disabled={isDisabled}
                      aria-disabled={isDisabled}
                      onClick={() => handleModelChange(model.value)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-150 text-left ${
                        isDisabled
                          ? 'bg-muted/40 text-black/50 opacity-60 cursor-not-allowed'
                          : isSelected
                            ? 'bg-black text-white'
                            : 'hover:bg-muted text-black'
                      }`}
                    >
                      <div className={`w-8 h-8 flex items-center justify-center ${
                        isSelected && !isDisabled ? 'bg-white/20' : 'bg-muted'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`swiss-label text-xs flex items-center gap-2 ${
                          isDisabled
                            ? 'text-black/60'
                            : isSelected
                              ? 'text-white'
                              : 'text-black'
                        }`}>
                          <span>{model.label}</span>
                          {model.badge && (
                            <span className="ml-auto text-[10px] px-1.5 py-0.5 border border-black/40 text-black/70 leading-none">
                              {model.badge}
                            </span>
                          )}
                          {isSelected && !isDisabled && <Check className="w-3.5 h-3.5 ml-auto" />}
                        </div>
                        <div className={`swiss-body text-xs mt-0.5 ${
                          isDisabled
                            ? 'text-black/50'
                            : isSelected
                              ? 'text-white/80'
                              : 'text-black/60'
                        }`}>
                          {model.description}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
