'use client';

import { useState, useEffect } from 'react';
import { UploadBookProps, BookData } from '@/types';
import { extractTextFromPDF } from '@/lib/pdf';
import { clientStorage } from '@/lib/db';

export default function UploadBook({ onBookUploaded }: UploadBookProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedBook, setUploadedBook] = useState<BookData | null>(null);
  const [formattedDate, setFormattedDate] = useState<string>('');
  const [isClient, setIsClient] = useState(false);

  // Client-side rendering kontrolü
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Tarih formatlamasını client-side'da yap
  useEffect(() => {
    if (uploadedBook && isClient) {
      setFormattedDate(new Date(uploadedBook.uploadedAt).toLocaleDateString('tr-TR'));
    }
  }, [uploadedBook, isClient]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadError('Lütfen sadece PDF dosyası yükleyin.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const text = await extractTextFromPDF(file);
      const bookData: BookData = {
        title: file.name.replace('.pdf', ''),
        text: text,
        uploadedAt: new Date().toISOString()
      };

      // Save to localStorage
      clientStorage.saveBook(bookData);
      
      setUploadedBook(bookData);
      onBookUploaded(bookData);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Dosya yüklenirken hata oluştu.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-4 md:p-6 mb-4 md:mb-6">
      <h2 className="text-lg md:text-xl font-semibold text-foreground mb-4">📚 Kitap Yükle</h2>
      
      {uploadedBook ? (
        <div className="bg-success/10 dark:bg-success/20 border border-success/20 dark:border-success/30 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-success mr-3">✅</div>
            <div>
              <p className="text-success dark:text-success-foreground font-medium text-sm md:text-base">{uploadedBook.title}</p>
              <p className="text-success dark:text-success-foreground text-xs md:text-sm">
                Yüklendi: {isClient ? formattedDate : 'Yükleniyor...'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 md:p-8 text-center hover:border-gray-400 transition-colors">
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            disabled={isUploading}
            className="hidden"
            id="pdf-upload"
          />
          <label
            htmlFor="pdf-upload"
            className="cursor-pointer flex flex-col items-center min-h-[44px]"
          >
            <div className="text-3xl md:text-4xl mb-4">📄</div>
            <p className="text-base md:text-lg font-medium text-foreground mb-2">
              {isUploading ? 'PDF işleniyor...' : 'PDF dosyası seçin'}
            </p>
            <p className="text-sm text-muted-foreground">
              İngilizce kitabınızı yükleyin ve kelime aramaya başlayın
            </p>
          </label>
        </div>
      )}

      {uploadError && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-600 mr-3">❌</div>
            <p className="text-red-800 text-sm md:text-base">{uploadError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
