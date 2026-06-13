'use client';

import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, XCircle, FileText } from 'lucide-react';
import { UploadBookProps, BookData } from '@/types';
import { extractTextFromPDF } from '@/lib/pdf';
import { validatePdfFile } from '@/lib/file-validation';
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
      setFormattedDate(new Date(uploadedBook.uploadedAt).toLocaleDateString('en-US'));
    }
  }, [uploadedBook, isClient]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = await validatePdfFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid file.');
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
      setUploadError(error instanceof Error ? error.message : 'An error occurred while uploading the file.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-md border border-border p-4 md:p-6 mb-4 md:mb-6">
      <h2 className="text-lg md:text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-primary" />
        Upload Book
      </h2>
      
      {uploadedBook ? (
        <div className="bg-success/10 dark:bg-success/20 border border-success/20 dark:border-success/30 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-6 h-6 text-success mr-3" />
            <div>
              <p className="text-success dark:text-success-foreground font-medium text-sm md:text-base">{uploadedBook.title}</p>
              <p className="text-success dark:text-success-foreground text-xs md:text-sm">
                Uploaded: {isClient ? formattedDate : 'Loading...'}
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
            <div className="mb-4">
              <FileText className="w-12 h-12 md:w-16 md:h-16 text-muted-foreground mx-auto" />
            </div>
            <p className="text-base md:text-lg font-medium text-foreground mb-2">
              {isUploading ? 'Processing PDF...' : 'Select PDF file'}
            </p>
            <p className="text-sm text-muted-foreground">
              Upload your book and start searching for words
            </p>
          </label>
        </div>
      )}

      {uploadError && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <XCircle className="w-5 h-5 text-red-600 mr-3" />
            <p className="text-red-800 text-sm md:text-base">{uploadError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
