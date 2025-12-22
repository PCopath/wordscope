<div align="center">

# WordScope

### Akıllı İngilizce Okuma Yardımcınız

İngilizce kitaplarınızı yükleyin, kelimeleri arayın, anlamlarını öğrenin ve kelime bilginizi quiz'lerle pekiştirin.

[Canlı Demo](https://wordscopeai.com) • [Özellikler](#-özellikler) • [Kurulum](#-kurulum) • [Teknolojiler](#-teknolojiler)

---

</div>

## Genel Bakış

**WordScope**, İngilizce kitap okurken kelime öğrenmeyi kolaylaştırmak için tasarlanmış, yapay zeka destekli bir web uygulamasıdır. PDF veya metin formatındaki kitaplarınızı yükleyin, aradığınız kelimelerin kitabınızdaki tüm kullanımlarını görün, Türkçe çevirileri ve tanımları öğrenin, kişisel kelime defterinizi oluşturun ve öğrendiklerinizi quiz'lerle test edin.

### Neden WordScope?

- **Bağlamsal Öğrenme**: Kelimeleri kitaplarınızın gerçek cümlelerinden öğrenin
- **Anlık Erişim**: Binlerce cümle içinden kelime aramalarını saniyeler içinde yapın
- **Kapsamlı Kaynak**: Sözlük, çeviri ve AI destekli örnek cümleler tek platformda
- **Kişiselleştirilmiş**: Kendi kelime defterinizi oluşturun ve özelleştirilmiş quiz'ler alın
- **Çapraz Cihaz Senkronizasyonu**: Google hesabınızla giriş yapın, her yerden erişin

---

## Özellikler

### Kitap Yönetimi

- **PDF ve Metin Desteği**: PDF dosyalarından otomatik metin çıkarma veya doğrudan .txt yükleme
- **Çoklu Kitap Yönetimi**: İstediğiniz kadar kitap yükleyin ve aralarında kolayca geçiş yapın
- **Bulut Depolama**: Giriş yapan kullanıcılar için Supabase ile güvenli depolama
- **Çevrimdışı Mod**: Giriş yapmadan localStorage ile yerel kullanım

### Gelişmiş Kelime Arama

- **Akıllı Arama**: Kitabınızdaki bir kelimeyi arayın, tüm kullanımlarını görün
- **Sayfalama**: Yüzlerce sonucu kolay gezilebilir sayfalara bölün
- **Önbellekleme**: Daha önce aradığınız kelimeler anında yüklenir
- **Çoklu Sonuç Görünümü**: Tanımlar, çeviriler, kitap cümleleri ve AI örnek cümleler

### Kapsamlı Kelime Bilgisi

- **Sözlük Entegrasyonu**: Free Dictionary API ile detaylı İngilizce tanımlar
- **Çeviri**: Google Translate API ile Türkçe (ve diğer dillere) çeviriler
- **Eş/Zıt Anlamlılar**: Kelimenin eş ve zıt anlamlılarını görün
- **Örnek Cümleler**: Hem kitabınızdan hem de AI ile oluşturulan örnekler
- **Kelime Türü**: İsim, fiil, sıfat gibi gramer bilgileri

### İnteraktif Okuyucu

- **PDF Görüntüleyici**: PDF kitaplarınızı doğrudan uygulamada okuyun
- **Metin Görüntüleyici**: .txt dosyaları için optimize edilmiş okuma deneyimi
- **Kelime Vurgulama**: Aradığınız kelimeler otomatik olarak vurgulanır
- **Sayfa Navigasyonu**: İleri-geri sayfa geçişi ve doğrudan sayfa atlama
- **Zoom Desteği**: Mobil cihazlarda esnek zoom ve dokunmatik kontroller
- **Arama İçinde Arama**: Okurken kelime arayın ve eşleşmeler arasında gezinin

### Kişisel Kelime Defteri

- **Kelime Kaydetme**: İlginizi çeken kelimeleri defterinize ekleyin
- **Bağlamsal Kayıt**: Kelimeyi hangi kitaptan ve cümleden kaydettiğinizi görün
- **Kullanım Sayısı**: Kelimenin kitabınızda kaç kez geçtiğini izleyin
- **Quiz İçin Seçim**: Hangi cümlelerin quiz'de kullanılacağını seçin
- **Masaüstü & Mobil**: Hem geniş ekranlarda panel, hem de mobilde tam ekran görünüm

### Akıllı Quiz Sistemi

- **Özelleştirilebilir Quiz**: Soru sayısı, tür ve kitap seçimi yapın
- **3 Soru Tipi**:
  - **Çeviri**: Kelimeyi Türkçe'ye çevirin (ağırlık: %25)
  - **Tanım**: Doğru tanımı seçin (ağırlık: %37.5)
  - **Kullanım**: Boşluk doldurma (ağırlık: %37.5)
- **Çoktan Seçmeli**: 4 seçenekli sorular (1 doğru + 3 yanlış)
- **İlerleme Takibi**: Quiz geçmişinizi ve başarı oranınızı görün
- **Anlık Geri Bildirim**: Her sorudan sonra doğru cevabı öğrenin

### Dil & Tema Desteği

- **Çoklu Dil Desteği**:
  - Kaynak diller: İngilizce, Almanca, Fransızca, İspanyolca, Portekizce, İtalyanca
  - Hedef diller: Türkçe, İngilizce, Almanca, Fransızca, İspanyolca
- **Karanlık/Aydınlık Tema**: Göz sağlığınız için tema seçeneği
- **Kullanıcı Tercihleri**: Kaynak ve hedef dilinizi profilde kaydedin

### Güvenlik & Performans

- **OAuth 2.0**: Google ile güvenli giriş (Supabase üzerinden)
- **Veri İzolasyonu**: Her kullanıcının verileri tamamen ayrı
- **Önbellekleme**: İstemci tarafı önbellek ile hızlı aramalar
- **Rate Limiting**: API isteklerine dakika başı limit
- **Güvenlik Başlıkları**: CSP, HSTS, X-Frame-Options
- **İstek Loglama**: Production ortamında güvenlik izleme

---

## Teknolojiler

### Frontend

- **[Next.js 15.5.9](https://nextjs.org)** - App Router, React Server Components, Turbopack
- **[React 19.1.0](https://react.dev)** - UI kütüphanesi
- **[TypeScript 5](https://www.typescriptlang.org)** - Tip güvenliği
- **[Tailwind CSS 4](https://tailwindcss.com)** - Utility-first CSS framework
- **[Framer Motion 12](https://www.framer.com/motion)** - Animasyonlar
- **[Lucide React](https://lucide.dev)** - İkonlar
- **[react-pdf 10](https://github.com/wojtekmaj/react-pdf)** - PDF görüntüleme
- **[PDF.js 5](https://mozilla.github.io/pdf.js/)** - PDF metin çıkarma

### Backend & Servisler

- **[Supabase](https://supabase.com)** - PostgreSQL veritabanı, OAuth, Storage
- **[Google Translate API](https://cloud.google.com/translate)** - Çeviri servisi
- **[Hugging Face Inference](https://huggingface.co/inference-api)** - AI örnek cümle üretimi
- **[Google Generative AI](https://ai.google.dev)** - Gemini modeli (opsiyonel)
- **[Free Dictionary API](https://dictionaryapi.dev)** - İngilizce sözlük
- **[MyMemory API](https://mymemory.translated.net)** - Yedek çeviri servisi

### Geliştirme Araçları

- **[Zod](https://zod.dev)** - Schema validasyonu
- **[ESLint 9](https://eslint.org)** - Code linting
- **[Sharp](https://sharp.pixelplumbing.com)** - Görsel optimizasyonu

---

## Kurulum

### Ön Gereksinimler

- **Node.js** 20.x veya üzeri
- **npm** veya **yarn**
- **Supabase hesabı** (ücretsiz tier yeterli)

### 1. Projeyi Klonlayın

```bash
git clone https://github.com/kullaniciadi/wordscope.git
cd wordscope
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

### 3. Supabase Kurulumu

#### 3.1. Supabase Projesi Oluşturun

1. [Supabase Dashboard](https://app.supabase.com)'a gidin
2. "New Project" ile yeni proje oluşturun
3. Proje URL ve anon key'i kopyalayın

#### 3.2. Veritabanı Tablolarını Oluşturun

Supabase SQL Editor'da aşağıdaki tabloları oluşturun:

```sql
-- Kullanıcı profilleri
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  source_language TEXT DEFAULT 'en',
  target_language TEXT DEFAULT 'tr',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kitaplar
CREATE TABLE books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  text TEXT NOT NULL,
  pdf_storage_path TEXT,
  file_size INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Paylaşılan kelime sözlüğü
CREATE TABLE words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word TEXT UNIQUE NOT NULL,
  definitions JSONB,
  translations JSONB,
  ai_examples JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Kullanıcı kelime defterleri
CREATE TABLE saved_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  word_id UUID REFERENCES words(id) ON DELETE CASCADE,
  book_id UUID REFERENCES books(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  translation TEXT,
  occurrence_count INTEGER DEFAULT 1,
  quiz_sentence TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, word_id, book_id)
);

-- Quiz oturumları
CREATE TABLE quiz_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz cevapları
CREATE TABLE quiz_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES quiz_sessions(id) ON DELETE CASCADE,
  saved_word_id UUID REFERENCES saved_words(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) politikaları
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_words ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;

-- Kullanıcılar sadece kendi verilerini görebilir
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own books" ON books FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own books" ON books FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own books" ON books FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own saved words" ON saved_words FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own saved words" ON saved_words FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own saved words" ON saved_words FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own quiz sessions" ON quiz_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quiz sessions" ON quiz_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
```

#### 3.3. Storage Bucket Oluşturun

1. Storage sekmesine gidin
2. "user-books" adında yeni bucket oluşturun
3. Public access'i kapatın (private bucket)

#### 3.4. Google OAuth Ayarlayın

1. [Google Cloud Console](https://console.cloud.google.com)'da yeni proje oluşturun
2. "APIs & Services" > "Credentials" > "Create Credentials" > "OAuth 2.0 Client ID"
3. Authorized redirect URIs ekleyin:
   - `https://<your-project>.supabase.co/auth/v1/callback`
4. Client ID ve Secret'ı kopyalayın
5. Supabase Dashboard > Authentication > Providers > Google'a yapıştırın

### 4. Çevre Değişkenlerini Ayarlayın

`.env.local` dosyası oluşturun:

```bash
# Supabase (Gerekli)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SUPABASE_STORAGE_URL=https://your-project.supabase.co/storage/v1
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=user-books

# Supabase S3 (Storage için - opsiyonel)
SUPABASE_S3_ACCESS_KEY_ID=your-s3-access-key
SUPABASE_S3_SECRET_ACCESS_KEY=your-s3-secret

# Google Cloud (Opsiyonel - çeviri için)
NEXT_PUBLIC_GOOGLE_PROJECT_ID=your-project-id
TRANSLATE_API_KEY=your-translate-api-key

# Hugging Face (Opsiyonel - AI örnek cümleler için)
HUGGINGFACE_API_KEY=your-huggingface-key

# Google Gemini (Opsiyonel - AI için)
GEMINI_API_KEY=your-gemini-key

# Lexicala (Opsiyonel - alternatif sözlük)
LEXICALA_API_KEY=your-lexicala-key
```

**Not**: Sadece Supabase değişkenleri zorunludur. Diğerleri olmadan da uygulama çalışır, ancak bazı özellikler devre dışı kalır.

### 5. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

### 6. Production Build

```bash
npm run build
npm start
```

---

## Proje Yapısı

```
wordscope/
├── src/
│   ├── app/                              # Next.js App Router sayfaları
│   │   ├── layout.tsx                   # Root layout (context providers)
│   │   ├── page.tsx                     # Ana sayfa (landing)
│   │   ├── reader/[bookId]/             # İnteraktif kitap okuyucu
│   │   │   ├── page.tsx
│   │   │   └── components/
│   │   │       ├── ReaderPageClient.tsx
│   │   │       ├── ReaderClient.tsx
│   │   │       ├── PDFViewer.tsx
│   │   │       ├── TextViewer.tsx
│   │   │       └── SearchOverlay.tsx
│   │   ├── quiz/                        # Quiz oluşturma ve çözme
│   │   │   └── page.tsx
│   │   ├── notebook/                    # Kelime defteri
│   │   │   └── page.tsx
│   │   ├── login/                       # Google giriş sayfası
│   │   │   └── page.tsx
│   │   ├── auth/                        # OAuth callback'leri
│   │   │   ├── callback/route.ts
│   │   │   └── auth-code-error/page.tsx
│   │   ├── api/                         # Server-side API routes
│   │   │   ├── dictionary/route.ts     # Kelime tanımları
│   │   │   ├── translate/route.ts      # Çeviri servisi
│   │   │   └── examples/route.ts       # AI örnek cümleler
│   │   ├── privacy/page.tsx             # Gizlilik politikası
│   │   ├── terms/page.tsx               # Kullanım koşulları
│   │   └── faq/page.tsx                 # Sıkça sorulan sorular
│   │
│   ├── components/                       # React bileşenleri
│   │   ├── search/
│   │   │   └── SearchBar.tsx            # Kelime arama çubuğu
│   │   ├── word-detail/
│   │   │   └── WordDetailCard.tsx       # Kelime detay kartı
│   │   ├── WordResults/                 # Sonuç alt bileşenleri
│   │   │   ├── WordHeader.tsx
│   │   │   ├── DefinitionsList.tsx
│   │   │   ├── BookSentencesList.tsx
│   │   │   ├── ExampleSentencesList.tsx
│   │   │   └── Highlighter.tsx
│   │   ├── notebook/                    # Kelime defteri bileşenleri
│   │   │   ├── NotebookPanel.tsx
│   │   │   └── WordCard.tsx
│   │   ├── quiz/                        # Quiz bileşenleri
│   │   │   ├── QuizSetup.tsx
│   │   │   ├── QuizQuestion.tsx
│   │   │   └── QuizResults.tsx
│   │   ├── books/                       # Kitap yönetimi
│   │   │   ├── BookSelector.tsx
│   │   │   └── BookCard.tsx
│   │   ├── upload/                      # Dosya yükleme
│   │   │   └── UploadBook.tsx
│   │   ├── layout/                      # Sayfa düzeni
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── CacheManagement.tsx
│   │   ├── ui/                          # Yeniden kullanılabilir UI
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── LoadingSpinner.tsx
│   │   └── swiss/                       # Swiss tasarım sistemi
│   │       ├── SwissCard.tsx
│   │       ├── SwissButton.tsx
│   │       └── SwissTypography.tsx
│   │
│   ├── context/                          # React Context'ler
│   │   ├── AuthContext.tsx              # Kimlik doğrulama
│   │   ├── ThemeContext.tsx             # Tema yönetimi
│   │   └── LearningContext.tsx          # Dil tercihleri
│   │
│   ├── lib/                              # Utility fonksiyonlar ve servisler
│   │   ├── api/                         # Dış API entegrasyonları
│   │   │   ├── dictionary.ts            # Free Dictionary API
│   │   │   ├── translation.ts           # Google Translate
│   │   │   └── examples.ts              # AI örnek üretimi
│   │   ├── supabase/                    # Supabase işlemleri
│   │   │   ├── client.ts                # Client initialization
│   │   │   ├── server.ts                # Server utilities
│   │   │   ├── books.ts                 # Kitap CRUD
│   │   │   ├── saved-words.ts           # Kelime defteri
│   │   │   ├── words.ts                 # Global kelime kayıtları
│   │   │   ├── quiz.ts                  # Quiz oturum yönetimi
│   │   │   ├── storage.ts               # PDF storage
│   │   │   └── middleware.ts            # İstek güvenliği
│   │   ├── pdf.ts                       # PDF metin çıkarma
│   │   ├── quiz-generator.ts            # Quiz soru üretimi
│   │   ├── db.ts                        # localStorage helpers
│   │   ├── events.ts                    # Custom event system
│   │   ├── animations.ts                # Framer Motion configs
│   │   └── constants/
│   │       └── languages.ts             # Dil tanımları
│   │
│   ├── types/                            # TypeScript tip tanımları
│   │   ├── index.ts                     # Ana tipler
│   │   └── supabase.ts                  # Veritabanı şeması
│   │
│   └── middleware.ts                     # Next.js middleware (logging)
│
├── public/                               # Statik dosyalar
│   ├── Cat_logo.png                     # Uygulama logosu
│   └── fonts/                           # Özel fontlar
│
├── .env.local                           # Çevre değişkenleri (git'e eklenmez)
├── .env.example                         # Örnek çevre değişkenleri
├── next.config.ts                       # Next.js konfigürasyonu
├── tailwind.config.ts                   # Tailwind konfigürasyonu
├── tsconfig.json                        # TypeScript konfigürasyonu
└── package.json                         # Bağımlılıklar ve scriptler
```

---

## Kullanım Senaryoları

### 1. Anonim Kullanıcı (Giriş Yapmadan)

```
1. Ana sayfaya git
2. "Kitap Yükle" butonuna tıkla
3. PDF veya TXT dosyanı seç
4. Kitap yüklendi, localStorage'a kaydedildi
5. Arama çubuğuna bir kelime yaz
6. Sonuçları gör: tanımlar, çeviriler, kitaptaki cümleler
7. İlgini çeken kelimeleri deftere kaydet
8. Quiz oluştur ve çöz
9. Veriler cihazında localStorage'da kalır
```

### 2. Kayıtlı Kullanıcı (Google ile Giriş)

```
1. "Giriş Yap" butonuna tıkla
2. Google hesabınla oturum aç
3. Profil oluşturuldu (kaynak/hedef dil tercihleri)
4. Kitapları yükle → Supabase'e kaydedilir
5. Kelime ara ve deftere kaydet → Bulut senkronizasyonu
6. Başka bir cihazdan giriş yap → Tüm veriler senkronize
7. Quiz geçmişi Supabase'de saklanır
```

### 3. İnteraktif Okuyucu Kullanımı

```
1. Ana sayfada yüklü kitaplarından birini seç
2. "Oku" butonuna tıkla → Okuyucu açılır
3. PDF ise sayfalar arası gezin
4. Arama ikonuna tıkla, kelime ara
5. Eşleşen kelimeler sarı ile vurgulanır
6. "Sonraki/Önceki" ile eşleşmeler arası gezin
7. Mobilde pinch-to-zoom ile yakınlaştır
8. Okurken herhangi bir kelimeyi seçip ara
```

### 4. Quiz Oluşturma ve Çözme

```
1. Deftere en az 4 kelime kaydet
2. "Quiz" sayfasına git
3. Ayarları yap:
   - Soru sayısı: 10
   - Soru tipleri: Çeviri, Tanım, Kullanım
   - Hangi kitaplardan: Tümü veya seçili
4. "Quiz Oluştur" → Sorular oluşturulur
5. Her soruyu cevapla (4 seçenekli çoktan seçmeli)
6. Quiz bitince sonuçları gör: skor, doğru/yanlış cevaplar
7. Yanlış cevaplar tekrar gösterilir, öğrenmeyi pekiştir
```

---

## API Endpoint'leri

### POST `/api/dictionary`

Bir kelimenin tanımlarını ve çevirisini getirir.

**Request:**
```json
{
  "word": "serendipity",
  "sourceLang": "en",
  "targetLang": "tr"
}
```

**Response:**
```json
{
  "definitions": [
    {
      "partOfSpeech": "noun",
      "definition": "The occurrence of events by chance in a happy way",
      "example": "A fortunate stroke of serendipity",
      "synonyms": ["luck", "fortune"],
      "antonyms": []
    }
  ],
  "translation": "tesadüf eseri mutlu rastlantı"
}
```

**Rate Limit:** 20 istek/dakika/IP

---

### POST `/api/translate`

Google Translate API ile metin çevirisi.

**Request:**
```json
{
  "text": "Hello, how are you?",
  "targetLang": "tr",
  "sourceLang": "en"
}
```

**Response:**
```json
{
  "translatedText": "Merhaba, nasılsın?"
}
```

**Rate Limit:** Server-side API anahtarıyla yönetilir

---

### POST `/api/examples`

AI ile örnek cümle üretimi.

**Request:**
```json
{
  "word": "ephemeral",
  "count": 3,
  "sourceLang": "en",
  "targetLang": "tr",
  "preferredModel": "huggingface"
}
```

**Response:**
```json
{
  "examples": [
    {
      "sentence": "The beauty of cherry blossoms is ephemeral, lasting only a few weeks.",
      "translation": "Kiraz çiçeklerinin güzelliği kısa ömürlüdür, sadece birkaç hafta sürer."
    },
    // ... 2 more examples
  ]
}
```

**Rate Limit:** 10 istek/dakika/IP

---

## Veritabanı Şeması

### `profiles`
Kullanıcı profil bilgileri ve dil tercihleri.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | User ID (auth.users'a referans) |
| `email` | TEXT | Kullanıcı e-postası |
| `full_name` | TEXT | Tam isim |
| `avatar_url` | TEXT | Profil fotoğrafı URL'i |
| `source_language` | TEXT | Kaynak dil (varsayılan: 'en') |
| `target_language` | TEXT | Hedef dil (varsayılan: 'tr') |
| `created_at` | TIMESTAMPTZ | Oluşturulma zamanı |
| `updated_at` | TIMESTAMPTZ | Güncellenme zamanı |

---

### `books`
Kullanıcı tarafından yüklenen kitaplar.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | Kitap ID |
| `user_id` | UUID | Kitap sahibi kullanıcı |
| `title` | TEXT | Kitap başlığı |
| `text` | TEXT | Çıkarılmış metin içeriği |
| `pdf_storage_path` | TEXT | Supabase Storage'daki PDF yolu |
| `file_size` | INTEGER | Dosya boyutu (byte) |
| `created_at` | TIMESTAMPTZ | Yüklenme zamanı |

---

### `words`
Tüm kullanıcılar arasında paylaşılan kelime sözlüğü.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | Kelime ID |
| `word` | TEXT | Kelime (unique) |
| `definitions` | JSONB | Tanımlar, eş/zıt anlamlılar |
| `translations` | JSONB | Farklı dillere çeviriler |
| `ai_examples` | JSONB | AI oluşturulmuş örnek cümleler |
| `created_at` | TIMESTAMPTZ | Kayıt zamanı |

---

### `saved_words`
Kullanıcıların kelime defteri kayıtları.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | Kayıt ID |
| `user_id` | UUID | Kullanıcı |
| `word_id` | UUID | Kelime referansı |
| `book_id` | UUID | Hangi kitaptan |
| `word` | TEXT | Kelime (denormalize) |
| `translation` | TEXT | Çeviri |
| `occurrence_count` | INTEGER | Kitapta kaç kez geçiyor |
| `quiz_sentence` | TEXT | Quiz'de kullanılacak cümle |
| `created_at` | TIMESTAMPTZ | Eklenme zamanı |

**Unique Constraint:** `(user_id, word_id, book_id)`

---

### `quiz_sessions`
Quiz oturum kayıtları.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | Oturum ID |
| `user_id` | UUID | Kullanıcı |
| `total_questions` | INTEGER | Toplam soru sayısı |
| `correct_answers` | INTEGER | Doğru cevap sayısı |
| `completed` | BOOLEAN | Tamamlandı mı? |
| `created_at` | TIMESTAMPTZ | Başlangıç zamanı |

---

### `quiz_answers`
Bireysel quiz cevapları.

| Sütun | Tip | Açıklama |
|-------|-----|----------|
| `id` | UUID | Cevap ID |
| `session_id` | UUID | Quiz oturumu |
| `saved_word_id` | UUID | Hangi kelime |
| `question_type` | TEXT | 'translation', 'definition', 'usage' |
| `is_correct` | BOOLEAN | Doğru mu? |
| `created_at` | TIMESTAMPTZ | Cevap zamanı |

---

## Güvenlik

### Kimlik Doğrulama

- **OAuth 2.0** ile Google Sign-In (Supabase üzerinden)
- **JWT token** tabanlı oturum yönetimi
- **Row Level Security (RLS)**: Her kullanıcı sadece kendi verilerine erişebilir

### API Güvenliği

- **Rate Limiting**: API endpoint'leri dakika başı istek limitlerine sahip
- **Input Validation**: Zod ile server-side validasyon
- **Server-Side API Keys**: Hassas anahtarlar sadece server'da, client'ta asla expose edilmez
- **Error Sanitization**: Detaylı hata mesajları production'da gizlenir

### İstek Güvenliği

- **Request Logging**: Middleware ile şüpheli istekler loglanır
- **CORS**: Sadece izin verilen origin'lerden istekler kabul edilir
- **CSP Headers**: Content Security Policy ile XSS koruması
- **HSTS**: HTTP Strict Transport Security
- **X-Frame-Options**: Clickjacking koruması

### Veri Güvenliği

- **Encrypted Connections**: Tüm Supabase bağlantıları SSL/TLS
- **Private Storage**: PDF dosyalar private bucket'ta, signed URL ile erişim
- **User Isolation**: RLS politikalarıyla veri izolasyonu
- **No SQL Injection**: Parametreli sorgular ve ORM kullanımı

### Güvenlik En İyi Pratikleri

1. `.env.local` dosyasını asla commit etmeyin
2. API anahtarlarınızı düzenli olarak döndürün
3. Production ortamında detaylı hataları göstermeyin
4. HTTPS kullanın (Vercel otomatik sağlar)
5. Supabase RLS politikalarını test edin

---

## Deployment

### Vercel'e Deploy

1. **GitHub'a Push**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Vercel Dashboard**
   - [vercel.com](https://vercel.com)'a git
   - "New Project" → GitHub repo'nuzu seç
   - Framework: Next.js (otomatik algılanır)

3. **Environment Variables**
   Settings → Environment Variables'da `.env.local` değişkenlerinizi ekleyin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `TRANSLATE_API_KEY` (opsiyonel)
   - `HUGGINGFACE_API_KEY` (opsiyonel)
   - vb.

4. **Deploy**
   - "Deploy" butonuna tıkla
   - Her `main` branch push'ı otomatik deploy edilir

### Supabase Callback URL'i Güncelle

Deployment sonrası Supabase'de OAuth callback URL'ini güncelleyin:
- `https://your-app.vercel.app/auth/callback`

---

## Katkıda Bulunma

Katkılarınızı bekliyoruz! Projeye katkıda bulunmak için:

1. **Fork** yapın
2. **Feature branch** oluşturun:
   ```bash
   git checkout -b feat/amazing-feature
   ```
3. Değişikliklerinizi **commit** edin:
   ```bash
   git commit -m "feat: add amazing feature"
   ```
4. Branch'inizi **push** edin:
   ```bash
   git push origin feat/amazing-feature
   ```
5. **Pull Request** açın

### Commit Mesajları

Conventional Commits standardını kullanıyoruz:

- `feat:` Yeni özellik
- `fix:` Bug düzeltmesi
- `docs:` Dokümantasyon değişikliği
- `style:` Kod formatı (işlevsellik değişmez)
- `refactor:` Refactoring
- `test:` Test ekleme/düzenleme
- `chore:` Build, config değişiklikleri

### Code Style

- **TypeScript** tip güvenliği zorunlu
- **ESLint** kurallarına uyun
- **Prettier** ile format edin (varsa)
- **Component isimlendirme**: PascalCase
- **Function isimlendirme**: camelCase

---

## Sorun Giderme

### PDF yüklenmiyor

- **Sebep**: PDF'in metin katmanı olmayabilir (taranmış görüntü)
- **Çözüm**: OCR ile işlenmiş PDF kullanın veya metin tabanlı PDF yükleyin

### Çeviri çalışmıyor

- **Sebep**: `TRANSLATE_API_KEY` eksik veya geçersiz
- **Çözüm**: Google Cloud Console'da API key alın ve `.env.local`'a ekleyin
- **Alternatif**: MyMemory API otomatik fallback olarak devreye girer

### Quiz oluşturulmuyor

- **Sebep**: Defterde en az 4 kelime olmalı
- **Çözüm**: Daha fazla kelime kaydedin, sonra tekrar deneyin

### Supabase bağlantı hatası

- **Sebep**: `.env.local` değişkenleri yanlış veya eksik
- **Çözüm**: Supabase Dashboard'dan doğru URL ve anon key'i kopyalayın
- **Kontrol**: `NEXT_PUBLIC_` prefix'inin olduğundan emin olun

### localStorage dolu hatası

- **Sebep**: Tarayıcı localStorage limiti (genelde 5-10MB)
- **Çözüm**: Önbelleği temizleyin veya Google ile giriş yapıp Supabase kullanın

---

## Roadmap

### Planlanıyor

- [ ] Mobil uygulama (React Native)
- [ ] Offline mode PWA desteği
- [ ] Flashcard sistemi
- [ ] Spaced repetition algoritması
- [ ] Sesli telaffuz (Text-to-Speech)
- [ ] Kelime oyunları (kelime eşleştirme, bulmaca)
- [ ] İstatistikler ve öğrenme grafikleri
- [ ] Sosyal özellikler (arkadaşlarla yarış)
- [ ] Daha fazla dil desteği (Çince, Japonca, Rusça)
- [ ] Dark mode için daha fazla tema seçeneği

### Tamamlananlar

- [x] PDF ve metin kitap yükleme
- [x] Kelime arama ve tanımlar
- [x] Türkçe çeviri
- [x] Kelime defteri
- [x] Quiz sistemi
- [x] Google OAuth
- [x] İnteraktif okuyucu
- [x] Mobil responsive tasarım
- [x] Dark/Light tema

---

## Lisans

Bu proje **MIT Lisansı** altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

## İletişim & Destek

- **Website**: [wordscopeai.com](https://wordscopeai.com)
- **GitHub Issues**: [github.com/kullaniciadi/wordscope/issues](https://github.com/kullaniciadi/wordscope/issues)
- **E-posta**: support@wordscopeai.com (varsa)

---

## Teşekkürler

Bu proje aşağıdaki harika açık kaynak projeler sayesinde mümkün oldu:

- [Next.js](https://nextjs.org) - React framework'ü
- [Supabase](https://supabase.com) - Backend-as-a-Service
- [Tailwind CSS](https://tailwindcss.com) - CSS framework
- [Framer Motion](https://www.framer.com/motion) - Animasyon kütüphanesi
- [PDF.js](https://mozilla.github.io/pdf.js/) - PDF işleme
- [Free Dictionary API](https://dictionaryapi.dev) - Sözlük servisi
- [Hugging Face](https://huggingface.co) - AI model hosting

---

<div align="center">

**⭐ Projeyi beğendiyseniz yıldız vermeyi unutmayın! ⭐**

Mutlu öğrenmeler! 📚

</div>
