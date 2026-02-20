import type { SavedWord } from '@/types';

// Custom event dispatcher for notebook updates
export const notebookEvents = {
  dispatch: (word?: SavedWord) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('notebook-updated', { detail: word ?? null }));
    }
  },
  listen: (callback: (word?: SavedWord) => void) => {
    if (typeof window !== 'undefined') {
      const handler = (e: Event) => callback((e as CustomEvent<SavedWord | null>).detail ?? undefined);
      window.addEventListener('notebook-updated', handler);
      return () => window.removeEventListener('notebook-updated', handler);
    }
    return () => {}; // No-op cleanup function for SSR
  }
};
