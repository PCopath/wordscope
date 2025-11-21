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
  refreshTrigger?: number; // Yeni prop: refresh tetikleyicisi
}

export default function BookSelector({ selectedBook, onBookSelect, onBookUploaded, refreshTrigger }: BookSelectorProps) {
  const [books, setBooks] = useState<BookData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Check if books were already loaded for this user
  useEffect(() => {
    if (user && typeof window !== 'undefined') {
      const loadedKey = `booksLoaded_${user.id}`;
      const wasLoaded = localStorage.getItem(loadedKey) === 'true';
      setHasLoaded(wasLoaded);
      
      // If books were loaded before, try to restore from localStorage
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
      
      // Cache books in localStorage
      if (typeof window !== 'undefined') {
        const loadedKey = `booksLoaded_${user.id}`;
        const cachedBooksKey = `cachedBooks_${user.id}`;
        localStorage.setItem(loadedKey, 'true');
        localStorage.setItem(cachedBooksKey, JSON.stringify(formattedBooks));
      }
      
      // If no book is selected and we have books, select the first one
      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch {
      setHasLoaded(true); // Mark as loaded even on error to prevent retry loops
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedBook, onBookSelect, hasLoaded]);

  const refreshBooks = useCallback(async () => {
    if (!user || isLoading) return; // Don't call again if already loading
    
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
      
      // Update cache in localStorage
      if (typeof window !== 'undefined') {
        const cachedBooksKey = `cachedBooks_${user.id}`;
        localStorage.setItem(cachedBooksKey, JSON.stringify(formattedBooks));
      }
      
      // If no book is selected and we have books, select the first one
      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedBook, onBookSelect, isLoading]); // isLoading dependency eklendi - gereksiz çağrıları önlemek için

  useEffect(() => {
    if (user && !hasLoaded) {
      loadBooks();
    }
  }, [user, hasLoaded, loadBooks]); // Sadece user değiştiğinde yükle

  // refreshTrigger değiştiğinde kitapları yeniden yükle
  // Sadece refreshTrigger gerçekten değiştiğinde tetikle (0'dan büyük ve önceki değerden farklı)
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
    <div className="bg-card rounded-lg shadow-md border border-border p-3 md:p-4 mb-4 md:mb-6">
      <h3 className="text-base md:text-lg font-semibold text-foreground mb-3 md:mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        My Books
      </h3>
      
      {isLoading ? (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-2">Loading books...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">No books uploaded yet</p>
          <p className="text-sm text-muted-foreground/70">You can upload a book from the &quot;Upload Book&quot; section above</p>
        </div>
      ) : (
        <div className="space-y-2 md:space-y-3">
          {books.map((book) => (
            <div
              key={book.id}
              className={`p-2.5 md:p-3 rounded-lg border-2 transition-all ${
                selectedBook?.id === book.id
                  ? 'border-primary bg-primary/10 dark:bg-primary/20'
                  : 'border-border hover:border-primary/50 bg-card dark:bg-muted/30'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-0">
                <div 
                  className="flex-1 cursor-pointer min-h-[44px] flex flex-col justify-center"
                  onClick={() => onBookSelect(book)}
                >
                  <h4 className="font-medium text-foreground truncate text-sm md:text-base">
                    {book.title.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Uploaded: {new Date(book.uploadedAt).toLocaleDateString('en-US')}
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:ml-3">
                  {selectedBook?.id === book.id && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/20 dark:bg-primary/30 text-primary dark:text-primary-foreground whitespace-nowrap">
                      Selected
                    </span>
                  )}
                  {book.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadBook(book);
                      }}
                      className="inline-flex items-center gap-1.5 md:gap-2 px-2.5 md:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold bg-success/20 dark:bg-success/30 text-success dark:text-success-foreground hover:bg-success/30 dark:hover:bg-success/40 active:bg-success/40 dark:active:bg-success/50 transition-all min-h-[44px] shadow-sm hover:shadow-md whitespace-nowrap"
                      title="Read book in full screen"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Read Full Screen</span>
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
