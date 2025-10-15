interface WordHeaderProps {
  word: string;
  wordCount: number;
  translation: string;
}

export default function WordHeader({ word, wordCount, translation }: WordHeaderProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-gray-800">
          {word}
        </h2>
        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
          📊 {wordCount} kez geçiyor
        </div>
      </div>
      
      <p className="text-2xl text-blue-600 font-bold">
        {translation}
      </p>
    </div>
  );
}
