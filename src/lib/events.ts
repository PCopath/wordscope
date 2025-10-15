// Custom event dispatcher for notebook updates
export const notebookEvents = {
  dispatch: () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('notebook-updated'));
    }
  },
  listen: (callback: () => void) => {
    if (typeof window !== 'undefined') {
      window.addEventListener('notebook-updated', callback);
      return () => window.removeEventListener('notebook-updated', callback);
    }
    return () => {}; // No-op cleanup function for SSR
  }
};
