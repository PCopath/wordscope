'use client';

import { useState, useEffect } from 'react';
import { BookData } from '@/types';
import { getBooksByUser } from '@/lib/supabase/books';
import { useAuth } from '@/context/AuthContext';

interface BookSelectorProps {
  selectedBook: BookData | null;
  onBookSelect: (book: BookData) => void;
  onBookUploaded: (book: BookData) => void;
}

export default function BookSelector({ selectedBook, onBookSelect, onBookUploaded }: BookSelectorProps) {
  const [books, setBooks] = useState<BookData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadBooks();
    }
  }, [user]);

  const loadBooks = async () => {
    if (!user) return;
    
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
      
      // If no book is selected and we have books, select the first one
      if (!selectedBook && formattedBooks.length > 0) {
        onBookSelect(formattedBooks[0]);
      }
    } catch (error) {
      console.error('Error loading books:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookUploaded = (book: BookData) => {
    setBooks(prev => [book, ...prev]);
    onBookSelect(book);
    onBookUploaded(book);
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
          <p className="text-sm text-gray-500">Yukarıdaki "Kitap Yükle" bölümünden kitap yükleyebilirsiniz</p>
        </div>
      ) : (
        <div className="space-y-3">
          {books.map((book) => (
            <div
              key={book.id}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                selectedBook?.id === book.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => onBookSelect(book)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 truncate">
                    {book.title.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </h4>
                  <p className="text-sm text-gray-500">
                    Yüklenme: {new Date(book.uploadedAt).toLocaleDateString('tr-TR')}
                  </p>
                </div>
                {selectedBook?.id === book.id && (
                  <div className="ml-3">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Seçili
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
