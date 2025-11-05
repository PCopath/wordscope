import { translateWithGoogle } from './translation';

export interface WordDefinition {
  definition: string;
  example?: string;
  partOfSpeech?: string;
  translation?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface WordDetails {
  word: string;
  definitions: WordDefinition[];
  translations: string[];
}

// Free Dictionary API - Detaylı kelime bilgileri
export async function getWordDefinitions(word: string): Promise<WordDetails> {
  try {
    console.log(`🔍 Free Dictionary API'den "${word}" kelimesi için detaylı bilgi alınıyor...`);
    
    const response = await fetch(`https://freedictionaryapi.com/api/v1/entries/en/${word}?translations=true&pretty=true`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Kelime bulunamadı');
      }
      throw new Error(`Free Dictionary API hatası: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('📥 Free Dictionary API yanıtı:', data);
    
    const definitions: WordDefinition[] = [];
    const translations: string[] = [];
    
    // Her entry için (farklı dil varyantları olabilir)
    data.entries?.forEach((entry: Record<string, unknown>) => {
      // Her anlam türü için (noun, verb, adjective, etc.)
      (entry.senses as Record<string, unknown>[])?.forEach((sense: Record<string, unknown>) => {
        if (sense.definition) {
          definitions.push({
            definition: sense.definition as string,
            example: (sense.examples as string[])?.[0], // İlk örneği al
            partOfSpeech: entry.partOfSpeech as string,
            synonyms: sense.synonyms as string[],
            antonyms: sense.antonyms as string[]
          });
        }
        
        // Alt anlamlar varsa onları da ekle
        (sense.subsenses as Record<string, unknown>[])?.forEach((subsense: Record<string, unknown>) => {
          if (subsense.definition) {
            definitions.push({
              definition: subsense.definition as string,
              example: (subsense.examples as string[])?.[0],
              partOfSpeech: entry.partOfSpeech as string,
              synonyms: subsense.synonyms as string[],
              antonyms: subsense.antonyms as string[]
            });
          }
        });
      });
    });
    
    console.log(`📊 ${definitions.length} adet tanım bulundu`);
    
    // Performans için ilk 5-10 tanımı al (sınırlandır)
    const MAX_DEFINITIONS = 10;
    const limitedDefinitions = definitions.slice(0, MAX_DEFINITIONS);
    console.log(`📊 Performans için ${limitedDefinitions.length} tanım kullanılacak (ilk ${MAX_DEFINITIONS})`);
    
    // Her tanımı Türkçe'ye çevir
    for (const def of limitedDefinitions) {
      try {
        console.log(`🔄 Çeviriliyor: ${def.definition}`);
        const translation = await translateWithGoogle(def.definition, 'tr', 'en');
        translations.push(translation.translatedText);
        console.log(`✅ Çeviri tamamlandı: ${translation.translatedText}`);
      } catch (error) {
        console.error(`❌ Çeviri hatası:`, error);
        translations.push(def.definition); // Çeviri başarısız olursa orijinal metni kullan
      }
    }
    
    return {
      word: data.word || word,
      definitions: limitedDefinitions, // Sınırlandırılmış tanımlar
      translations: translations.slice(0, MAX_DEFINITIONS) // Sınırlandırılmış çeviriler
    };
  } catch (error) {
    console.error('❌ Free Dictionary API hatası:', error);
    throw error;
  }
}
