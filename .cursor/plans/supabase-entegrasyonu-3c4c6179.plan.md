<!-- 3c4c6179-4e8f-4c11-a7d9-b77dce39ccfd a9cdbc49-dd9c-4a41-b0be-540e3f4598b6 -->
# Supabase Entegrasyonu ve Auth Sistemi

## 1. Supabase Kurulumu ve Database Schema

### 1.1 Supabase Client Konfigürasyonu

- `@supabase/supabase-js` ve `@supabase/ssr` paketlerini yükle
- `src/lib/supabase/client.ts` oluştur (client-side)
- `src/lib/supabase/server.ts` oluştur (server-side)
- `src/lib/supabase/middleware.ts` oluştur (auth middleware)
- `.env.local` dosyasına Supabase URL ve ANON_KEY ekle

### 1.2 Database Migration

Supabase'de aşağıdaki tabloları oluştur:

- **profiles**: Kullanıcı profilleri (id, email, created_at, updated_at)
- **books**: Kitaplar (id, user_id, title, text, uploaded_at)
- **saved_words**: Notebook kelimeleri (id, user_id, book_id, word, translation, saved_at, occurrence_count, first_definition)
- **quiz_sessions**: Quiz oturumları (id, user_id, started_at, completed_at, score, settings)
- **quiz_answers**: Quiz cevapları (id, session_id, question_data, user_answer, is_correct)

RLS (Row Level Security) politikalarını ayarla:

- Her kullanıcı sadece kendi verilerini görebilsin
- Okuma modu için public read erişimi olmasın

## 2. Authentication Sistemi

### 2.1 Auth Provider ve Hooks

- `src/context/AuthContext.tsx` oluştur
- Google OAuth ayarlarını Supabase dashboard'da yapılandır
- Auth state yönetimi için hooks ekle: `useAuth()`, `useUser()`
- Session yönetimi ve token refresh mekanizması

### 2.2 Login/Signup Sayfaları

- `src/app/login/page.tsx` oluştur
- Google OAuth butonu ekle
- Redirect logic (auth sonrası home'a dön)
- Protected route middleware oluştur

### 2.3 Layout Güncellemeleri

- `src/app/layout.tsx` içine `AuthProvider` ekle
- Header'a kullanıcı bilgisi ve logout butonu ekle (`src/app/components/Header.tsx`)
- Auth durumuna göre UI değişiklikleri

## 3. Database İşlemleri - Supabase API

### 3.1 Book Operations

`src/lib/supabase/books.ts` oluştur:

- `createBook(userId, title, text)`: Yeni kitap kaydet
- `getBooksByUser(userId)`: Kullanıcının kitaplarını getir
- `getBookById(id, userId)`: Tek kitap getir
- `deleteBook(id, userId)`: Kitap sil

### 3.2 Saved Words Operations

`src/lib/supabase/saved-words.ts` oluştur:

- `saveWordToNotebook(userId, bookId, wordData)`: Kelime kaydet
- `getNotebookWords(userId)`: Tüm kelimeleri getir
- `getBookWords(userId, bookId)`: Kitaba özel kelimeleri getir
- `removeWordFromNotebook(userId, wordId)`: Kelime sil
- `isWordSaved(userId, word, bookId)`: Kelime kaydedilmiş mi kontrol

### 3.3 Quiz Operations

`src/lib/supabase/quiz.ts` oluştur:

- `createQuizSession(userId, settings)`: Quiz oturumu başlat
- `saveQuizAnswer(sessionId, questionData, userAnswer, isCorrect)`: Cevap kaydet
- `completeQuizSession(sessionId, score)`: Quiz'i tamamla
- `getQuizHistory(userId)`: Kullanıcı quiz geçmişi
- `getQuizStats(userId)`: İstatistikler (ortalama skor, toplam quiz sayısı vb.)

## 4. Mevcut Kodun Güncellenmesi

### 4.1 localStorage Yerine Supabase Kullanımı

Güncellenecek dosyalar:

- `src/lib/db.ts`: `clientStorage` fonksiyonlarını Supabase calls'lara dönüştür
- `src/app/page.tsx`: Book ve word işlemlerini auth-aware yap
- `src/components/upload/UploadSection.tsx`: Upload sonrası Supabase'e kaydet
- `src/components/notebook/NotebookPanel.tsx`: Notebook verilerini Supabase'den çek
- `src/app/quiz/page.tsx`: Quiz session'ları Supabase'e kaydet

### 4.2 Protected Routes

- Middleware ekle: `src/middleware.ts`
- `/notebook` ve `/quiz` rotalarını koru
- Upload ve save işlemlerini auth gerektir
- Okuma modunda gezinme: Giriş yapmadan kitap okuma ve kelime arama izin ver, kaydetme işlemleri auth gerektirsin

### 4.3 UI/UX Değişiklikleri

- Login olmayan kullanıcılar için "Kaydetmek için giriş yapın" mesajları
- Save butonlarını auth durumuna göre disable et
- Header'da user profil menüsü
- Empty states (hiç kitap/kelime yoksa)

## 5. Type Definitions Güncellemeleri

`src/types/index.ts` güncelle:

- `User` interface ekle (id, email, created_at)
- `BookData` interface güncelle (id, userId eklenir)
- `SavedWord` interface güncelle (id, userId, bookId eklenir)
- `QuizSession` interface güncelle (id, userId eklenir)
- `QuizAnswer` interface ekle

## 6. Migration ve Test

### 6.1 Veri Taşıma (Opsiyonel)

- localStorage'daki mevcut verileri Supabase'e taşıma utility'si (tek kullanımlık)
- Kullanıcı ilk login olduğunda localStorage'ı kontrol et ve taşı

### 6.2 Test Senaryoları

- Google OAuth ile giriş/çıkış
- Kitap yükleme ve saklama
- Kelime kaydetme ve silme
- Quiz oluşturma ve tamamlama
- Okuma modunda gezinme (auth olmadan)
- RLS kontrolü (başka kullanıcının verilerine erişememe)

## Önemli Notlar

- **Okuma Modu**: Kullanıcı giriş yapmadan kelime arama ve kitap okuma yapabilir, ancak kitap yükleme ve kelime kaydetme için giriş gereklidir
- **Google OAuth**: Sadece Google ile giriş desteklenir, email/password yok
- **API Cache**: Kelime tanımları ve örnekleri her seferinde API'den çekilir, Supabase'e kaydedilmez
- **Quiz Sonuçları**: Tüm quiz oturumları ve cevapları Supabase'e kaydedilir
- **RLS**: Tüm tablolar için Row Level Security aktif, kullanıcılar sadece kendi verilerine erişebilir

## Dosya Yapısı

```
src/
├── lib/
│   └── supabase/
│       ├── client.ts          # Client-side Supabase client
│       ├── server.ts          # Server-side Supabase client
│       ├── middleware.ts      # Auth middleware
│       ├── books.ts           # Book CRUD operations
│       ├── saved-words.ts     # Saved words operations
│       └── quiz.ts            # Quiz operations
├── context/
│   └── AuthContext.tsx        # Auth state management
├── app/
│   ├── login/
│   │   └── page.tsx           # Login page
│   └── middleware.ts          # Route protection
└── types/
    └── supabase.ts            # Supabase type definitions
```

### To-dos

- [ ] Supabase client kurulumu ve environment variables yapılandırması
- [ ] Database migration ile tabloları oluştur ve RLS politikalarını ayarla
- [ ] AuthContext ve Google OAuth entegrasyonu
- [ ] Login sayfası ve auth flow oluştur
- [ ] Book, saved words ve quiz için Supabase API fonksiyonları
- [ ] Mevcut localStorage kullanan kodları Supabase'e geçir
- [ ] Middleware ile route protection ve okuma modu implementasyonu
- [ ] Header, auth UI ve empty states güncellemeleri
- [ ] TypeScript type definitions güncellemeleri
- [ ] Auth flow, CRUD operations ve RLS testleri