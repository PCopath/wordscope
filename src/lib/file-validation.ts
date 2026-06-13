/**
 * PDF dosya doğrulaması.
 *
 * `file.type` (tarayıcının bildirdiği MIME) sahtelenebilir, bu yüzden
 * dosyanın gerçek içeriğini ("%PDF-" magic byte'ları) kontrol ederiz.
 * Ayrıca boyut limiti uygulayarak storage suistimalini / DoS'u engelleriz.
 */

// İzin verilen maksimum dosya boyutu (50 MB)
export const MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024;

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Bir dosyanın gerçekten geçerli, boyut limiti içinde bir PDF olup olmadığını doğrular.
 */
export async function validatePdfFile(file: File): Promise<FileValidationResult> {
  // 1) Boyut kontrolü
  if (file.size === 0) {
    return { valid: false, error: 'File is empty.' };
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    const maxMb = Math.floor(MAX_PDF_SIZE_BYTES / (1024 * 1024));
    return { valid: false, error: `File is too large. Maximum size is ${maxMb} MB.` };
  }

  // 2) Uzantı/MIME ön kontrolü (hızlı eleme)
  if (file.type && file.type !== 'application/pdf') {
    return { valid: false, error: 'Please upload only PDF files.' };
  }

  // 3) Magic byte kontrolü — gerçek içerik "%PDF-" ile başlamalı
  try {
    const header = new Uint8Array(await file.slice(0, 5).arrayBuffer());
    const signature = String.fromCharCode(...header);
    if (signature !== '%PDF-') {
      return { valid: false, error: 'File is not a valid PDF.' };
    }
  } catch {
    return { valid: false, error: 'Could not read the file.' };
  }

  return { valid: true };
}
