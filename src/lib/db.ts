import { WordData, BookData, SearchResult, SavedWord } from '@/types';
import { notebookEvents } from './events';

interface CacheInfo {
  totalCachedWords: number;
  cachedWords: string[];
}

// Server-side functions (will be moved to API routes later)
export async function getWordData(): Promise<WordData | null> {
  // For now, return null - we'll implement this with API routes
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function saveWordData(_wordData: WordData): Promise<void> {
  // For now, do nothing - we'll implement this with API routes
}

export async function getAllWords(): Promise<WordData[]> {
  // For now, return empty array - we'll implement this with API routes
  return [];
}

// Client-side functions for localStorage
export const clientStorage = {
  saveBook: (bookData: BookData) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('wordscope_book', JSON.stringify(bookData));
    }
  },
  
  getBook: (): BookData | null => {
    if (typeof window !== 'undefined') {
      const book = localStorage.getItem('wordscope_book');
      return book ? JSON.parse(book) : null;
    }
    return null;
  },

  clearBook: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('wordscope_book');
    }
  },
  
  saveSearchResult: (word: string, result: SearchResult) => {
    if (typeof window !== 'undefined') {
      const key = `wordscope_search_${word.toLowerCase()}`;
      localStorage.setItem(key, JSON.stringify(result));
    }
  },
  
  getSearchResult: (word: string): SearchResult | null => {
    if (typeof window !== 'undefined') {
      const key = `wordscope_search_${word.toLowerCase()}`;
      const result = localStorage.getItem(key);
      return result ? JSON.parse(result) : null;
    }
    return null;
  },
  
  clearAllCache: () => {
    if (typeof window !== 'undefined') {
      // Clear all wordscope cache
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('wordscope_')) {
          localStorage.removeItem(key);
        }
      });
    }
  },
  
  clearWordCache: (word: string) => {
    if (typeof window !== 'undefined') {
      const key = `wordscope_search_${word.toLowerCase()}`;
      localStorage.removeItem(key);
    }
  },
  
  getCacheInfo: (): CacheInfo => {
    if (typeof window !== 'undefined') {
      const keys = Object.keys(localStorage);
      const wordscopeKeys = keys.filter(key => key.startsWith('wordscope_search_'));
      return {
        totalCachedWords: wordscopeKeys.length,
        cachedWords: wordscopeKeys.map(key => key.replace('wordscope_search_', ''))
      };
    }
    return { totalCachedWords: 0, cachedWords: [] };
  },

  // Vocabulary Notebook functions
  saveToNotebook: (savedWord: SavedWord) => {
    if (typeof window !== 'undefined') {
      const notebook = clientStorage.getNotebookWords();
      const savedWordText = savedWord.word?.word || savedWord.wordString || '';
      const existingIndex = notebook.findIndex(w => {
        const wordText = w.word?.word || w.wordString || '';
        return wordText === savedWordText && w.bookTitle === savedWord.bookTitle;
      });
      
      if (existingIndex >= 0) {
        // Update existing word
        notebook[existingIndex] = savedWord;
      } else {
        // Add new word
        notebook.push(savedWord);
      }
      
      localStorage.setItem('wordscope_notebook', JSON.stringify(notebook));
      notebookEvents.dispatch();
    }
  },

  removeFromNotebook: (word: string, bookTitle: string) => {
    if (typeof window !== 'undefined') {
      const notebook = clientStorage.getNotebookWords();
      const filteredNotebook = notebook.filter(w => {
        const wordText = w.word?.word || w.wordString || '';
        return !(wordText === word && w.bookTitle === bookTitle);
      });
      localStorage.setItem('wordscope_notebook', JSON.stringify(filteredNotebook));
      notebookEvents.dispatch();
    }
  },

  getNotebookWords: (): SavedWord[] => {
    if (typeof window !== 'undefined') {
      const notebook = localStorage.getItem('wordscope_notebook');
      return notebook ? JSON.parse(notebook) : [];
    }
    return [];
  },

  getBookWords: (bookTitle: string): SavedWord[] => {
    if (typeof window !== 'undefined') {
      const notebook = clientStorage.getNotebookWords();
      return notebook.filter(w => w.bookTitle === bookTitle);
    }
    return [];
  },

  isWordSaved: (word: string, bookTitle: string): boolean => {
    if (typeof window !== 'undefined') {
      const notebook = clientStorage.getNotebookWords();
      return notebook.some(w => {
        const wordText = w.word?.word || w.wordString || '';
        return wordText === word && w.bookTitle === bookTitle;
      });
    }
    return false;
  },

  clearNotebook: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('wordscope_notebook');
      notebookEvents.dispatch();
    }
  },

  // Search history functions
  getSearchHistory: (limit: number = 10): string[] => {
    if (typeof window !== 'undefined') {
      const history = localStorage.getItem('wordscope_search_history');
      if (history) {
        try {
          const parsed = JSON.parse(history) as string[];
          return parsed.slice(0, limit);
        } catch {
          return [];
        }
      }
    }
    return [];
  },

  addToSearchHistory: (word: string) => {
    if (typeof window !== 'undefined' && word.trim()) {
      const history = clientStorage.getSearchHistory(50); // Max 50 item
      const trimmedWord = word.trim().toLowerCase();
      
      // Remove if already exists
      const filtered = history.filter(w => w !== trimmedWord);
      
      // Add to beginning
      const updated = [trimmedWord, ...filtered].slice(0, 50);
      
      localStorage.setItem('wordscope_search_history', JSON.stringify(updated));
    }
  },

  clearSearchHistory: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('wordscope_search_history');
    }
  }
};

// Mock data for examples
export const mockWordData: { [key: string]: WordData } = {
  'obscure': {
    word: 'obscure',
    translation: 'unclear, incomprehensible',
    sentences: [
      { sentence: 'The meaning was obscure to most readers.', pageNumber: 1 },
      { sentence: 'His intentions were obscure at first.', pageNumber: 2 },
      { sentence: 'The path through the forest was obscure and difficult to follow.', pageNumber: 3 }
    ],
    examples: [
      'An obscure artist became famous overnight.',
      'The origins of this tradition are obscure.',
      'She spoke in obscure terms that no one understood.'
    ]
  },
  'magnificent': {
    word: 'magnificent',
    translation: 'magnificent, splendid',
    sentences: [
      { sentence: 'The view from the mountain was magnificent.', pageNumber: 1 },
      { sentence: 'She wore a magnificent dress to the ball.', pageNumber: 2 },
      { sentence: 'The palace had magnificent architecture.', pageNumber: 3 }
    ],
    examples: [
      'The sunset over the ocean was magnificent.',
      'He gave a magnificent performance on stage.',
      'The garden was filled with magnificent flowers.'
    ]
  },
  'enormous': {
    word: 'enormous',
    translation: 'enormous, very large',
    sentences: [
      { sentence: 'The elephant was enormous compared to other animals.', pageNumber: 1 },
      { sentence: 'She felt enormous pressure to succeed.', pageNumber: 2 },
      { sentence: 'The building had an enormous impact on the city.', pageNumber: 3 }
    ],
    examples: [
      'The enormous tree provided shade for the entire park.',
      'He made an enormous effort to help his friend.',
      'The project required an enormous amount of resources.'
    ]
  }
};

export const mockExamples: { [key: string]: string[] } = {
  'obscure': [
    'The ancient manuscript contained obscure symbols.',
    'His explanation was deliberately obscure.',
    'The law was written in obscure language.'
  ],
  'magnificent': [
    'The cathedral\'s stained glass windows were magnificent.',
    'She had a magnificent voice that filled the concert hall.',
    'The mountain range created a magnificent backdrop.'
  ],
  'enormous': [
    'The enormous whale breached the surface of the water.',
    'She inherited an enormous fortune from her grandfather.',
    'The enormous crowd gathered in the square.'
  ],
  'beautiful': [
    'The sunset painted the sky in beautiful colors.',
    'She had beautiful handwriting that was easy to read.',
    'The garden was filled with beautiful roses.'
  ],
  'wonderful': [
    'It was a wonderful day for a picnic in the park.',
    'She had a wonderful sense of humor.',
    'The concert was absolutely wonderful.'
  ],
  'amazing': [
    'The magician performed amazing tricks that amazed the audience.',
    'She had an amazing ability to learn languages quickly.',
    'The view from the top of the mountain was amazing.'
  ],
  'incredible': [
    'The athlete\'s performance was incredible.',
    'She told an incredible story about her adventures.',
    'The technology has made incredible advances.'
  ],
  'fantastic': [
    'The party was fantastic with great music and food.',
    'He had a fantastic idea for the new project.',
    'The weather was fantastic for our vacation.'
  ],
  'brilliant': [
    'The scientist had a brilliant mind.',
    'The diamond sparkled with brilliant light.',
    'She gave a brilliant presentation to the board.'
  ],
  'excellent': [
    'The restaurant served excellent food.',
    'He received excellent grades in all his classes.',
    'The team did an excellent job on the project.'
  ]
};
