import {
  createBook,
  createBookWithPDF,
  getBooksByUser,
  getBookById,
  getBookWithSignedUrl,
  deleteBook,
} from '../books';
import { Book } from '@/types/supabase';
import * as storageModule from '../storage';

// Mock Supabase client
const mockSupabaseClient = {
  from: jest.fn(),
  storage: {
    from: jest.fn(),
  },
};

// Mock storage functions
jest.mock('../storage', () => ({
  uploadBookPDF: jest.fn(),
  getBookPDFUrl: jest.fn(),
  deleteBookPDF: jest.fn(),
}));

// Mock client
jest.mock('../client', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}));

describe('Books Module', () => {
  const mockUserId = 'user-123';
  const mockBookId = 'book-456';
  const mockBook: Book = {
    id: mockBookId,
    user_id: mockUserId,
    title: 'Test Book',
    text: 'Test book content',
    pdf_url: null,
    pdf_storage_path: null,
    file_size_bytes: null,
    uploaded_at: new Date().toISOString(),
  };

  const mockDefaultBook: Book = {
    id: 'default-book-1',
    user_id: null,
    title: 'Default Book',
    text: 'Default content',
    pdf_url: null,
    pdf_storage_path: null,
    file_size_bytes: null,
    uploaded_at: new Date().toISOString(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset the mock to return a default chain
    mockSupabaseClient.from.mockReturnValue({
      insert: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      is: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: [], error: null }),
    });
  });

  describe('createBook', () => {
    it('should create a book successfully', async () => {
      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockBook,
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(insertChain);

      const result = await createBook(mockUserId, 'Test Book', 'Test content');

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('books');
      expect(insertChain.insert).toHaveBeenCalledWith({
        user_id: mockUserId,
        title: 'Test Book',
        text: 'Test content',
      });
      expect(result).toEqual(mockBook);
    });

    it('should throw error when database insert fails', async () => {
      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Database error' },
        }),
      };

      mockSupabaseClient.from.mockReturnValue(insertChain);

      await expect(createBook(mockUserId, 'Test Book', 'Test content')).rejects.toEqual({
        message: 'Database error',
      });
    });
  });

  describe('createBookWithPDF', () => {
    it('should create book with PDF successfully', async () => {
      const { uploadBookPDF } = jest.mocked(storageModule);
      const mockFile = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const mockUploadResult = {
        path: 'user-123/book-456.pdf',
        url: 'https://storage.supabase.co/books/user-123/book-456.pdf',
        size: 1024,
      };

      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn()
          .mockResolvedValueOnce({
            data: mockBook,
            error: null,
          })
          .mockResolvedValueOnce({
            data: { ...mockBook, pdf_url: mockUploadResult.url },
            error: null,
          }),
      };

      const updateChain = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...mockBook, pdf_url: mockUploadResult.url },
          error: null,
        }),
      };

      mockSupabaseClient.from
        .mockReturnValueOnce(insertChain)
        .mockReturnValueOnce(updateChain);

      uploadBookPDF.mockResolvedValue(mockUploadResult);

      const result = await createBookWithPDF(
        mockUserId,
        'Test Book',
        'Test content',
        mockFile
      );

      expect(uploadBookPDF).toHaveBeenCalledWith(mockUserId, mockBookId, mockFile);
      expect(result.pdf_url).toBe(mockUploadResult.url);
    });

    it('should delete book if PDF upload fails', async () => {
      const { uploadBookPDF } = jest.mocked(storageModule);
      const mockFile = new File(['content'], 'test.pdf', { type: 'application/pdf' });

      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockBook,
          error: null,
        }),
      };

      const deleteChain = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null }),
      };

      mockSupabaseClient.from
        .mockReturnValueOnce(insertChain)
        .mockReturnValueOnce(deleteChain);

      uploadBookPDF.mockRejectedValue(new Error('Upload failed'));

      await expect(
        createBookWithPDF(mockUserId, 'Test Book', 'Test content', mockFile)
      ).rejects.toThrow('Upload failed');

      expect(deleteChain.delete).toHaveBeenCalled();
      expect(deleteChain.eq).toHaveBeenCalledWith('id', mockBookId);
    });

    it('should delete PDF if database update fails after upload', async () => {
      const { uploadBookPDF, deleteBookPDF } = jest.mocked(storageModule);
      const mockFile = new File(['content'], 'test.pdf', { type: 'application/pdf' });
      const mockUploadResult = {
        path: 'user-123/book-456.pdf',
        url: 'https://storage.supabase.co/books/user-123/book-456.pdf',
        size: 1024,
      };

      const insertChain = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockBook,
          error: null,
        }),
      };

      const updateChain = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Update failed' },
        }),
      };

      mockSupabaseClient.from
        .mockReturnValueOnce(insertChain)
        .mockReturnValueOnce(updateChain);

      uploadBookPDF.mockResolvedValue(mockUploadResult);
      deleteBookPDF.mockResolvedValue(undefined);

      await expect(
        createBookWithPDF(mockUserId, 'Test Book', 'Test content', mockFile)
      ).rejects.toEqual({ message: 'Update failed' });

      expect(deleteBookPDF).toHaveBeenCalledWith(mockUploadResult.path);
    });
  });

  describe('getBooksByUser', () => {
    it('should return user books and default books', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockBook, mockDefaultBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBooksByUser(mockUserId);

      expect(queryChain.or).toHaveBeenCalledWith(
        `user_id.eq.${mockUserId},user_id.is.null`
      );
      expect(result).toHaveLength(2);
      expect(result).toContainEqual(mockBook);
      expect(result).toContainEqual(mockDefaultBook);
    });

    it('should return only default books when userId is empty', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockDefaultBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBooksByUser('');

      expect(queryChain.is).toHaveBeenCalledWith('user_id', null);
      expect(result).toHaveLength(1);
      expect(result).toContainEqual(mockDefaultBook);
    });

    it('should return empty array when no books found', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBooksByUser(mockUserId);

      expect(result).toEqual([]);
    });

    it('should throw error when database query fails', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Query failed' },
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      await expect(getBooksByUser(mockUserId)).rejects.toEqual({
        message: 'Query failed',
      });
    });
  });

  describe('getBookById', () => {
    it('should return book when found', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookById(mockBookId, mockUserId);

      expect(result).toEqual(mockBook);
    });

    it('should return null when book not found', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookById('non-existent', mockUserId);

      expect(result).toBeNull();
    });

    it('should return default book when userId is empty', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockDefaultBook,
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookById(mockDefaultBook.id, '');

      expect(queryChain.is).toHaveBeenCalledWith('user_id', null);
      expect(result).toEqual(mockDefaultBook);
    });

    it('should return null for default book when userId is empty and book not found', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { message: 'Not found' },
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookById('non-existent', '');

      expect(result).toBeNull();
    });
  });

  describe('getBookWithSignedUrl', () => {
    it('should return book with signed URL when PDF exists', async () => {
      const { getBookPDFUrl } = jest.mocked(storageModule);
      const bookWithPDF = {
        ...mockBook,
        pdf_storage_path: 'user-123/book-456.pdf',
      };

      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [bookWithPDF],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const mockSignedUrl = {
        url: 'https://storage.supabase.co/signed-url',
        expiresAt: new Date().toISOString(),
      };

      getBookPDFUrl.mockResolvedValue(mockSignedUrl);

      const result = await getBookWithSignedUrl(mockBookId, mockUserId);

      expect(getBookPDFUrl).toHaveBeenCalledWith(bookWithPDF.pdf_storage_path);
      expect(result?.pdf_url).toBe(mockSignedUrl.url);
    });

    it('should return book without signed URL when PDF does not exist', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookWithSignedUrl(mockBookId, mockUserId);

      expect(result).toEqual(mockBook);
    });

    it('should return book without signed URL when signed URL creation fails', async () => {
      const { getBookPDFUrl } = jest.mocked(storageModule);
      const bookWithPDF = {
        ...mockBook,
        pdf_storage_path: 'user-123/book-456.pdf',
      };

      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [bookWithPDF],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      getBookPDFUrl.mockRejectedValue(new Error('URL creation failed'));

      const result = await getBookWithSignedUrl(mockBookId, mockUserId);

      expect(result).toEqual(bookWithPDF);
    });

    it('should create a signed URL for a curated default book', async () => {
      const { getBookPDFUrl } = jest.mocked(storageModule);
      const defaultBookWithPDF = {
        ...mockDefaultBook,
        pdf_storage_path: 'curated/invisible-man.pdf',
      };

      const queryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [defaultBookWithPDF],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);
      getBookPDFUrl.mockResolvedValue({
        url: 'https://example.supabase.co/storage/v1/object/sign/books/curated/invisible-man.pdf',
        expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      });

      const result = await getBookWithSignedUrl(defaultBookWithPDF.id, mockUserId);

      expect(getBookPDFUrl).toHaveBeenCalledWith(defaultBookWithPDF.pdf_storage_path);
      expect(result?.pdf_url).toContain('/object/sign/books/curated/invisible-man.pdf');
    });

    it('should return book without signed URL when userId is empty', async () => {
      const queryChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        is: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: mockDefaultBook,
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(queryChain);

      const result = await getBookWithSignedUrl(mockDefaultBook.id, '');

      expect(result).toEqual(mockDefaultBook);
    });
  });

  describe('deleteBook', () => {
    it('should delete book successfully', async () => {
      const { deleteBookPDF } = jest.mocked(storageModule);
      const bookWithPDF = {
        ...mockBook,
        pdf_storage_path: 'user-123/book-456.pdf',
      };

      // Mock getBookById call (internal)
      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [bookWithPDF],
          error: null,
        }),
      };

      const deleteChain: {
        delete: jest.Mock;
        eq: jest.Mock;
      } = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn(),
      };
      
      // Configure eq to return chain on first call, result on second call
      deleteChain.eq
        .mockReturnValueOnce(deleteChain) // First eq('id', id) returns chain
        .mockResolvedValueOnce({ error: null }); // Second eq('user_id', userId) returns result

      mockSupabaseClient.from
        .mockReturnValueOnce(getBookQueryChain)
        .mockReturnValueOnce(deleteChain);

      deleteBookPDF.mockResolvedValue(undefined);

      await deleteBook(mockBookId, mockUserId);

      expect(deleteBookPDF).toHaveBeenCalledWith(bookWithPDF.pdf_storage_path);
      expect(deleteChain.delete).toHaveBeenCalled();
      expect(deleteChain.eq).toHaveBeenCalledWith('id', mockBookId);
      expect(deleteChain.eq).toHaveBeenCalledWith('user_id', mockUserId);
    });

    it('should throw error when book not found', async () => {
      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(getBookQueryChain);

      await expect(deleteBook('non-existent', mockUserId)).rejects.toThrow(
        'Kitap bulunamadı'
      );
    });

    it('should throw error when trying to delete default book', async () => {
      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockDefaultBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(getBookQueryChain);

      await expect(deleteBook(mockDefaultBook.id, 'any-user')).rejects.toThrow(
        'Default kitaplar silinemez'
      );
    });

    it('should throw error when trying to delete another user book', async () => {
      const otherUserBook = {
        ...mockBook,
        user_id: 'other-user',
      };

      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [otherUserBook],
          error: null,
        }),
      };

      mockSupabaseClient.from.mockReturnValue(getBookQueryChain);

      await expect(deleteBook(otherUserBook.id, mockUserId)).rejects.toThrow(
        'Bu kitabı silme yetkiniz yok'
      );
    });

    it('should continue deletion even if PDF deletion fails', async () => {
      const { deleteBookPDF } = jest.mocked(storageModule);
      const bookWithPDF = {
        ...mockBook,
        pdf_storage_path: 'user-123/book-456.pdf',
      };

      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [bookWithPDF],
          error: null,
        }),
      };

      const deleteChain: {
        delete: jest.Mock;
        eq: jest.Mock;
      } = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn(),
      };
      
      // Configure eq to return chain on first call, result on second call
      deleteChain.eq
        .mockReturnValueOnce(deleteChain) // First eq('id', id) returns chain
        .mockResolvedValueOnce({ error: null }); // Second eq('user_id', userId) returns result

      mockSupabaseClient.from
        .mockReturnValueOnce(getBookQueryChain)
        .mockReturnValueOnce(deleteChain);

      deleteBookPDF.mockRejectedValue(new Error('PDF deletion failed'));

      await deleteBook(mockBookId, mockUserId);

      expect(deleteBookPDF).toHaveBeenCalled();
      expect(deleteChain.delete).toHaveBeenCalled();
    });

    it('should throw error when database deletion fails', async () => {
      const getBookQueryChain = {
        select: jest.fn().mockReturnThis(),
        or: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({
          data: [mockBook],
          error: null,
        }),
      };

      const deleteChain: {
        delete: jest.Mock;
        eq: jest.Mock;
      } = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn(),
      };
      
      // Configure eq to return chain on first call, error on second call
      deleteChain.eq
        .mockReturnValueOnce(deleteChain) // First eq('id', id) returns chain
        .mockResolvedValueOnce({ error: { message: 'Deletion failed' } }); // Second eq returns error

      mockSupabaseClient.from
        .mockReturnValueOnce(getBookQueryChain)
        .mockReturnValueOnce(deleteChain);

      await expect(deleteBook(mockBookId, mockUserId)).rejects.toEqual({
        message: 'Deletion failed',
      });
    });
  });
});

