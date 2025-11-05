import { SavedWord, QuizQuestion, QuizSettings } from '@/types';

export function generateQuiz(words: SavedWord[], settings: QuizSettings): QuizQuestion[] {
  console.log('🔍 QuizGenerator: generateQuiz called with:', { 
    wordsCount: words.length, 
    settings,
    words: words.map(w => ({ 
      word: w.word?.word || w.wordString || 'unknown', 
      book: w.bookTitle 
    }))
  });
  
  if (words.length < 4) {
    console.error('❌ QuizGenerator: Not enough words:', words.length);
    throw new Error('Quiz oluşturmak için en az 4 kelime gerekli. Şu anda ' + words.length + ' kelime var.');
  }

  const questions: QuizQuestion[] = [];
  const availableWords = [...words];
  
  // Filter words by selected books if specified
  let filteredWords = availableWords;
  if (settings.selectedBooks.length > 0 && !settings.selectedBooks.includes('all')) {
    console.log('🔍 QuizGenerator: Filtering words by books:', settings.selectedBooks);
    filteredWords = availableWords.filter(word => 
      settings.selectedBooks.includes(word.bookTitle)
    );
    console.log('🔍 QuizGenerator: Filtered words count:', filteredWords.length);
  }

  if (filteredWords.length < 4) {
    console.log('🔍 QuizGenerator: Not enough filtered words, using all words');
    filteredWords = availableWords; // Fallback to all words
  }

  // Shuffle words for randomness
  const shuffledWords = [...filteredWords].sort(() => Math.random() - 0.5);
  console.log('🔍 QuizGenerator: Shuffled words:', shuffledWords.length);

  // Ağırlıklı soru tipi seçimi: Çeviri sorularını azalt, tanım ve kullanım sorularını artır
  const getWeightedQuestionType = (): 'translation' | 'definition' | 'usage' => {
    const availableTypes = settings.questionTypes;
    if (availableTypes.length === 0) return 'translation';
    
    // Eğer sadece bir tip seçiliyse, onu döndür
    if (availableTypes.length === 1) return availableTypes[0];
    
    // Ağırlıklar: translation daha az, definition ve usage daha fazla
    const weights = {
      translation: 0.25,  // %25 - azaltıldı
      definition: 0.375,  // %37.5
      usage: 0.375        // %37.5
    };
    
    // Sadece seçili tipleri kontrol et ve ağırlıkları topla
    const availableWeights: { [key: string]: number } = {};
    let totalWeight = 0;
    
    availableTypes.forEach(type => {
      if (weights[type as keyof typeof weights]) {
        const weight = weights[type as keyof typeof weights];
        availableWeights[type] = weight;
        totalWeight += weight;
      }
    });
    
    // Normalize weights (toplam 1 olmalı)
    const normalizedWeights: { [key: string]: number } = {};
    Object.keys(availableWeights).forEach(key => {
      normalizedWeights[key] = availableWeights[key] / totalWeight;
    });
    
    // Random seçim (cumulative probability)
    const random = Math.random();
    let cumulative = 0;
    
    for (const type of availableTypes) {
      if (normalizedWeights[type]) {
        cumulative += normalizedWeights[type];
        if (random <= cumulative) {
          return type as 'translation' | 'definition' | 'usage';
        }
      }
    }
    
    // Fallback: ilk seçili tip
    return availableTypes[0];
  };

  for (let i = 0; i < Math.min(settings.questionCount, shuffledWords.length); i++) {
    const word = shuffledWords[i];
    const questionType = getWeightedQuestionType();
    
    // Get word text for logging (from word object or fallback)
    const wordText = word.word?.word || word.wordString || 'unknown';
    console.log(`🔍 QuizGenerator: Generating question ${i + 1} for word "${wordText}" with type "${questionType}"`);
    
    let question: QuizQuestion;
    
    switch (questionType) {
      case 'translation':
        question = generateTranslationQuestion(word, shuffledWords);
        break;
      case 'definition':
        question = generateDefinitionQuestion(word, shuffledWords);
        break;
      case 'usage':
        question = generateUsageQuestion(word, shuffledWords);
        break;
      default:
        question = generateTranslationQuestion(word, shuffledWords);
    }
    
    questions.push(question);
    console.log(`✅ QuizGenerator: Question ${i + 1} generated:`, question);
  }

  console.log('✅ QuizGenerator: All questions generated:', questions.length);
  return questions;
}

function generateTranslationQuestion(word: SavedWord, allWords: SavedWord[]): QuizQuestion {
  // Use word.word?.translation (normalized) or fallback to word.translation (backward compatibility)
  const wordText = word.word?.word || word.wordString || 'unknown';
  const correctAnswer = word.word?.translation || word.translation || 'çeviri bulunamadı';
  const wrongAnswers = generateWrongAnswers(allWords, word, 'translation');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `translation-${wordText}-${Date.now()}`,
    word,
    type: 'translation',
    question: `"${wordText}" kelimesinin Türkçe karşılığı nedir?`,
    correctAnswer,
    options
  };
}

function generateDefinitionQuestion(word: SavedWord, allWords: SavedWord[]): QuizQuestion {
  // Use word.word?.allDefinitions (normalized) or fallback
  const wordText = word.word?.word || word.wordString || 'unknown';
  
  // Get definition from normalized word or fallback
  let correctAnswer: string;
  if (word.word?.allDefinitions && word.word.allDefinitions.length > 0) {
    // Use first definition from normalized word
    correctAnswer = word.word.allDefinitions[0].definition;
  } else if (word.firstDefinition) {
    // Fallback to firstDefinition (backward compatibility)
    correctAnswer = word.firstDefinition;
  } else {
    // Last fallback
    correctAnswer = word.word?.translation || word.translation || 'tanım bulunamadı';
  }
  
  const wrongAnswers = generateWrongAnswers(allWords, word, 'definition');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `definition-${wordText}-${Date.now()}`,
    word,
    type: 'definition',
    question: `Aşağıdaki tanımlardan hangisi "${wordText}" kelimesine aittir?`,
    correctAnswer,
    options
  };
}

function generateUsageQuestion(word: SavedWord, allWords: SavedWord[]): QuizQuestion {
  const wordText = word.word?.word || word.wordString || 'unknown';
  
  // Debug: Word object ve AI examples kontrolü
  console.log(`🔍 generateUsageQuestion for "${wordText}":`, {
    hasWordObject: !!word.word,
    hasQuizSentence: !!word.quizBookSentence,
    quizSentence: word.quizBookSentence,
    hasAiExamples: !!word.word?.aiExampleSentences,
    aiExamplesCount: word.word?.aiExampleSentences?.length || 0,
    aiExamples: word.word?.aiExampleSentences
  });
  
  // Rastgele seçim: Eğer hem kitap cümlesi hem AI cümlesi varsa, rastgele seç
  // Bu sayede AI cümleleri de quiz'de sorulur
  let exampleSentence: string;
  let usageSource: 'book' | 'ai' | 'fallback' = 'fallback';
  
  const hasBookSentence = !!word.quizBookSentence;
  const hasAiExamples = word.word?.aiExampleSentences && word.word.aiExampleSentences.length > 0;
  
  // Debug: Mevcut durumu logla
  console.log(`🔍 generateUsageQuestion for "${wordText}":`, {
    hasBookSentence,
    hasAiExamples,
    bookSentence: word.quizBookSentence,
    aiExamplesCount: word.word?.aiExampleSentences?.length || 0
  });
  
  if (hasBookSentence && hasAiExamples) {
    // Her ikisi de varsa: %50-%50 rastgele seçim (AI cümleleri de sorulsun)
    const useAi = Math.random() < 0.5;
    if (useAi && word.word?.aiExampleSentences && word.word.aiExampleSentences.length > 0) {
      // AI örneklerinden rastgele birini seç
      const randomIndex = Math.floor(Math.random() * word.word.aiExampleSentences.length);
      const aiExample = word.word.aiExampleSentences[randomIndex];
      exampleSentence = aiExample.split('\n')[0]; // Çeviri kısmını kaldır
      usageSource = 'ai';
      console.log(`✅ Using AI example sentence (random): ${exampleSentence}`);
    } else {
      exampleSentence = word.quizBookSentence || `The ____ was very important.`;
      usageSource = 'book';
      console.log(`✅ Using quizBookSentence: ${exampleSentence}`);
    }
  }
  // 1. Sadece quizBookSentence varsa
  else if (hasBookSentence) {
    exampleSentence = word.quizBookSentence || `The ____ was very important.`;
    usageSource = 'book';
    console.log(`✅ Using quizBookSentence: ${exampleSentence}`);
  }
  // 2. Sadece AI örnekleri varsa
  else if (hasAiExamples && word.word?.aiExampleSentences && word.word.aiExampleSentences.length > 0) {
    // AI örneklerinden rastgele birini seç
    const randomIndex = Math.floor(Math.random() * word.word.aiExampleSentences.length);
    const aiExample = word.word.aiExampleSentences[randomIndex];
    exampleSentence = aiExample.split('\n')[0]; // Çeviri kısmını kaldır
    usageSource = 'ai';
    console.log(`✅ Using AI example sentence: ${exampleSentence}`);
  }
  // 3. Fallback: Generic cümle
  else {
    exampleSentence = `The ____ was very important.`;
    usageSource = 'fallback';
    console.log(`⚠️ Using fallback sentence: ${exampleSentence}`);
  }
  
  // Cümlede kelimeyi ____ ile değiştir
  const wordRegex = new RegExp(`\\b${wordText}\\b`, 'gi');
  const sentenceWithBlank = exampleSentence.replace(wordRegex, '____');
  
  const correctAnswer = wordText;
  const wrongAnswers = generateWrongAnswers(allWords, word, 'usage');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `usage-${wordText}-${Date.now()}`,
    word,
    type: 'usage',
    question: `Aşağıdaki cümlede boş bırakılan yere hangi kelime gelmelidir?\n\n"${sentenceWithBlank}"`,
    correctAnswer,
    options,
    usageSource
  };
}

function generateWrongAnswers(allWords: SavedWord[], correctWord: SavedWord, type: 'translation' | 'definition' | 'usage'): string[] {
  const wrongAnswers: string[] = [];
  const usedAnswers = new Set<string>();
  
  // Add correct answer to used set to avoid duplicates
  if (type === 'translation') {
    const correctAnswer = correctWord.word?.translation || correctWord.translation;
    usedAnswers.add(correctAnswer || '');
  } else if (type === 'definition') {
    const correctAnswer = correctWord.word?.allDefinitions?.[0]?.definition 
      || correctWord.firstDefinition 
      || correctWord.word?.translation 
      || correctWord.translation;
    usedAnswers.add(correctAnswer || '');
  } else {
    const correctAnswer = correctWord.word?.word || correctWord.wordString;
    usedAnswers.add(correctAnswer || '');
  }

  // Generate 3 wrong answers
  while (wrongAnswers.length < 3 && usedAnswers.size < allWords.length) {
    const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
    
    let wrongAnswer: string;
    if (type === 'translation') {
      wrongAnswer = randomWord.word?.translation || randomWord.translation || '';
    } else if (type === 'definition') {
      wrongAnswer = randomWord.word?.allDefinitions?.[0]?.definition 
        || randomWord.firstDefinition 
        || randomWord.word?.translation 
        || randomWord.translation 
        || '';
    } else {
      wrongAnswer = randomWord.word?.word || randomWord.wordString || '';
    }
    
    if (wrongAnswer && !usedAnswers.has(wrongAnswer)) {
      wrongAnswers.push(wrongAnswer);
      usedAnswers.add(wrongAnswer);
    }
  }

  // If we don't have enough wrong answers, add some generic ones
  const genericAnswers = {
    translation: ['bilinmeyen', 'tanımsız', 'belirsiz'],
    definition: ['tanım bulunamadı', 'bilinmeyen anlam', 'belirsiz tanım'],
    usage: ['unknown', 'undefined', 'unclear']
  };

  while (wrongAnswers.length < 3) {
    const genericAnswer = genericAnswers[type][wrongAnswers.length];
    if (!usedAnswers.has(genericAnswer)) {
      wrongAnswers.push(genericAnswer);
      usedAnswers.add(genericAnswer);
    } else {
      break;
    }
  }

  return wrongAnswers;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function calculateScore(questions: QuizQuestion[], answers: { [questionId: string]: string }): number {
  let correctCount = 0;
  
  questions.forEach(question => {
    if (answers[question.id] === question.correctAnswer) {
      correctCount++;
    }
  });
  
  return Math.round((correctCount / questions.length) * 100);
}

export function getQuizStats(questions: QuizQuestion[], answers: { [questionId: string]: string }) {
  const correctAnswers = questions.filter(q => answers[q.id] === q.correctAnswer);
  const wrongAnswers = questions.filter(q => answers[q.id] !== q.correctAnswer);
  
  return {
    total: questions.length,
    correct: correctAnswers.length,
    wrong: wrongAnswers.length,
    score: calculateScore(questions, answers),
    correctQuestions: correctAnswers,
    wrongQuestions: wrongAnswers
  };
}
