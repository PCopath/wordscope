'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useLearningContext } from '@/context/LearningContext';
import { LANGUAGE_CODES, LANGUAGE_DETAILS, getFlagUrl, SourceLanguageCode, TargetLanguageCode } from '@/lib/constants/languages';

function FlagIcon({ langCode, size = 20 }: { langCode: string; size?: number }) {
  return (
    <Image
      src={getFlagUrl(langCode, 40)}
      alt={LANGUAGE_DETAILS[langCode]?.name ?? ''}
      width={size}
      height={Math.round(size * 0.75)}
      className="rounded-sm object-cover inline-block"
      unoptimized
    />
  );
}

function LanguageDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selected = LANGUAGE_DETAILS[value];

  return (
    <div className="grid gap-2">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full p-2.5 text-sm rounded-lg border border-border bg-background/50 hover:bg-accent/50 transition-colors focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none cursor-pointer flex items-center gap-2.5"
        >
          <FlagIcon langCode={value} />
          <span className="flex-1 text-left">{selected?.name}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`opacity-50 transition-transform ${open ? 'rotate-180' : ''}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {open && (
          <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-background shadow-lg overflow-hidden">
            {options.map((code) => {
              const detail = LANGUAGE_DETAILS[code];
              const isSelected = code === value;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    onChange(code);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 text-sm flex items-center gap-2.5 hover:bg-accent/50 transition-colors cursor-pointer ${
                    isSelected ? 'bg-primary/10 font-medium' : ''
                  }`}
                >
                  <FlagIcon langCode={code} />
                  <span>{detail?.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function LearningPairSelector() {
  const { sourceLanguage, targetLanguage, setSourceLanguage, setTargetLanguage, isLoading } = useLearningContext();

  if (isLoading) return null;

  return (
    <div className="flex flex-col gap-4 p-4 w-full">
      <div className="flex items-center justify-between border-b border-border/40 pb-2">
        <h3 className="font-medium text-sm text-foreground">Language Preferences</h3>
      </div>

      <div className="grid gap-4">
        <LanguageDropdown
          label="Source Language"
          value={sourceLanguage}
          options={Object.values(LANGUAGE_CODES.SOURCE) as SourceLanguageCode[]}
          onChange={setSourceLanguage}
        />

        <div className="flex items-center justify-center text-muted-foreground/40 -my-1">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>
        </div>

        <LanguageDropdown
          label="Target Language"
          value={targetLanguage}
          options={Object.values(LANGUAGE_CODES.TARGET) as TargetLanguageCode[]}
          onChange={setTargetLanguage}
        />
      </div>
    </div>
  );
}
