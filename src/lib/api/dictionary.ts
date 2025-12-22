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

// Lexicala API - Multilingual dictionary support
// Uses /search endpoint which supports more languages than /search-definitions
async function fetchFromLexicala(
  word: string,
  languageCode: string
): Promise<WordDetails | null> {
  const apiKey = process.env.NEXT_PUBLIC_LEXICALA_API_KEY;

  if (!apiKey || apiKey === 'your_rapidapi_key_here') {
    console.warn('[Dictionary] Lexicala API key not configured, skipping Lexicala');
    return null;
  }

  try {
    // Use language code directly (e.g., "de", "fr", "es") instead of language name
    // The /search endpoint supports language codes and more languages
    const url = `https://lexicala1.p.rapidapi.com/search?text=${encodeURIComponent(word)}&language=${encodeURIComponent(languageCode)}`;

    console.log(`[Dictionary] 🔍 Trying Lexicala API for word: "${word}" (language: ${languageCode})`);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'lexicala1.p.rapidapi.com',
        'x-rapidapi-key': apiKey,
      },
    });

    if (!response.ok) {
      console.warn(`[Dictionary] ⚠️ Lexicala API returned ${response.status} for word: "${word}", falling back to Free Dictionary`);
      return null;
    }

    const data = await response.json();

    // Parse Lexicala /search endpoint response
    const definitions: WordDefinition[] = [];
    const results = data.results || [];

    results.forEach((result: Record<string, unknown>) => {
      // Get part of speech from headword
      const headword = result.headword as Record<string, unknown> | undefined;
      const partOfSpeech = headword?.pos as string | undefined;
      
      const senses = (result.senses || []) as Array<Record<string, unknown>>;

      senses.forEach((sense: Record<string, unknown>) => {
        if (sense.definition) {
          definitions.push({
            definition: (sense.definition as string) || '',
            example: ((sense.examples as string[]) || [])?.[0],
            partOfSpeech: partOfSpeech || (sense.partOfSpeech as string) || undefined,
            synonyms: (sense.synonyms as string[]) || [],
            antonyms: (sense.antonyms as string[]) || [],
          });
        }
      });
    });

    if (definitions.length === 0) {
      console.warn(`[Dictionary] ⚠️ Lexicala API returned no definitions for word: "${word}", falling back to Free Dictionary`);
      return null;
    }

    console.log(`[Dictionary] ✅ Lexicala API success! Found ${definitions.length} definition(s) for "${word}"`);
    return {
      word: word,
      definitions: definitions,
      translations: [],
    };
  } catch (error) {
    console.error(`[Dictionary] ❌ Lexicala API error for word "${word}":`, error);
    return null;
  }
}

// Free Dictionary API - Detaylı kelime bilgileri
export async function getWordDefinitions(
  word: string,
  sourceLang: string = 'en',
  targetLang: string = 'tr'
): Promise<WordDetails> {
  try {
    // Step 1: Try Lexicala API for non-English languages
    if (sourceLang !== 'en') {
      const lexicalaResult = await fetchFromLexicala(word, sourceLang);
      if (lexicalaResult && lexicalaResult.definitions.length > 0) {
        console.log(`[Dictionary] 📚 Using LEXICALA API definitions for "${word}" (${sourceLang} → ${targetLang})`);
        // Lexicala'dan tanımlar geldi, şimdi bunları işleyelim
        const MAX_DEFINITIONS = 10;
        const limitedDefinitions = lexicalaResult.definitions.slice(0, MAX_DEFINITIONS);
        const translations: string[] = [];

        // Tanımları hedef dile çevir
        for (const def of limitedDefinitions) {
          try {
            // Tanım kaynak dilde, hedef dile çevir
            const targetTranslation = await translateWithGoogle(
              def.definition,
              targetLang,
              sourceLang
            );
            translations.push(targetTranslation.translatedText);
            def.translation = targetTranslation.translatedText;

            // Örnek cümleyi işle (eğer varsa)
            if (def.example) {
              try {
                // Örneği kaynak dilde bırak (kullanıcı kaynak dilde öğreniyor)
                // Gerekirse hedef dile çevrilebilir ama şimdilik kaynak dilde bırakıyoruz
              } catch {
                // Örnek çevirisi başarısız olursa, orijinal örneği kullan
              }
            }
          } catch {
            // Çeviri başarısız olursa, orijinal tanımı kullan
            translations.push(def.definition);
          }
        }

        console.log(`[Dictionary] ✅ Returning ${limitedDefinitions.length} definition(s) from LEXICALA`);
        return {
          word: word,
          definitions: limitedDefinitions,
          translations: translations.slice(0, MAX_DEFINITIONS),
        };
      } else {
        console.log(`[Dictionary] ⚠️ Lexicala failed or returned no results for "${word}", falling back to Free Dictionary API`);
      }
    }

    // Step 2: Fallback to Free Dictionary API (English or if Lexicala failed)
    console.log(`[Dictionary] 📚 Using FREE DICTIONARY API for "${word}" (${sourceLang} → ${targetLang})`);
    let lookupWord = word;

    // If source is not English, translate to English first (Pivot strategy)
    if (sourceLang !== 'en') {
       try {
         const pivotTranslation = await translateWithGoogle(word, 'en', sourceLang);
         lookupWord = pivotTranslation.translatedText;
         console.log(`[Dictionary] 🔄 Pivot translation: "${word}" (${sourceLang}) → "${lookupWord}" (en) for Free Dictionary lookup`);
       } catch (e) {
         console.warn(`[Dictionary] ⚠️ Pivot translation failed for "${word}", trying original word`, e);
       }
    }

    const response = await fetch(`https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(lookupWord)}?translations=true&pretty=true`);
    
    if (!response.ok) {
      if (response.status === 404) {
        console.log(`[Dictionary] ⚠️ Free Dictionary API returned 404 for "${lookupWord}", using simple translation fallback`);
        // Dictionary'de bulunamadı - sadece çeviri yap
        // Eğer kaynak dil İngilizce değilse, pivot translation zaten yapıldı
        // Bu durumda orijinal kelimeyi hedef dile çevir
        try {
          const simpleTranslation = await translateWithGoogle(word, targetLang, sourceLang);
          console.log(`[Dictionary] 📝 Using SIMPLE TRANSLATION fallback for "${word}"`);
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
          console.error(`[Dictionary] ❌ All methods failed for "${word}"`);
          return {
             word: word,
             definitions: [],
             translations: []
          };
        }
      }
      throw new Error(`Free Dictionary API hatası: ${response.status}`);
    }
    
    console.log(`[Dictionary] ✅ Free Dictionary API success! Parsing definitions for "${lookupWord}"`);
    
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
    
    console.log(`[Dictionary] ✅ Returning ${limitedDefinitions.length} definition(s) from FREE DICTIONARY`);
    return {
      word: word,
      definitions: limitedDefinitions, 
      translations: translations.slice(0, MAX_DEFINITIONS) 
    };
  } catch (error) {
     console.error(`[Dictionary] ❌ Error in getWordDefinitions for "${word}":`, error);
     // Final fallback - sadece çeviri yap
     try {
        console.log(`[Dictionary] 📝 Using FINAL FALLBACK (simple translation) for "${word}"`);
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
        console.error(`[Dictionary] ❌ All fallback methods failed for "${word}"`);
        return {
          word: word,
          definitions: [],
          translations: []
        };
     }
  }
}
