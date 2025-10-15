<!-- 9693224d-a1a4-4a07-8b36-53045f43289e e9c91291-bf13-4c84-a84d-ead4fb0093d8 -->
# WordScope UI/UX Modernizasyonu ve Özellik Geliştirme Planı

## 1. Paket Bağımlılıkları ve Konfigürasyon

**Eklenecek paketler:**

- `framer-motion` - smooth animasyonlar için
- `lucide-react` - modern, temiz ikonlar için

**Dosya:** `package.json`

```json
"dependencies": {
  "framer-motion": "^11.15.0",
  "lucide-react": "^0.468.0"
}
```

## 2. Theme Context ve Dark Mode Yapısı

**Yeni dosya:** `src/context/ThemeContext.tsx`

- Light/dark mode state yönetimi
- localStorage ile persistence
- System preference desteği

**Güncellenecek:** `src/app/layout.tsx`

- ThemeProvider sarmalayıcı ekleme
- Dark mode için `<html>` tag'ine `dark` class binding

## 3. Vocabulary Notebook Sistemi

### 3.1 Type Tanımları

**Güncellenecek:** `src/types/index.ts`

```typescript
export interface SavedWord {
  word: string;
  translation: string;
  bookTitle: string;
  savedAt: string;
  occurrenceCount: number;
  firstDefinition?: string;
}

export interface VocabularyNotebook {
  words: SavedWord[];
  bookContext: { [bookTitle: string]: SavedWord[] };
}
```

### 3.2 Storage Katmanı

**Güncellenecek:** `src/lib/db.ts`

- `saveToNotebook(word: SavedWord)` fonksiyonu
- `removeFromNotebook(word: string)` fonksiyonu
- `getNotebookWords()` fonksiyonu
- `getBookWords(bookTitle: string)` fonksiyonu
- `isWordSaved(word: string)` kontrolü

## 4. Bileşen Refactoring - Mobil First

### 4.1 Upload Section

**Yeni dosya:** `src/components/upload/UploadSection.tsx`

- Mevcut `UploadBook.tsx` kodunu mobil-first yaklaşımla yeniden yaz
- Drag & drop desteği ekle
- Framer Motion ile yumuşak geçişler
- Tailwind: `rounded-2xl`, `shadow-lg`, daha fazla padding/spacing

### 4.2 Search Bar

**Yeni dosya:** `src/components/search/SearchBar.tsx`

- Enter tuşu desteği (mevcut zaten var, iyileştir)
- Loading spinner animasyonu (Framer Motion)
- Focus ring ve hover effects iyileştir
- Auto-complete önerisi için placeholder (opsiyonel, gelecekte)

### 4.3 Word Detail Bileşenleri

**Yeni klasör:** `src/components/word-detail/`

- `WordDetailCard.tsx` - Ana container (mevcut WordResults yerine)
- `WordHeader.tsx` - Başlık, çeviri, kaydet butonu
- `DefinitionsList.tsx` - Tanımlar listesi
- `BookSentencesList.tsx` - Kitaptan cümleler
- `ExampleSentencesList.tsx` - Örnek cümleler

**Özellikler:**

- Her bileşende "Save to Notebook" butonu (kalp ikonu, toggle)
- Loading skeleton states
- Framer Motion ile expand/collapse animasyonları
- Mobile: tam genişlik cards, Desktop: grid layout

### 4.4 Vocabulary Notebook Panel

**Yeni dosya:** `src/components/notebook/NotebookPanel.tsx`

- Sağ tarafta sticky panel (desktop: w-80, mobile: bottom sheet)
- Mini word cards (word, short meaning, occurrence count)
- "View All" butonu → ayrı sayfaya yönlendir
- Framer Motion slide-in/out animasyonları
- Book filter dropdown

**Yeni dosya:** `src/components/notebook/WordCard.tsx`

- Kompakt görünüm
- Remove butonu
- Tıklayınca kelimeyi ara

### 4.5 Vocabulary Notebook Sayfası

**Yeni dosya:** `src/app/notebook/page.tsx`

- Tam ekran Vocabulary Notebook
- Tüm kaydedilmiş kelimeleri listele
- Book context tabs
- Gelecekte quiz, flashcard için yer tutucu UI
- Export/import fonksiyonları için butonlar (placeholder)

### 4.6 Cache Management

**Güncellenecek:** `src/app/components/CacheManagement.tsx`

- Accordion/collapsible yapı (başlangıçta kapalı)
- Framer Motion ile açılma/kapanma
- Mobil-first: stack, desktop: horizontal chips
- Daha soft renkler (yellow → amber/blue)

## 5. Layout ve Navigation

**Güncellenecek:** `src/app/components/Header.tsx`

- Dark mode toggle butonu (ay/güneş ikonu)
- Notebook sayfasına link
- Mobil hamburger menü (eğer gerekirse)
- Sticky header with backdrop blur

**Güncellenecek:** `src/app/page.tsx`

- Ana layout: mobilde tek sütun, desktop'ta sidebar + content
- NotebookPanel'i conditionally render et
- Theme context kullan
- State management iyileştirmeleri

## 6. Styling ve Animasyon İyileştirmeleri

### 6.1 Global Styles

**Güncellenecek:** `src/app/globals.css`

- Dark mode CSS variables
- Smooth transitions için global utilities
- Focus-visible ring styles
- Safe area insets

### 6.2 Tailwind Yapılandırması

- Dark mode: 'class' strategy (zaten varsayılan)
- Custom colors (opsiyonel accent renkleri)
- Shadow utilities

### 6.3 Framer Motion Presets

**Yeni dosya:** `src/lib/animations.ts`

- `fadeIn`, `slideIn`, `scaleIn` variants
- Reusable animation configs
- Stagger children animations

## 7. UX İyileştirmeleri

### 7.1 Loading States

- Skeleton screens (her majör bileşen için)
- Spinner animasyonları (Framer Motion)
- Progressive loading (örn. önce word header, sonra definitions)

### 7.2 Empty States

- "No book uploaded" → friendly illustration/emoji
- "No search results" → suggest similar words
- "Notebook empty" → onboarding mesajı

### 7.3 Error Handling

- Toast notifications (basit, kenarda)
- Inline error messages
- Retry butonları

## 8. Responsive Design Checklist

- **Mobile (360-428px):** Tek sütun, bottom sheet notebook
- **Tablet (768-1024px):** İki sütun layout başlangıcı
- **Desktop (1280px+):** Sidebar notebook, geniş content area
- Tüm touch targets minimum 44x44px
- Typography: 16px base, responsive scale
- Images: Next/Image with proper sizes (şu an PDF, ileride cover image)

## 9. Accessibility

- ARIA labels tüm interactive elements
- Keyboard navigation (Tab, Enter, Esc)
- Focus management (modal/drawer açılışlarında)
- Color contrast check (dark mode dahil)
- Screen reader friendly

## 10. İş Akışı ve Entegrasyon

### Uygulama akışı:

1. PDF yükle → `UploadSection`
2. Kelime ara → `SearchBar` 
3. Sonuçları gör → `WordDetailCard`
4. Notebook'a kaydet → `NotebookPanel` (sağda)
5. Notebook sayfasına git → `/notebook` route
6. Quiz/flashcard (gelecek) → placeholder butonlar

### State management:

- Ana sayfa: `useState` ile mevcut yapı devam
- Theme: Context API
- Notebook: localStorage + context (opsiyonel, başta useState yeterli)

## Implementasyon Sırası

1. Paket kurulumu ve theme context
2. Dark mode toggle ve global styles
3. Vocabulary notebook storage katmanı
4. Bileşen refactoring (upload, search, word detail)
5. Notebook panel ve sayfası
6. Animasyonlar ve polish
7. Responsive test ve fixes
8. Accessibility audit

### To-dos

- [ ] Framer Motion ve Lucide React paketlerini kur
- [ ] ThemeContext oluştur, layout.tsx'e entegre et, dark mode toggle ekle
- [ ] Vocabulary Notebook için type tanımlarını ekle
- [ ] db.ts'ye notebook storage fonksiyonlarını ekle
- [ ] Framer Motion için reusable animation variants oluştur
- [ ] UploadSection bileşenini yeniden yaz (mobil-first, animasyonlar, dark mode)
- [ ] SearchBar bileşenini iyileştir (animasyonlar, loading states)
- [ ] Word detail bileşenlerini parçala ve yeniden yaz (WordHeader, Definitions, Sentences)
- [ ] NotebookPanel bileşenini oluştur (sidebar/bottom sheet, mini cards)
- [ ] /notebook sayfasını oluştur (tam liste, book context, quiz placeholder)
- [ ] CacheManagement'ı collapsible yap, animasyon ekle
- [ ] Header ve Footer'ı güncelle (dark toggle, notebook link, sticky)
- [ ] Ana page.tsx'i yeni bileşenlerle entegre et, layout düzenle
- [ ] globals.css'e dark mode variables, smooth transitions ekle
- [ ] Responsive tasarım testi, mobil-first iyileştirmeleri
- [ ] ARIA labels, keyboard navigation, focus management ekle