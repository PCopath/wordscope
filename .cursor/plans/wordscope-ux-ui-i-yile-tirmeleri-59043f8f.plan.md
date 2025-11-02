<!-- 59043f8f-5fd7-4e25-93a7-315ac4b6a51c 36f70a81-fb57-4e92-8531-352c39fe770f -->
# Wordscope UX/UI İyileştirme Uygulama Planı

## Genel Yaklaşım

Mevcut layout'tan overlay/drawer sistemine geçiş yaparak okuma odaklı bir deneyim oluşturulacak. Tüm değişiklikler mobil-first yaklaşımıyla yapılacak.

## Faz 1: Layout ve Panel Sistemi

### 1.1 WordDetailPanel Component Oluşturma

**Dosya:** `src/app/reader/[bookId]/components/WordDetailPanel.tsx`

- Desktop: Sağdan slide-in drawer (%30 genişlik)
- Tablet: Sağdan slide-in overlay (%40 genişlik)
- Mobil: Bottom sheet (max-height: 80vh, rounded-t-3xl)
- Backdrop ile ana içeriği vurgulama
- Escape tuşu ve backdrop tıklama ile kapatma
- Framer Motion animasyonları

### 1.2 ReaderClient Layout Değişikliği

**Dosya:** `src/app/reader/[bookId]/components/ReaderClient.tsx`

- WordDetailCard'ı WordDetailPanel içine taşıma
- Panel açık/kapalı state yönetimi
- Ana okuyucuyu tam genişlik yapma (panel kapalıyken)
- Panel açıkken ana okuyucu %70 genişlik (desktop)

### 1.3 Responsive Breakpoint Stratejisi

- Mobil (<768px): Bottom sheet pattern
- Tablet (768px-1023px): Overlay drawer %40
- Desktop (≥1024px): Overlay drawer %30

## Faz 2: Metin İçi Kelime Seçme

### 2.1 TextViewer Güncelleme

**Dosya:** `src/app/reader/[bookId]/components/TextViewer.tsx`

- Kelime segmentlerine onClick handler ekleme
- Hover state ekleme (bg-blue-50 dark:bg-blue-900/20)
- Seçilen kelimeyi callback ile parent'a gönderme
- Kelime seçildiğinde WordDetailPanel'i açma
- cursor-pointer class ekleme

### 2.2 ReaderClient Entegrasyonu

**Dosya:** `src/app/reader/[bookId]/components/ReaderClient.tsx`

- TextViewer'a onWordSelect callback prop'u ekleme
- handleWordSearch ile entegre etme
- Panel state yönetimi

## Faz 3: Tipografi İyileştirmeleri

### 3.1 TextViewer Tipografi

**Dosya:** `src/app/reader/[bookId]/components/TextViewer.tsx`

- Font size: 18px (mobile), 20px (desktop)
- Line-height: 1.75
- Max-width: 65ch
- Letter-spacing: 0.01em
- Font-family: 'Georgia', 'Times New Roman', serif (serif font)
- Padding: 2rem (mobile), 3rem (desktop)

### 3.2 WordDetailPanel Tipografi

**Dosya:** `src/app/reader/[bookId]/components/WordDetailPanel.tsx`

- WordHeader: 2rem (mobile), 2.5rem (desktop)
- Translation: 1.125rem, line-height 1.6
- Definitions: 1rem, line-height 1.7
- Part-of-speech badges: 0.875rem

### 3.3 Global CSS Güncellemeleri

**Dosya:** `src/app/globals.css`

- Okuma odaklı font tanımlamaları
- Line-height varsayılanları

## Faz 4: Sekme Yapısı

### 4.1 Tabs Component Oluşturma

**Dosya:** `src/components/ui/Tabs.tsx`

- Basit tabs implementasyonu (framer-motion ile)
- TabsList ve TabsTrigger bileşenleri
- TabsContent ile içerik gösterimi
- Keyboard navigasyon desteği
- WCAG uyumlu ARIA labels

### 4.2 WordDetailPanel Sekmeler

**Dosya:** `src/app/reader/[bookId]/components/WordDetailPanel.tsx`

- Tab 1: Kitaptan Cümleler (BookSentencesList)
- Tab 2: Örnek Cümleler (ExampleSentencesList)
- Tab içeriği animasyonları
- Sayfa değiştirme pagination'ı koruma

## Faz 5: Spacing ve Görsel Tasarım

### 5.1 Spacing Sistemi Güncellemeleri

- Container padding: p-6 (mobile), p-8 (desktop)
- Section gap: space-y-6 (mobile), space-y-8 (desktop)
- Card padding: p-6
- Button padding: px-6 py-3 (min-height: 44px)

### 5.2 Border Radius ve Shadows

- Small cards: rounded-xl (12px)
- Large cards: rounded-2xl (16px)
- Buttons: rounded-lg (8px)
- Panels: rounded-t-3xl (mobil bottom sheet)
- Shadow-lg ve shadow-2xl kullanımı

### 5.3 WordDetailCard Güncelleme

**Dosya:** `src/components/word-detail/WordDetailCard.tsx`

- Spacing iyileştirmeleri
- Modern border radius ve shadows

## Faz 6: Erişilebilirlik

### 6.1 Keyboard Navigation

**Dosyalar:**

- `src/app/reader/[bookId]/components/WordDetailPanel.tsx`
- `src/app/reader/[bookId]/components/ReaderClient.tsx`
- Escape tuşu ile panel kapatma
- Tab order yönetimi
- Focus trap (modal açıkken)

### 6.2 ARIA Labels

- Panel için role="dialog", aria-modal="true"
- Kelime seçme butonları için aria-label
- Sekmeler için aria-controls ve aria-selected
- Screen reader announcements

### 6.3 Focus States

**Dosya:** `src/app/globals.css`

- Visible focus-visible outline (2px solid #2563eb)
- Outline offset: 2px
- Border radius: 4px

## Faz 7: Animasyonlar

### 7.1 Panel Animasyonları

**Dosya:** `src/app/reader/[bookId]/components/WordDetailPanel.tsx`

- Desktop: slideInRight (x: '100%' → 0)
- Mobile: slideInUp (y: '100%' → 0)
- Spring transition (stiffness: 300, damping: 30)
- Backdrop fade-in/fade-out

### 7.2 Kelime Seçme Feedback

**Dosya:** `src/app/reader/[bookId]/components/TextViewer.tsx`

- Hover transition-colors
- Active state feedback
- Smooth panel açılışı

### 7.3 Animations.ts Güncelleme

**Dosya:** `src/lib/animations.ts`

- slideInRight ve slideInUp variants ekleme (zaten var, kontrol et)
- Bottom sheet özel transition

## Öncelik Sırası ve Bağımlılıklar

1. **Faz 1** (Kritik): Layout değişikliği - Diğer tüm fazların temelini oluşturur
2. **Faz 2** (Kritik): Metin içi kelime seçme - Ana özellik
3. **Faz 3** (Yüksek): Tipografi - Okunabilirlik için kritik
4. **Faz 4** (Yüksek): Sekmeler - İçerik organizasyonu
5. **Faz 5** (Orta): Spacing/Tasarım - Görsel iyileştirme
6. **Faz 6** (Orta): Erişilebilirlik - WCAG uyumluluk
7. **Faz 7** (Düşük): Animasyonlar - Polish için

## Teknik Detaylar

### Yeni Dosyalar

- `src/app/reader/[bookId]/components/WordDetailPanel.tsx`
- `src/components/ui/Tabs.tsx` (Tabs, TabsList, TabsTrigger, TabsContent)

### Değiştirilecek Dosyalar

- `src/app/reader/[bookId]/components/ReaderClient.tsx`
- `src/app/reader/[bookId]/components/TextViewer.tsx`
- `src/components/word-detail/WordDetailCard.tsx`
- `src/app/globals.css`
- `src/lib/animations.ts` (gerekirse)

### Dikkat Edilmesi Gerekenler

- Mevcut handleWordSearch fonksiyonu korunacak
- Saved words functionality değişmeyecek
- URL state management korunacak
- Dark mode desteği tüm değişikliklerde düşünülecek
- Mobil-first yaklaşım her fazda uygulanacak
- Touch target minimum 44x44px
- Core Web Vitals performansı korunacak

### To-dos

- [ ] WordDetailPanel component oluştur - Desktop overlay drawer, mobil bottom sheet pattern ile responsive breakpoints (lg:1024px, md:768px)
- [ ] ReaderClient.tsx'da WordDetailPanel entegrasyonu - Panel state yönetimi, ana okuyucu layout ayarları
- [ ] TextViewer.tsx'a metin içi kelime seçme özelliği - onClick handlers, hover states, onWordSelect callback
- [ ] ReaderClient.tsx'da TextViewer'dan kelime seçme entegrasyonu - onWordSelect prop, handleWordSearch çağrısı
- [ ] TextViewer tipografi güncellemesi - serif font, line-height 1.75, max-width 65ch, responsive font sizes
- [ ] WordDetailPanel ve WordHeader tipografi ayarları - responsive font sizes, line-heights
- [ ] Tabs UI component oluştur - Tabs, TabsList, TabsTrigger, TabsContent (framer-motion + keyboard nav)
- [ ] WordDetailPanel içine sekmeler ekle - Kitaptan Cümleler ve Örnek Cümleler sekmeleri
- [ ] Spacing, border-radius ve shadows güncellemeleri - tüm bileşenlerde modern spacing scale
- [ ] Erişilebilirlik - Escape tuşu, focus trap, ARIA labels, keyboard navigation
- [ ] ARIA attributes ve screen reader support - role dialog, aria-modal, aria-labels
- [ ] Panel animasyonları - slideInRight (desktop), slideInUp (mobile), backdrop fade
- [ ] Kelime seçme ve etkileşim animasyonları - hover transitions, active states