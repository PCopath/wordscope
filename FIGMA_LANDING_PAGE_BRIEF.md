# 🎨 WordScopeAI Landing Page - Figma Tasarım Brief'i

## 📋 Proje Özeti

**Ürün:** WordScopeAI - Akıllı Kitap Okuma ve Kelime Öğrenme Platformu  
**Hedef:** Giriş yapmadan önce görünen ana sayfa (landing page) yeniden tasarımı  
**Tasarım Aracı:** Figma  
**Tasarım Dili:** Mevcut How it Works ve FAQ sayfalarındaki modern, minimal, eğitim odaklı tasarım dilini koruyarak

---

## 🎯 Proje Amacı ve Hedefler

### Ana Amaç
Kullanıcıları platformun değer önerisini hızlıca anlamaya ve hemen denemeye teşvik eden, modern ve etkileyici bir landing page tasarımı.

### Kullanıcı Hedefleri
1. **İlk Ziyaretçiler:** Ürünün ne olduğunu 5 saniyede anlamalı
2. **Potansiyel Kullanıcılar:** Nasıl çalıştığını görsel olarak görmeli
3. **Kararsız Kullanıcılar:** Hemen denemeye teşvik edilmeli
4. **Kayıt Olmayan Kullanıcılar:** Ücretsiz başlayabileceklerini bilmeli

### İş Hedefleri
- **Dönüşüm:** "Get Started" / "Sign In" butonlarına tıklama oranını artırmak
- **Etkileşim:** "How it Works" ve "FAQ" sayfalarına yönlendirme
- **Güven:** Ürünün profesyonel ve güvenilir olduğunu hissettirmek
- **Açıklık:** Platformun özelliklerini net bir şekilde sunmak

---

## 🎨 Mevcut Tasarım Dili Analizi

### Renk Paleti
- **Primary:** `#4169E1` (Royal Blue)
- **Background (Light):** `#f5f7fa`
- **Background (Dark):** `#0f1117`
- **Card (Light):** `#ffffff`
- **Card (Dark):** `#1a1d26`
- **Muted Foreground:** `#64748b` (Light) / `#a3a3a3` (Dark)
- **Border:** `#d1d9e6` (Light) / `#2d3441` (Dark)

### Tipografi
- **Başlıklar:** Poppins (font-weight: 600)
- **Body:** Inter (font-weight: 400)
- **Boyutlar:** 
  - H1: `text-3xl md:text-4xl lg:text-5xl`
  - H2: `text-2xl md:text-3xl`
  - Body: `text-base md:text-lg`

### Tasarım Öğeleri
- **Border Radius:** `0.5rem` (8px) - `rounded-xl`, `rounded-2xl`
- **Spacing:** Tailwind spacing scale (4px base)
- **Shadows:** Subtle, soft shadows
- **Gradients:** Primary color ile soft gradient arka planlar
- **Icons:** Lucide React icons (minimal, line style)

### Animasyonlar
- Framer Motion kullanılıyor
- Fade in, slide up, scale animasyonları
- Smooth transitions (0.3s ease)

---

## 📐 Sayfa Yapısı ve Bölümler

### 1. Hero Section (Above the Fold)
**Amaç:** İlk 3 saniyede dikkat çekmek ve değer önerisini sunmak

**İçerik:**
- **Ana Başlık (H1):** 
  - "Master New Languages Through Reading"
  - veya "Read, Learn, Remember - All in One Place"
  - Max 60 karakter, güçlü ve net
- **Alt Başlık:**
  - "Upload your books, click on words, get instant definitions and translations. Build your vocabulary naturally."
  - Max 120 karakter
- **Primary CTA:** 
  - "Get Started Free" butonu (büyük, prominent)
  - "Sign In" butonu (secondary, küçük)
- **Hero Görsel/Mockup:**
  - Platformun ekran görüntüsü veya interaktif mockup
  - PDF viewer + word detail card gösterimi
  - Veya animasyonlu illustration

**Tasarım Notları:**
- Full-width section
- Gradient arka plan (primary color ile soft gradient)
- Centered content (max-width: 6xl)
- Mobile'da tek sütun, desktop'ta iki sütun (text + görsel)
- CTA butonları minimum 44x44px touch target

---

### 2. Value Proposition Section
**Amaç:** Ana özellikleri 3-4 kart ile özetlemek

**İçerik (4 Kart):**
1. **📚 Upload & Read**
   - "Upload PDF or text files"
   - "Read in our intuitive interface"
   - Icon: FileText

2. **🔍 Instant Lookup**
   - "Click any word for instant definitions"
   - "See translations and context"
   - Icon: Search

3. **📖 Save & Learn**
   - "Build your personal vocabulary notebook"
   - "Organize words by book"
   - Icon: BookMarked

4. **🎯 Practice with Quizzes**
   - "AI-generated quizzes from your saved words"
   - "Master your vocabulary"
   - Icon: Target

**Tasarım Notları:**
- Grid layout: 1 sütun (mobile) → 2 sütun (tablet) → 4 sütun (desktop)
- Card design: `bg-card`, `border border-border`, `rounded-xl`
- Hover effects: subtle scale veya border color change
- Icon + Title + Description yapısı
- Icon container: `bg-primary/10`, `rounded-xl`

---

### 3. How It Works Preview
**Amaç:** Kullanıcıyı "How it Works" sayfasına yönlendirmek

**İçerik:**
- **Başlık:** "How WordScopeAI Works"
- **Kısa Açıklama:** "Transform your reading into a learning journey"
- **3-5 Adım Özeti:**
  1. Upload Your Book
  2. Read and Search Words
  3. Get Definitions & Translations
  4. Save to Notebook
  5. Practice with Quizzes
- **CTA:** "Learn More" → `/how-it-works`

**Tasarım Notları:**
- Horizontal scroll veya grid layout
- Step numbers veya icons
- Arrow connectors (desktop)
- Gradient background section

---

### 4. Key Features Section
**Amaç:** Platformun güçlü yönlerini vurgulamak

**İçerik (4 Feature):**
1. **⚡ Lightning Fast**
   - "Instant word lookups powered by AI"
   - Icon: Zap

2. **🌍 Multi-Language Support**
   - "Learn words in multiple language pairs"
   - Icon: Globe

3. **📚 Context-Aware Learning**
   - "See how words are used in your actual reading"
   - Icon: BookOpen

4. **🎯 Personalized Learning**
   - "Build vocabulary based on what you read"
   - Icon: Target

**Tasarım Notları:**
- Similar to Value Proposition cards
- Alternating layout (left-right) desktop'ta
- Icon + Title + Description

---

### 5. Social Proof / Use Cases
**Amaç:** Farklı kullanıcı tiplerine hitap etmek

**İçerik:**
- **Başlık:** "Perfect For"
- **3 Kullanıcı Tipi:**
  1. **Language Learners**
     - "Improve vocabulary while reading authentic content"
     - Icon: BookOpen
   
  2. **Students**
     - "Study academic texts more effectively"
     - Icon: Target
   
  3. **Professionals**
     - "Read technical documents with confidence"
     - Icon: Globe

**Tasarım Notları:**
- 3-column grid (mobile: stacked)
- Centered cards
- Icon + Title + Description
- Gradient background section

---

### 6. FAQ Preview
**Amaç:** Yaygın soruları özetlemek ve FAQ sayfasına yönlendirmek

**İçerik:**
- **Başlık:** "Frequently Asked Questions"
- **3-4 Önemli Soru:**
  1. "Do I need an account?" → "No, start free without signing up"
  2. "What file formats are supported?" → "PDF and text files"
  3. "Is it free?" → "Yes, with optional premium features"
  4. "How accurate are translations?" → "Powered by advanced AI"
- **CTA:** "View All FAQs" → `/faq`

**Tasarım Notları:**
- Accordion-style veya simple cards
- Expandable (optional)
- Clean, minimal design

---

### 7. Final CTA Section
**Amaç:** Son bir kez dönüşüm sağlamak

**İçerik:**
- **Başlık:** "Ready to Start Learning?"
- **Alt Başlık:** "Join thousands of learners improving their vocabulary"
- **Primary CTA:** "Get Started Free"
- **Secondary CTA:** "Sign In" (eğer zaten hesabı varsa)

**Tasarım Notları:**
- Full-width gradient section
- Centered content
- Large, prominent buttons
- Strong contrast

---

## 🎨 Tasarım Gereksinimleri

### Layout & Spacing
- **Container Max Width:** `max-w-6xl` (1152px)
- **Section Padding:** 
  - Mobile: `px-4 py-8`
  - Desktop: `px-6 py-12` veya `py-16`
- **Section Spacing:** `mb-12 md:mb-16` veya `mb-16 md:mb-24`
- **Card Padding:** `p-6 md:p-8`
- **Grid Gap:** `gap-6 md:gap-8`

### Typography Hierarchy
- **Hero H1:** 
  - Mobile: `text-3xl` (30px)
  - Desktop: `text-5xl` (48px)
  - Font-weight: 700 (bold)
  - Line-height: 1.2
- **Section H2:**
  - Mobile: `text-2xl` (24px)
  - Desktop: `text-3xl` (30px)
  - Font-weight: 600 (semibold)
- **Body Text:**
  - Mobile: `text-base` (16px)
  - Desktop: `text-lg` (18px)
  - Line-height: 1.6-1.8 (relaxed)

### Color Usage
- **Primary CTA:** `bg-primary` (`#4169E1`), `text-primary-foreground` (white)
- **Secondary CTA:** `bg-muted` veya outline button
- **Cards:** `bg-card`, `border border-border`
- **Gradient Backgrounds:** `from-primary/10 to-primary/5` (light mode)
- **Text Colors:** 
  - Headings: `text-foreground`
  - Body: `text-muted-foreground`

### Interactive Elements
- **Buttons:**
  - Primary: `px-6 py-3`, `rounded-lg`, hover: `scale(1.05)`
  - Minimum touch target: 44x44px
  - Smooth transitions
- **Cards:**
  - Hover: subtle scale (1.02) veya border color change
  - Cursor: pointer
- **Links:**
  - Underline on hover (optional)
  - Color change to primary

### Icons
- **Size:** 20-24px (w-5 veya w-6)
- **Style:** Lucide React icons (minimal, line)
- **Container:** `bg-primary/10`, `rounded-xl`, padding
- **Color:** `text-primary`

---

## 📱 Responsive Tasarım Gereksinimleri

### Breakpoints
- **Mobile:** 360-640px (default, mobile-first)
- **Tablet:** 768px (md:)
- **Desktop:** 1024px (lg:)
- **Large Desktop:** 1280px (xl:)

### Mobile-First Yaklaşım
1. **Tek Sütun Layout:** Mobile'da tüm içerik stacked
2. **Grid Layouts:** 
   - Mobile: 1 column
   - Tablet: 2 columns
   - Desktop: 3-4 columns
3. **Typography:** Mobile'da daha küçük, desktop'ta büyük
4. **Spacing:** Mobile'da compact, desktop'ta spacious
5. **Images:** Mobile'da full-width, desktop'ta constrained

### Touch Targets
- Minimum 44x44px tüm interactive elementler için
- Button padding: minimum `py-3 px-6`
- Adequate spacing between buttons (8-12px)

---

## 🎬 Animasyon ve Etkileşimler

### Scroll Animations
- **Fade In Up:** Her section scroll'da fade in + slide up
- **Stagger:** Grid items sırayla animate olmalı
- **Viewport Trigger:** Section viewport'a girdiğinde animate

### Hover Effects
- **Buttons:** Scale (1.05) + shadow increase
- **Cards:** Scale (1.02) + border color change
- **Icons:** Slight rotation veya scale

### Loading States
- **Skeleton Loaders:** Content yüklenirken
- **Smooth Transitions:** 0.2-0.3s ease

---

## 🖼️ Görsel Gereksinimleri

### Hero Section
- **Option 1:** Platform screenshot/mockup
  - PDF viewer + word detail card
  - Clean, modern interface gösterimi
- **Option 2:** Illustration
  - Abstract, modern illustration
  - Reading/learning temalı
- **Option 3:** Video/GIF
  - Platform demo (optional)

### Diğer Görseller
- **Icons:** Lucide React icon set (SVG)
- **Placeholder Images:** Gradient veya abstract shapes
- **Screenshots:** Feature sections için platform screenshots

---

## ✅ Checklist

### Tasarım
- [ ] Hero section - güçlü başlık ve CTA
- [ ] Value proposition cards (4 adet)
- [ ] How it Works preview section
- [ ] Key features section (4 adet)
- [ ] Social proof / use cases (3 adet)
- [ ] FAQ preview section
- [ ] Final CTA section
- [ ] Header ve Footer (mevcut tasarımla uyumlu)

### Responsive
- [ ] Mobile layout (360px)
- [ ] Tablet layout (768px)
- [ ] Desktop layout (1024px+)
- [ ] Touch targets (44x44px minimum)

### Dark Mode
- [ ] Light mode tasarım
- [ ] Dark mode tasarım
- [ ] Color contrast (WCAG AA)

### Interaktif
- [ ] Hover states
- [ ] Button states (default, hover, active)
- [ ] Animation specs (Framer Motion için)

### Assets
- [ ] Icon set (Lucide React)
- [ ] Logo (Cat_logo.png)
- [ ] Color palette
- [ ] Typography scale

---

## 📝 Figma'da Oluşturulacak Frame'ler

1. **Desktop - Light Mode** (1440x9000px - scrollable)
2. **Desktop - Dark Mode** (1440x9000px - scrollable)
3. **Tablet - Light Mode** (768x9000px)
4. **Tablet - Dark Mode** (768x9000px)
5. **Mobile - Light Mode** (375x9000px)
6. **Mobile - Dark Mode** (375x9000px)

### Component Library
- Button (Primary, Secondary, Outline)
- Card (Default, Hover)
- Icon Container
- Section Container
- Typography Styles (H1, H2, Body, etc.)

---

## 🎯 Başarı Kriterleri

Tasarım tamamlandığında şunları sağlamalı:
1. ✅ Mevcut How it Works ve FAQ sayfalarıyla görsel tutarlılık
2. ✅ Mobile-first, responsive tasarım
3. ✅ Clear value proposition (5 saniyede anlaşılabilir)
4. ✅ Strong CTAs (dönüşüm odaklı)
5. ✅ Modern, professional görünüm
6. ✅ Dark mode desteği
7. ✅ Accessibility (WCAG AA)
8. ✅ Smooth animations ve interactions

---

## 📚 Referanslar

- **Mevcut Sayfalar:**
  - `/how-it-works` - Step-by-step layout, card design
  - `/faq` - Accordion design, category structure
  - Header ve Footer component'leri

- **Tasarım Sistemi:**
  - Primary Color: `#4169E1`
  - Typography: Poppins (headings), Inter (body)
  - Spacing: Tailwind scale
  - Border Radius: 8px (xl), 16px (2xl)

---

## 💡 Ek Notlar

- Tasarım, mevcut kod yapısıyla uyumlu olmalı (Next.js, Tailwind CSS)
- Framer Motion animasyonları için hazır olmalı
- Component-based yaklaşım (Header, Footer, Section components)
- SEO-friendly structure (semantic HTML)
- Performance-conscious (optimize images, lazy loading)

---

**Son Güncelleme:** 2024  
**Versiyon:** 1.0  
**Hazırlayan:** UI/UX Design Brief


