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
export async function getWordDefinitions(
  word: string,
  sourceLang: string = 'en',
  targetLang: string = 'tr'
): Promise<WordDetails> {
  try {
    let lookupWord = word;
    
    // If source is not English, translate to English first (Pivot strategy)
    if (sourceLang !== 'en') {
       try {
         const pivotTranslation = await translateWithGoogle(word, 'en', sourceLang);
         lookupWord = pivotTranslation.translatedText;
       } catch (e) {
         console.warn('Pivot translation failed, trying original word', e);
       }
    }

    const response = await fetch(`https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(lookupWord)}?translations=true&pretty=true`);
    
    if (!response.ok) {
      if (response.status === 404) {
        // Dictionary'de bulunamadı - sadece çeviri yap
        // Eğer kaynak dil İngilizce değilse, pivot translation zaten yapıldı
        // Bu durumda orijinal kelimeyi hedef dile çevir
        try {
          const simpleTranslation = await translateWithGoogle(word, targetLang, sourceLang);
          // Çeviriyi basit bir tanım olarak göster
          return {
             word: word,
             definitions: [{
               definition: simpleTranslation.translatedText,
               translation: simpleTranslation.translatedText
             }],
             translations: [simpleTranslation.translatedText]
          };
        } catch {
          // Çeviri de başarısız
          return {
             word: word,
             definitions: [],
             translations: []
          };
        }
      }
      throw new Error(`Free Dictionary API hatası: ${response.status}`);
    }
    
    const data = await response.json();
    
    const definitions: WordDefinition[] = [];
    const translations: string[] = [];
    
    // Support for API returning array (common) or object with entries
    const entries = Array.isArray(data) ? data : (data.entries || [data]);

    // Her entry için
    entries.forEach((entry: Record<string, unknown>) => {
      // Support different API structures (meanings vs senses)
      const senses = (entry.senses || entry.meanings || []) as Array<Record<string, unknown>>;
      
      senses.forEach((sense: Record<string, unknown>) => {
        // If structure is meanings -> definitions array
        if (sense.definitions && Array.isArray(sense.definitions)) {
            (sense.definitions as Array<Record<string, unknown>>).forEach((d: Record<string, unknown>) => {
                definitions.push({
                    definition: (d.definition as string) || '',
                    example: (d.example as string) || undefined,
                    partOfSpeech: ((sense.partOfSpeech || entry.partOfSpeech) as string) || undefined,
                    synonyms: (d.synonyms as string[]) || [],
                    antonyms: (d.antonyms as string[]) || []
                });
            });
        }
        // If structure is direct definition (senses)
        else if (sense.definition) {
          definitions.push({
            definition: (sense.definition as string) || '',
            example: ((sense.examples as string[]) || [])[0],
            partOfSpeech: (entry.partOfSpeech as string) || undefined,
            synonyms: (sense.synonyms as string[]) || [],
            antonyms: (sense.antonyms as string[]) || []
          });
        }
        
        // Alt anlamlar (subsenses)
        ((sense.subsenses as Record<string, unknown>[]) || [])?.forEach((subsense: Record<string, unknown>) => {
          if (subsense.definition) {
            definitions.push({
              definition: (subsense.definition as string) || '',
              example: ((subsense.examples as string[]) || [])[0],
              partOfSpeech: (entry.partOfSpeech as string) || undefined,
              synonyms: (subsense.synonyms as string[]) || [],
              antonyms: (subsense.antonyms as string[]) || []
            });
          }
        });
      });
    });
    
    
    // Performans için ilk 5-10 tanımı al (sınırlandır)
    const MAX_DEFINITIONS = 10;
    const limitedDefinitions = definitions.slice(0, MAX_DEFINITIONS);
    
    // Tanımları çevir - Mantık:
    // 1. Eğer kaynak dil İngilizce değilse: EN tanımı -> Kaynak dil -> Hedef dil
    // 2. Eğer kaynak dil İngilizce ise: EN tanımı -> Hedef dil
    for (const def of limitedDefinitions) {
      try {
        let sourceDefinition = def.definition; // İngilizce tanım
        
        // Eğer kaynak dil İngilizce değilse, tanımı önce kaynak dile çevir
        if (sourceLang !== 'en') {
          const sourceTranslation = await translateWithGoogle(def.definition, sourceLang, 'en');
          sourceDefinition = sourceTranslation.translatedText;
          def.definition = sourceDefinition; // Tanımı kaynak dilde göster
        }
        
        // Şimdi hedef dile çevir (kaynak dilden veya İngilizce'den)
        const targetTranslation = await translateWithGoogle(
          sourceDefinition, 
          targetLang, 
          sourceLang !== 'en' ? sourceLang : 'en'
        );
        translations.push(targetTranslation.translatedText);
        def.translation = targetTranslation.translatedText;
        
        // Örnek cümleyi çevir (eğer varsa)
        if (def.example) {
          try {
            if (sourceLang !== 'en') {
              // Önce kaynak dile çevir (İngilizce'den kaynak dile)
              const sourceExampleTranslation = await translateWithGoogle(def.example, sourceLang, 'en');
              def.example = sourceExampleTranslation.translatedText;
            }
            // Not: Örnek cümleleri kaynak dilde gösteriyoruz, hedef dile çevirmiyoruz
            // Çünkü kullanıcı kaynak dilde öğreniyor
          } catch {
            // Çeviri başarısız olursa, İngilizce örneği kullan
          }
        }
        
        // Eş anlamlıları çevir (eğer varsa)
        if (def.synonyms && def.synonyms.length > 0) {
          try {
            if (sourceLang !== 'en') {
              // Her eş anlamlıyı kaynak dile çevir
              const translatedSynonyms = await Promise.all(
                def.synonyms.slice(0, 5).map(async (synonym) => {
                  try {
                    const synonymTranslation = await translateWithGoogle(synonym, sourceLang, 'en');
                    return synonymTranslation.translatedText;
                  } catch {
                    return synonym; // Çeviri başarısız olursa, İngilizce kelimeyi kullan
                  }
                })
              );
              def.synonyms = translatedSynonyms;
            }
            // Not: Eş anlamlıları kaynak dilde gösteriyoruz
          } catch {
            // Çeviri başarısız olursa, İngilizce eş anlamlıları kullan
          }
        }
        
        // Zıt anlamlıları çevir (eğer varsa)
        if (def.antonyms && def.antonyms.length > 0) {
          try {
            if (sourceLang !== 'en') {
              const translatedAntonyms = await Promise.all(
                def.antonyms.slice(0, 3).map(async (antonym) => {
                  try {
                    const antonymTranslation = await translateWithGoogle(antonym, sourceLang, 'en');
                    return antonymTranslation.translatedText;
                  } catch {
                    return antonym;
                  }
                })
              );
              def.antonyms = translatedAntonyms;
            }
          } catch {
            // Çeviri başarısız olursa, İngilizce zıt anlamlıları kullan
          }
        }
      } catch {
        // Çeviri başarısız olursa, orijinal tanımı kullan
        translations.push(def.definition); 
        if (sourceLang !== 'en') {
          // Kaynak dil İngilizce değilse ama çeviri başarısız, İngilizce tanımı göster
          def.definition = def.definition; // Zaten İngilizce
        }
      }
    }
    
    return {
      word: word,
      definitions: limitedDefinitions, 
      translations: translations.slice(0, MAX_DEFINITIONS) 
    };
  } catch {
     // Final fallback - sadece çeviri yap
     try {
        const simpleTranslation = await translateWithGoogle(word, targetLang, sourceLang);
        // Çeviriyi basit bir tanım olarak göster
        return {
          word: word,
          definitions: [{
            definition: simpleTranslation.translatedText,
            translation: simpleTranslation.translatedText
          }],
          translations: [simpleTranslation.translatedText]
        };
     } catch {
        // Her şey başarısız - boş sonuç döndür
        return {
          word: word,
          definitions: [],
          translations: []
        };
     }
  }
}
