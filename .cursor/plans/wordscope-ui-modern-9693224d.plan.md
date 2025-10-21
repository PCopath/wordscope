<!-- 9693224d-a1a4-4a07-8b36-53045f43289e 4a29d353-fb41-4a58-8e6e-a91aa52743a9 -->
# Vocabulary Notebook & Quiz Sistemi Implementasyonu

## 1. Notebook Entegrasyonu Düzeltmeleri

### 1.1 WordDetailCard'a bookTitle Prop'u Ekleme

**Dosya:** `src/components/word-detail/WordDetailCard.tsx`

- `bookTitle` prop'unu ekle
- WordHeader'a bookTitle'ı geçir

### 1.2 Ana Sayfa Entegrasyonu

**Dosya:** `src/app/page.tsx`

- WordDetailCard'a `bookTitle={bookData?.title || 'Unknown Book'}` prop'unu ekle
- NotebookPanel ve NotebookPanelMobile'a refresh callback ekle

### 1.3 Notebook Real-Time Updates

**Dosya:** `src/components/notebook/NotebookPanel.tsx`

- `useEffect` ile localStorage değişikliklerini dinle
- Custom event ile kelime eklenince/silinince paneli güncelle
- `window.addEventListener('storage')` kullan

**Dosya:** `src/app/notebook/page.tsx`

- Sayfa açıldığında otomatik refresh
- Custom event listener ekle

### 1.4 Storage Event System

**Yeni dosya:** `src/lib/events.ts`

```typescript
// Custom event dispatcher for notebook updates
export const notebookEvents = {
  dispatch: () => {
    window.dispatchEvent(new CustomEvent('notebook-updated'));
  },
  listen: (callback: () => void) => {
    window.addEventListener('notebook-updated', callback);
    return () => window.removeEventListener('notebook-updated', callback);
  }
};
```

**Güncellenecek:** `src/lib/db.ts`

- `saveToNotebook` ve `removeFromNotebook` fonksiyonlarında event dispatch et

## 2. Quiz Sistemi

### 2.1 Quiz Types

**Güncellenecek:** `src/types/index.ts`

```typescript
export interface QuizQuestion {
  id: string;
  word: SavedWord;
  type: 'translation' | 'definition' | 'usage';
  question: string;
  correctAnswer: string;
  options: string[];
}

export interface QuizSession {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  answers: { [questionId: string]: string };
  score: number;
  isCompleted: boolean;
  startedAt: string;
  completedAt?: string;
}

export interface QuizSettings {
  questionCount: number;
  questionTypes: ('translation' | 'definition' | 'usage')[];
  selectedBooks: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}
```

### 2.2 Quiz Generator

**Yeni dosya:** `src/lib/quiz-generator.ts`

- `generateQuiz(words: SavedWord[], settings: QuizSettings): QuizQuestion[]`
- Translation questions: "What does X mean in Turkish?"
- Definition questions: "Which word matches this definition?"
- Usage questions: "Fill in the blank" (gelecekte)
- Random option generator (3 yanlış + 1 doğru)

### 2.3 Quiz Components

**Yeni dosya:** `src/components/quiz/QuizSetup.tsx`

- Quiz ayarları seçimi (soru sayısı, tip, kitap)
- "Start Quiz" butonu
- Kaydedilen kelime sayısı kontrolü (min 4 kelime)

**Yeni dosya:** `src/components/quiz/QuizQuestion.tsx`

- Soru gösterimi
- 4 seçenek (A, B, C, D)
- Cevap seçimi
- Timer (opsiyonel)
- Progress bar

**Yeni dosya:** `src/components/quiz/QuizResults.tsx`

- Skor gösterimi
- Doğru/yanlış cevaplar listesi
- Yanlış cevaplanan kelimeleri tekrar çalış butonu
- Ana sayfaya dön / Yeni quiz başlat

**Yeni dosya:** `src/components/quiz/QuizProgress.tsx`

- Soru sayacı (3/10)
- Progress bar
- Skor göstergesi

### 2.4 Quiz Page

**Yeni dosya:** `src/app/quiz/page.tsx`

- Quiz setup → Quiz session → Results flow
- State management (useState)
- Timer logic
- Answer checking
- Score calculation

### 2.5 Notebook'tan Quiz Başlatma

**Güncellenecek:** `src/app/notebook/page.tsx`

- "Quiz Başlat" butonunu aktif et
- `/quiz` sayfasına yönlendir
- Selected words'ü query param ile geçir (opsiyonel)

## 3. UI/UX İyileştirmeleri

### 3.1 Animasyonlar

- Quiz soru geçişlerinde smooth transition
- Doğru/yanlış cevap feedback (yeşil/kırmızı flash)
- Skor artışında confetti effect (opsiyonel)

### 3.2 Responsive Design

- Mobile: Tek sütun, büyük butonlar
- Desktop: İki sütun (soru + progress)

### 3.3 Accessibility

- Keyboard navigation (1-4 tuşları ile cevap)
- Screen reader support
- Focus management

## 4. Implementasyon Sırası

1. Event system oluştur
2. Storage'a event dispatch ekle
3. WordDetailCard ve ana sayfayı düzelt
4. Notebook real-time updates
5. Quiz types tanımla
6. Quiz generator yaz
7. Quiz components oluştur
8. Quiz page implement et
9. Notebook'tan quiz başlatma
10. Test ve polish

## 5. Bonus Özellikler (Zaman Kalırsa)

- Quiz history (localStorage)
- Streak tracking (günlük quiz)
- Difficulty ayarı (kolay: 4 seçenek, zor: 6 seçenek)
- Flashcard mode (quiz'den ayrı)
- Spaced repetition (yanlış cevaplanan kelimeler daha sık çıksın)

### To-dos

- [ ] Event system oluştur ve db.ts'ye entegre et
- [ ] WordDetailCard ve ana sayfaya bookTitle prop'unu ekle
- [ ] Notebook panel ve sayfasına real-time update ekle
- [ ] Quiz için type tanımlarını ekle
- [ ] Quiz generator fonksiyonunu yaz
- [ ] QuizSetup bileşenini oluştur
- [ ] QuizQuestion bileşenini oluştur
- [ ] QuizResults bileşenini oluştur
- [ ] Quiz sayfasını implement et
- [ ] Notebook'tan quiz başlatma entegrasyonu