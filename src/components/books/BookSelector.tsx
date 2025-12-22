'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen } from 'lucide-react';
import { BookData } from '@/types';
import { getBooksByUser } from '@/lib/supabase/books';
import { useAuth } from '@/context/AuthContext';

interface BookSelectorProps {
  selectedBook: BookData | null;
  onBookSelect: (book: BookData) => void;
  onBookUploaded: (book: BookData) => void;
  refreshTrigger?: number;
}

export default function BookSelector({ selectedBook, onBookSelect, onBookUploaded, refreshTrigger }: BookSelectorProps) {
  const [books, setBooks] = useState<BookData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      const loadedKey = `booksLoaded_${user.id}`;
      const wasLoaded = localStorage.getItem(loadedKey) === 'true';
      setHasLoaded(wasLoaded);

      if (wasLoaded) {
        const cachedBooksKey = `cachedBooks_${user.id}`;
        const cachedBooks = localStorage.getItem(cachedBooksKey);
        if (cachedBooks) {
          try {
            const parsedBooks = JSON.parse(cachedBooks);
            setBooks(parsedBooks);
          } catch {
          }
        }
      }
    }
  }, [user]);

  const loadBooks = useCallback(async () => {
    if (!user || hasLoaded) return;

    setIsLoading(true);
    try {
      const userBooks = await getBooksByUser(user.id);
      const formattedBooks = userBooks.map(book => ({
        id: book.id,
        userId: book.user_id,
        title: book.title,
        text: book.text,
        pdf_url: book.pdf_url,
        pdf_storage_path: book.pdf_storage_path,
        file_size_bytes: book.file_size_bytes,
        uploadedAt: book.uploaded_at
      }));
      setBooks(formattedBooks);
      setHasLoaded(true);

      if (typeof window !== 'undefined') {
        const loadedKey = `booksLoaded_${user.id}`;
        const cachedBooksKey = `cachedBooks_${user.id}`;
        localStorage.setItem(loadedKey, 'true');
        localStorage.setItem(cachedBooksKey, JSON.stringify(formattedBooks));
      }

      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch {
      setHasLoaded(true);
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedBook, onBookSelect, hasLoaded]);

  const refreshBooks = useCallback(async () => {
    if (!user || isLoading) return;

    setIsLoading(true);
    try {
      const userBooks = await getBooksByUser(user.id);
      const formattedBooks = userBooks.map(book => ({
        id: book.id,
        userId: book.user_id,
        title: book.title,
        text: book.text,
        pdf_url: book.pdf_url,
        pdf_storage_path: book.pdf_storage_path,
        file_size_bytes: book.file_size_bytes,
        uploadedAt: book.uploaded_at
      }));
      setBooks(formattedBooks);

      if (typeof window !== 'undefined') {
        const cachedBooksKey = `cachedBooks_${user.id}`;
        localStorage.setItem(cachedBooksKey, JSON.stringify(formattedBooks));
      }

      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedBook, onBookSelect, isLoading]);

  useEffect(() => {
    if (user && !hasLoaded) {
      loadBooks();
    }
  }, [user, hasLoaded, loadBooks]);

  const prevRefreshTriggerRef = useRef<number>(0);
  useEffect(() => {
    if (user && refreshTrigger && refreshTrigger > 0 && refreshTrigger !== prevRefreshTriggerRef.current) {
      prevRefreshTriggerRef.current = refreshTrigger;
      refreshBooks();
    }
  }, [refreshTrigger, user, refreshBooks]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _handleBookUploaded = (_book: BookData) => {
    setBooks(prev => [_book, ...prev]);
    onBookSelect(_book);
    onBookUploaded(_book);
  };

  const handleReadBook = (book: BookData) => {
    if (book.id) {
      router.push(`/reader/${book.id}`);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="bg-white border-4 border-black p-6 mb-8">
      {/* Header - Swiss Typography */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b-4 border-black">
        <div className="w-12 h-12 border-4 border-black flex items-center justify-center">
          <BookOpen className="w-6 h-6" />
        </div>
        <h3 className="swiss-heading-sm">
          My Books
        </h3>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-black border-t-accent mx-auto swiss-spinner"></div>
          <p className="swiss-label mt-4">Loading Books...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 border-4 border-black bg-muted">
          <p className="swiss-body mb-2">No books uploaded yet</p>
          <p className="swiss-label text-black/60">Upload a book from the section above</p>
        </div>
      ) : (
        <div className="space-y-1">
          {books.map((book) => (
            <div
              key={book.id}
              className={`border-4 p-4 transition-all duration-150 cursor-pointer group ${
                selectedBook?.id === book.id
                  ? 'border-accent bg-accent/5'
                  : 'border-black hover:border-accent hover:bg-muted'
              }`}
              onClick={() => onBookSelect(book)}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Book Info */}
                <div className="flex-1 min-h-[44px] flex flex-col justify-center">
                  <h4 className="font-bold text-base uppercase tracking-wide mb-1">
                    {book.title.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <p className="swiss-label text-black/60">
                    Uploaded: {new Date(book.uploadedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {selectedBook?.id === book.id && (
                    <div className="inline-flex items-center px-3 py-2 border-2 border-accent bg-accent/10 font-bold text-xs uppercase tracking-widest whitespace-nowrap">
                      Selected
                    </div>
                  )}
                  {book.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadBook(book);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 border-4 border-black bg-black text-white hover:bg-accent hover:border-accent font-bold text-xs uppercase tracking-widest transition-all duration-150 min-h-[44px] whitespace-nowrap"
                      title="Read book in full screen"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Read</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
