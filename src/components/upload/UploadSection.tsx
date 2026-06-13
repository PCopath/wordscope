'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { UploadBookProps, BookData } from '@/types';
import { extractTextFromPDF } from '@/lib/pdf';
import { validatePdfFile } from '@/lib/file-validation';
import { clientStorage } from '@/lib/db';
import { createBookWithPDF } from '@/lib/supabase/books';
import { fadeInUp, scaleIn, smoothTransition } from '@/lib/animations';
import { useAuth } from '@/context/AuthContext';

export default function UploadSection({ onBookUploaded }: UploadBookProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedBook, setUploadedBook] = useState<BookData | null>(null);
  const [formattedDate, setFormattedDate] = useState<string>('');
  const [isClient, setIsClient] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const { user } = useAuth();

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

  const handleFileUpload = async (file: File) => {
    const validation = await validatePdfFile(file);
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid file.');
      return;
    }

    if (!user) {
      setUploadError('You need to sign in to upload a book.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const text = await extractTextFromPDF(file);
      const title = file.name.replace('.pdf', '');
      
      // If user is logged in, save to Supabase (PDF + text)
      if (user) {
        const book = await createBookWithPDF(user.id, title, text, file);
        
        const bookData: BookData = {
          id: book.id,
          userId: book.user_id,
          title: book.title,
          text: book.text,
          pdf_url: book.pdf_url,
          pdf_storage_path: book.pdf_storage_path,
          file_size_bytes: book.file_size_bytes,
          uploadedAt: book.uploaded_at
        };
        
        setUploadedBook(bookData);
        onBookUploaded(bookData);
      } else {
        // If not logged in, save to localStorage (text only)
        const bookData: BookData = {
          title: title,
          text: text,
          uploadedAt: new Date().toISOString()
        };

        clientStorage.saveBook(bookData);
        
        setUploadedBook(bookData);
        onBookUploaded(bookData);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'An error occurred while uploading the file.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    
    const file = event.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="bg-card rounded-xl md:rounded-2xl shadow-lg border border-border p-3 md:p-4 lg:p-6 mb-4 md:mb-6"
    >
      <motion.h2 
        className="text-lg md:text-xl lg:text-2xl font-semibold text-foreground mb-3 md:mb-4 flex items-center gap-2 md:gap-3"
        variants={fadeInUp}
      >
        <FileText className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 text-primary" />
        Upload Book
      </motion.h2>
      
      {!user && (
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg md:rounded-xl p-2.5 md:p-3 mb-3 md:mb-4"
        >
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              You need to sign in to upload a book.
            </p>
          </div>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {uploadedBook ? (
          <motion.div
            key="uploaded"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={scaleIn}
            transition={smoothTransition}
            className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg md:rounded-xl p-3 md:p-4"
          >
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              >
                <CheckCircle className="w-6 h-6 md:w-8 md:h-8 text-green-600 dark:text-green-400" />
              </motion.div>
              <div className="flex-1">
                <h3 className="text-green-800 dark:text-green-200 font-semibold text-base md:text-lg mb-0.5">
                  {uploadedBook.title}
                </h3>
                <p className="text-green-600 dark:text-green-400 text-xs md:text-sm">
                  Uploaded: {isClient ? formattedDate : 'Loading...'}
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="upload-area"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={fadeInUp}
            transition={smoothTransition}
            className="relative"
          >
              <motion.div
                className={`
                border-2 border-dashed rounded-lg md:rounded-xl p-4 md:p-6 lg:p-8 text-center transition-all duration-300
                ${isDragOver 
                  ? 'border-primary bg-primary/5 dark:bg-primary/10' 
                  : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50'
                }
                ${isUploading || !user ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              `}
              onDrop={user ? handleDrop : undefined}
              onDragOver={user ? handleDragOver : undefined}
              onDragLeave={user ? handleDragLeave : undefined}
              whileHover={user ? { scale: 1.02 } : {}}
              whileTap={user ? { scale: 0.98 } : {}}
            >
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileInputChange}
                disabled={isUploading || !user}
                className="hidden"
                id="pdf-upload"
              />
              <label
                htmlFor="pdf-upload"
                className="cursor-pointer flex flex-col items-center gap-2 md:gap-3 min-h-[44px] w-full"
              >
                <motion.div
                  animate={isUploading ? { rotate: 360 } : { rotate: 0 }}
                  transition={{ duration: 2, repeat: isUploading ? Infinity : 0, ease: 'linear' }}
                >
                  {isUploading ? (
                    <Upload className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-primary animate-pulse" />
                  ) : (
                    <Upload className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-muted-foreground" />
                  )}
                </motion.div>
                
                <div className="space-y-1 md:space-y-1.5">
                  <p className="text-sm md:text-base lg:text-lg font-medium text-foreground">
                    {isUploading ? 'Processing PDF...' : 'Select or drag PDF file'}
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Upload your book and start searching for words
                  </p>
                </div>

                {isUploading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-primary"
                  >
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm">Processing...</span>
                  </motion.div>
                )}
              </label>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {uploadError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={smoothTransition}
            className="mt-3 md:mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg md:rounded-xl p-2.5 md:p-3"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 md:w-5 md:h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              <p className="text-red-800 dark:text-red-200 text-xs md:text-sm">{uploadError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
