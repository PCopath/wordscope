# 📘 WordScope

İngilizce kitaplarınız için akıllı okuma yardımcısı. PDF formatındaki İngilizce kitapları yükleyin, kelime arayın ve Türkçe çevirilerini görün.

## ✨ Özellikler

- **PDF Yükleme**: İngilizce kitapları PDF formatında yükleyin
- **Kelime Arama**: Kitapta geçen kelimeleri arayın
- **Cümle Bulma**: Kelimenin geçtiği tüm cümleleri görün
- **Türkçe Çeviri**: Kelimelerin Türkçe anlamlarını öğrenin
- **Örnek Cümleler**: Ek örnek cümleler ile kelimeyi pekiştirin
- **Yerel Depolama**: Yüklenen kitaplar ve arama sonuçları tarayıcıda saklanır

## 🚀 Kurulum

1. Projeyi klonlayın:
```bash
git clone <repository-url>
cd wordscope
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

4. Tarayıcınızda `http://localhost:3000` adresini açın.

## 🛠️ Teknolojiler

- **Next.js 14** - React framework
- **TypeScript** - Tip güvenliği
- **TailwindCSS** - Styling
- **pdfjs-dist** - PDF metin çıkarma
- **localStorage** - Yerel veri depolama

## 📁 Proje Yapısı

```
src/
├── app/                 # Next.js App Router
│   ├── layout.tsx      # Ana layout
│   └── page.tsx        # Ana sayfa
├── components/         # React bileşenleri
│   ├── UploadBook.tsx  # PDF yükleme bileşeni
│   ├── WordSearch.tsx  # Kelime arama bileşeni
│   └── WordResults.tsx # Sonuç gösterme bileşeni
├── lib/               # Yardımcı fonksiyonlar
│   ├── db.ts          # Veritabanı işlemleri
│   └── pdf.ts         # PDF işleme
├── types/             # TypeScript tip tanımları
│   └── index.ts       # Ana tip tanımları
└── data/              # Veri dosyaları
    ├── words.json     # Kelime veritabanı
    └── examples.json  # Örnek cümleler
```

## 🎯 Kullanım

1. **Kitap Yükleme**: Ana sayfada PDF dosyanızı seçin ve yükleyin
2. **Kelime Arama**: Yüklenen kitapta aramak istediğiniz kelimeyi yazın
3. **Sonuçları İnceleme**: 
   - Kelimenin Türkçe çevirisini görün
   - Kitapta geçen cümleleri inceleyin
   - Ek örnek cümlelerle kelimeyi pekiştirin

## 🔧 Geliştirme

### Yeni Özellik Ekleme

1. Gerekli tipleri `src/types/index.ts` dosyasına ekleyin
2. Bileşenleri `src/components/` klasörüne ekleyin
3. Yardımcı fonksiyonları `src/lib/` klasörüne ekleyin

### Çeviri API'si Entegrasyonu

Şu anda çeviriler için dummy fonksiyon kullanılıyor. Gerçek bir çeviri API'si entegre etmek için:

1. `src/lib/pdf.ts` dosyasındaki `translateToTurkish` fonksiyonunu güncelleyin
2. API anahtarınızı environment variable olarak ekleyin
3. Hata yönetimi ekleyin

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📞 İletişim

Sorularınız için issue açabilir veya iletişime geçebilirsiniz.# Vercel deployment fix
