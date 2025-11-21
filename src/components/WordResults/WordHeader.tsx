import { BarChart3 } from 'lucide-react';

interface WordHeaderProps {
  word: string;
  wordCount: number;
  translation: string;
}

export default function WordHeader({ word, wordCount, translation }: WordHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-foreground">
          {word}
        </h2>
        <div className="bg-primary/20 dark:bg-primary/30 text-primary dark:text-primary-foreground px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
          <BarChart3 className="w-4 h-4" />
          {wordCount} times
        </div>
      </div>
      
      <p className="text-2xl text-primary font-bold">
        {translation}
      </p>
    </div>
  );
}
