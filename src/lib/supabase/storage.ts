import { createClient } from './client'

const BUCKET_NAME = 'books'

export interface UploadResult {
  path: string
  url: string
  size: number
}

export interface SignedUrlResult {
  url: string
  expiresAt: string
}

/**
 * PDF dosyasını Supabase Storage'a yükler
 */
export async function uploadBookPDF(
  userId: string, 
  bookId: string, 
  file: File
): Promise<UploadResult> {
  const supabase = createClient()
  
  // Bucket'ın var olup olmadığını kontrol et
  const bucketExists = await checkStorageBucket()
  if (!bucketExists) {
    throw new Error(`Storage bucket '${BUCKET_NAME}' bulunamadı. Lütfen Supabase Dashboard'da bucket'ı oluşturun.`)
  }
  
  const fileExt = file.name.split('.').pop()
  const fileName = `${bookId}.${fileExt}`
  const filePath = `${userId}/${fileName}`
  
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (error) {
    throw new Error(`PDF yüklenirken hata oluştu: ${error.message}`)
  }

  // Keep the bucket private and return a short-lived URL for the current session.
  const { data: urlData, error: signedUrlError } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, 3600)

  if (signedUrlError) {
    await supabase.storage.from(BUCKET_NAME).remove([filePath])
    throw new Error(`PDF erişim bağlantısı oluşturulamadı: ${signedUrlError.message}`)
  }

  return {
    path: data.path,
    url: urlData.signedUrl,
    size: file.size
  }
}

/**
 * PDF için signed URL oluşturur (1 saat geçerli)
 */
export async function getBookPDFUrl(storagePath: string): Promise<SignedUrlResult> {
  const supabase = createClient()
  
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(storagePath, 3600) // 1 saat

  if (error) {
    throw new Error(`PDF URL oluşturulurken hata oluştu: ${error.message}`)
  }

  return {
    url: data.signedUrl,
    expiresAt: new Date(Date.now() + 3600 * 1000).toISOString()
  }
}

/**
 * PDF dosyasını Supabase Storage'dan siler
 */
export async function deleteBookPDF(storagePath: string): Promise<void> {
  const supabase = createClient()
  
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([storagePath])

  if (error) {
    throw new Error(`PDF silinirken hata oluştu: ${error.message}`)
  }
}


/**
 * Storage bucket'ının var olup olmadığını kontrol eder
 */
export async function checkStorageBucket(): Promise<boolean> {
  const supabase = createClient()
  
  try {
    // Doğrudan bucket'a erişmeyi dene
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .list('', { limit: 1 })
    
    if (error) {
      return false
    }
    
    return true
  } catch {
    return false
  }
}

/**
 * Kullanıcının storage kullanımını kontrol eder
 */
export async function getUserStorageUsage(userId: string): Promise<number> {
  const supabase = createClient()
  
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list(userId, {
      limit: 1000,
      sortBy: { column: 'created_at', order: 'desc' }
    })

  if (error) {
    return 0
  }

  return data.reduce((total, file) => total + (file.metadata?.size || 0), 0)
}
