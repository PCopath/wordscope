import { createClient } from './client'
import { Book } from '@/types/supabase'
import { uploadBookPDF, getBookPDFUrl, deleteBookPDF } from './storage'

export async function createBook(userId: string, title: string, text: string): Promise<Book> {
  const supabase = createClient()
  
  const { data, error } = await supabase
    .from('books')
    .insert({
      user_id: userId,
      title,
      text
    })
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function createBookWithPDF(
  userId: string, 
  title: string, 
  text: string, 
  pdfFile: File
): Promise<Book> {
  const supabase = createClient()
  
  // Önce kitap kaydını oluştur
  const { data: bookData, error: bookError } = await supabase
    .from('books')
    .insert({
      user_id: userId,
      title,
      text
    })
    .select()
    .single()

  if (bookError) {
    throw bookError
  }

  try {
    // PDF'i storage'a yükle
    const uploadResult = await uploadBookPDF(userId, bookData.id, pdfFile)
    
    // Kitap kaydını PDF bilgileriyle güncelle
    const { data: updatedBook, error: updateError } = await supabase
      .from('books')
      .update({
        pdf_url: uploadResult.url,
        pdf_storage_path: uploadResult.path,
        file_size_bytes: uploadResult.size
      })
      .eq('id', bookData.id)
      .select()
      .single()

    if (updateError) {
      // PDF yüklendi ama database güncellenemedi, PDF'i sil
      await deleteBookPDF(uploadResult.path)
      throw updateError
    }

    return updatedBook
  } catch (error) {
    // PDF yükleme başarısız, kitap kaydını sil
    await supabase.from('books').delete().eq('id', bookData.id)
    throw error
  }
}

export async function getBooksByUser(userId: string): Promise<Book[]> {
  const supabase = createClient()
  
  // Güvenlik: userId kontrolü
  if (!userId || userId.trim() === '') {
    // Eğer userId geçersizse, sadece default kitapları döndür
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .is('user_id', null)
      .order('uploaded_at', { ascending: false })
    
    if (error) {
      throw error
    }
    
    return data || []
  }
  
  // Hem kullanıcının kitaplarını hem de default kitapları (user_id NULL) getir
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .or(`user_id.eq.${userId},user_id.is.null`)
    .order('uploaded_at', { ascending: false })

  if (error) {
    throw error
  }

  return data || []
}

export async function getBookById(id: string, userId: string): Promise<Book | null> {
  const supabase = createClient()
  
  // Güvenlik: userId kontrolü
  if (!userId || userId.trim() === '') {
    // Eğer userId geçersizse, sadece default kitapları kontrol et
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', id)
      .is('user_id', null)
      .single()
    
    if (error) {
      return null
    }
    
    return data
  }
  
  // Hem kullanıcının kitaplarını hem de default kitapları (user_id NULL) kontrol et
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .or(`user_id.eq.${userId},user_id.is.null`)
    .order('uploaded_at', { ascending: false })

  if (error) {
    throw error
  }

  // Bulunan kitaplar arasından istenen ID'yi ara
  const book = data?.find(book => book.id === id)
  
  return book || null
}

export async function getBookWithSignedUrl(id: string, userId: string): Promise<Book | null> {
  // Güvenlik: userId kontrolü
  if (!userId || userId.trim() === '') {
    // userId geçersizse, sadece kitap bilgisini döndür (signed URL oluşturma)
    return await getBookById(id, userId)
  }
  
  const book = await getBookById(id, userId)
  
  if (!book || !book.pdf_storage_path) {
    return book
  }

  try {
    // Signed URL oluştur
    const signedUrlResult = await getBookPDFUrl(book.pdf_storage_path)
    
    return {
      ...book,
      pdf_url: signedUrlResult.url
    }
  } catch {
    // Signed URL oluşturulamazsa orijinal book'u döndür
    return book
  }
}

export async function deleteBook(id: string, userId: string): Promise<void> {
  const supabase = createClient()
  
  // Önce kitap bilgilerini al (PDF storage path için)
  const book = await getBookById(id, userId)
  
  if (!book) {
    throw new Error('Kitap bulunamadı')
  }

  // Default kitapları (user_id NULL) silmeye izin verme
  if (!book.user_id) {
    throw new Error('Default kitaplar silinemez')
  }

  // Sadece kullanıcının kendi kitabını silebilir
  if (book.user_id !== userId) {
    throw new Error('Bu kitabı silme yetkiniz yok')
  }

  // PDF varsa storage'dan sil
  if (book.pdf_storage_path) {
    try {
      await deleteBookPDF(book.pdf_storage_path)
    } catch {
      // PDF silinemedi ama devam et
    }
  }

  // Database'den kitap kaydını sil
  const { error } = await supabase
    .from('books')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) {
    throw error
  }
}
