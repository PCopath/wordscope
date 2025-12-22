# Sözlük API Çok Dilli Destek Sorunu - Çözüm Prompt'u

## Sorun Özeti

WordScope projesinde kelime arama işlevi, İngilizce olmayan dillerden (Almanca, Fransızca, İspanyolca vb.) kelime aratıldığında yanlış sonuçlar döndürüyor. 

**Mevcut Durum:**
- `src/lib/api/dictionary.ts` dosyasındaki `getWordDefinitions` fonksiyonu, kaynak dil İngilizce değilse kelimeyi önce İngilizce'ye çeviriyor (pivot strategy)
- Sonra Free Dictionary API'ye sadece İngilizce kelime gönderiliyor: `https://freedictionaryapi.com/api/v1/entries/en/${lookupWord}`
- Bu API sadece İngilizce kelimeler için çalışıyor
- Sonuç: Almanca "Haus" kelimesi aratıldığında → "house" çevriliyor → "house" kelimesinin tanımı geliyor, "Haus" kelimesinin değil

**Beklenen Davranış:**
- Kullanıcı hangi dilden kelime aratırsa aratsın, o kelimenin o dildeki tanımını görmeli
- Örnek: Almanca "Haus" aratıldığında → Almanca sözlükteki "Haus" kelimesinin tanımı gelmeli

## Görev

`src/lib/api/dictionary.ts` dosyasındaki `getWordDefinitions` fonksiyonunu düzelt veya alternatif bir çözüm uygula. Aşağıdaki gereksinimleri karşıla:

### Gereksinimler

1. **Çok Dilli Sözlük Desteği:**
   - Kaynak dil İngilizce ise: Mevcut Free Dictionary API kullanılmaya devam edilebilir
   - Kaynak dil İngilizce değilse: O dildeki sözlük API'si kullanılmalı veya alternatif bir çözüm uygulanmalı

2. **Desteklenen Diller:**
   - İngilizce (en) - Mevcut API çalışıyor
   - Almanca (de) - Sorunlu
   - Fransızca (fr) - Sorunlu
   - İspanyolca (es) - Sorunlu
   - İtalyanca (it) - Sorunlu
   - Portekizce (pt) - Sorunlu
   - Rusça (ru) - Sorunlu

3. **Çözüm Yaklaşımları (Öneriler):**

   **Seçenek 1: Çok Dilli Sözlük API Kullanımı**
   - WordsAPI (RapidAPI) - Çok dilli destek var
   - DictionaryAPI.dev - Ücretsiz, çok dilli
   - LibreTranslate + sözlük kombinasyonu
   - Google Translate API + sözlük kombinasyonu

   **Seçenek 2: Hybrid Yaklaşım**
   - İngilizce için: Free Dictionary API (mevcut)
   - Diğer diller için: Alternatif API veya çeviri tabanlı tanım üretimi
   - Fallback: Google Translate ile basit çeviri

   **Seçenek 3: Pivot Strategy İyileştirmesi**
   - İngilizce'ye çevirilen kelime yerine, orijinal kelimeyi kaynak dilde aramayı dene
   - Başarısız olursa pivot strategy'ye geri dön

4. **Kod Standartları:**
   - Mevcut kod yapısını ve tip tanımlarını koru
   - `WordDefinition` ve `WordDetails` interface'lerini değiştirme
   - Hata yönetimini koru (try-catch blokları)
   - Performans optimizasyonlarını koru (MAX_DEFINITIONS limiti)
   - Mevcut çeviri mantığını koru (tanımları hedef dile çevirme)

5. **Önemli Notlar:**
   - `src/lib/api/dictionary.ts` dosyasındaki mevcut çeviri mantığı (satır 124-213) korunmalı
   - Tanımlar kaynak dilde gösterilmeli, hedef dile çevrilmeli (mevcut mantık)
   - API key gerektiren servisler için environment variable kullan
   - Ücretsiz alternatifler tercih edilmeli, ancak kaliteli sonuçlar öncelikli

## Beklenen Sonuç

1. Almanca "Haus" kelimesi aratıldığında → Almanca sözlükteki "Haus" tanımı gelmeli
2. Fransızca "maison" kelimesi aratıldığında → Fransızca sözlükteki "maison" tanımı gelmeli
3. İngilizce kelimeler için mevcut işlevsellik korunmalı
4. Tüm desteklenen diller için doğru tanımlar dönmeli

## Test Senaryoları

1. **Almanca Test:**
   - Kelime: "Haus"
   - Kaynak dil: "de"
   - Hedef dil: "tr"
   - Beklenen: Almanca "Haus" kelimesinin tanımı (İngilizce "house" değil)

2. **Fransızca Test:**
   - Kelime: "maison"
   - Kaynak dil: "fr"
   - Hedef dil: "tr"
   - Beklenen: Fransızca "maison" kelimesinin tanımı

3. **İngilizce Test (Mevcut İşlevsellik):**
   - Kelime: "house"
   - Kaynak dil: "en"
   - Hedef dil: "tr"
   - Beklenen: İngilizce "house" kelimesinin tanımı (mevcut gibi çalışmalı)

## Dosya Konumu

- **Düzenlenecek Dosya:** `src/lib/api/dictionary.ts`
- **Fonksiyon:** `getWordDefinitions(word: string, sourceLang: string, targetLang: string)`

## Ek Bilgiler

- Mevcut API: Free Dictionary API (sadece İngilizce)
- Çeviri API: Google Translate API (mevcut, çalışıyor)
- Dil kodları: `src/lib/constants/languages.ts` dosyasında tanımlı
- Kullanım yerleri: `src/app/app/page.tsx` ve `src/app/reader/[bookId]/components/ReaderClient.tsx`

## Önerilen Araştırma

1. DictionaryAPI.dev - Ücretsiz, çok dilli destek var mı kontrol et
2. WordsAPI (RapidAPI) - Ücretli ama kapsamlı
3. LibreTranslate - Açık kaynak çeviri + sözlük kombinasyonu
4. Wiktionnaire API - Wikipedia'nın sözlük versiyonu, çok dilli

---

**Not:** Bu prompt, sorunu çözmek için gerekli tüm bilgileri içerir. Çözümü uygularken mevcut kod yapısını ve kullanıcı deneyimini bozmamaya dikkat edin.

