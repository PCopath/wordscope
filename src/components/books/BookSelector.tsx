'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
            console.log('📚 BookSelector: Kitaplar localStorage\'dan yüklendi:', parsedBooks.length);
          } catch (error) {
            console.error('Error parsing cached books:', error);
          }
        }
      }
    }
  }, [user]);

  const loadBooks = async () => {
    if (!user || hasLoaded) return;
    
    setIsLoading(true);
    try {
      const userBooks = await getBooksByUser(user.id);
      const formattedBooks = userBooks.map(book => ({
        id: book.id,
        userId: book.user_id,
        title: book.title,
        text: book.text,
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
        console.log('📚 BookSelector: Kitaplar localStorage\'a cache\'lendi:', formattedBooks.length);
      }
      
      // If no book is selected and we have books, select the first one
      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch (error) {
      console.error('Error loading books:', error);
      setHasLoaded(true); // Mark as loaded even on error to prevent retry loops
    } finally {
      setIsLoading(false);
    }
  };

  const refreshBooks = useCallback(async () => {
    if (!user) return;
    
    console.log('🔄 BookSelector: refreshBooks çağrıldı, user:', user.id);
    setIsLoading(true);
    try {
      const userBooks = await getBooksByUser(user.id);
      console.log('🔄 BookSelector: getBooksByUser sonucu:', userBooks.length, 'kitap');
      const formattedBooks = userBooks.map(book => ({
        id: book.id,
        userId: book.user_id,
        title: book.title,
        text: book.text,
        uploadedAt: book.uploaded_at
      }));
      setBooks(formattedBooks);
      console.log('🔄 BookSelector: Kitaplar güncellendi:', formattedBooks.length);
      
      // Update cache in localStorage
      if (typeof window !== 'undefined') {
        const cachedBooksKey = `cachedBooks_${user.id}`;
        localStorage.setItem(cachedBooksKey, JSON.stringify(formattedBooks));
        console.log('🔄 BookSelector: Cache güncellendi:', formattedBooks.length);
      }
      
      // If no book is selected and we have books, select the first one
      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch (error) {
      console.error('❌ BookSelector: Error refreshing books:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, selectedBook, onBookSelect]);

  useEffect(() => {
    if (user && !hasLoaded) {
      loadBooks();
    }
  }, [user]); // Sadece user değiştiğinde yükle

  // refreshTrigger değiştiğinde kitapları yeniden yükle
  useEffect(() => {
    if (user && refreshTrigger && refreshTrigger > 0) {
      refreshBooks();
    }
  }, [refreshTrigger, user, refreshBooks]);

  const _handleBookUploaded = (book: BookData) => {
    setBooks(prev => [book, ...prev]);
    onBookSelect(book);
    onBookUploaded(book);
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
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">📚 Kitaplarım</h3>
      
      {isLoading ? (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-2">Kitaplar yükleniyor...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">Henüz kitap yüklenmemiş</p>
          <p className="text-sm text-gray-500">Yukarıdaki &quot;Kitap Yükle&quot; bölümünden kitap yükleyebilirsiniz</p>
        </div>
      ) : (
        <div className="space-y-3">
          {books.map((book) => (
            <div
              key={book.id}
              className={`p-3 rounded-lg border-2 transition-all ${
                selectedBook?.id === book.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div 
                  className="flex-1 cursor-pointer"
                  onClick={() => onBookSelect(book)}
                >
                  <h4 className="font-medium text-gray-800 truncate">
                    {book.title.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <p className="text-sm text-gray-500">
                    Yüklenme: {new Date(book.uploadedAt).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                <div className="ml-3 flex items-center space-x-2">
                  {selectedBook?.id === book.id && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Seçili
                    </span>
                  )}
                  {book.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadBook(book);
                      }}
                      className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 hover:bg-green-200 transition-colors min-h-[32px]"
                      title="Kitabı oku"
                    >
                      📖 Oku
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
