import { SavedWord, QuizQuestion, QuizSettings } from '@/types';

// Mock definitions for quiz questions
const mockDefinitions: { [key: string]: string[] } = {
  'obscure': ['belirsiz, anlaşılmaz', 'karanlık, gizli', 'bilinmeyen, tanınmayan', 'karmaşık, zor'],
  'magnificent': ['muhteşem, görkemli', 'harika, büyüleyici', 'etkileyici, göz alıcı', 'olağanüstü, fevkalade'],
  'enormous': ['muazzam, çok büyük', 'devasa, kocaman', 'büyük, geniş', 'kapsamlı, kapsayıcı'],
  'beautiful': ['güzel, hoş', 'çekici, alımlı', 'zarif, şık', 'mükemmel, kusursuz'],
  'wonderful': ['harika, muhteşem', 'olağanüstü, fevkalade', 'mükemmel, kusursuz', 'etkileyici, büyüleyici'],
  'amazing': ['şaşırtıcı, hayret verici', 'olağanüstü, fevkalade', 'muhteşem, harika', 'etkileyici, büyüleyici'],
  'incredible': ['inanılmaz, akıl almaz', 'olağanüstü, fevkalade', 'muhteşem, harika', 'şaşırtıcı, hayret verici'],
  'fantastic': ['fantastik, harika', 'muhteşem, olağanüstü', 'mükemmel, kusursuz', 'etkileyici, büyüleyici'],
  'brilliant': ['parlak, zeki', 'mükemmel, kusursuz', 'olağanüstü, fevkalade', 'etkileyici, büyüleyici'],
  'excellent': ['mükemmel, kusursuz', 'olağanüstü, fevkalade', 'harika, muhteşem', 'etkileyici, büyüleyici']
};

// Mock usage examples for fill-in-the-blank questions
const mockUsageExamples: { [key: string]: string[] } = {
  'obscure': [
    'The meaning of this ancient text is quite ____.',
    'His intentions remained ____ throughout the meeting.',
    'The path through the forest was ____ and difficult to follow.'
  ],
  'magnificent': [
    'The view from the mountain was absolutely ____.',
    'She wore a ____ dress to the ball.',
    'The palace had ____ architecture.'
  ],
  'enormous': [
    'The elephant was ____ compared to other animals.',
    'She felt ____ pressure to succeed.',
    'The building had an ____ impact on the city.'
  ]
};

export function generateQuiz(words: SavedWord[], settings: QuizSettings): QuizQuestion[] {
  console.log('🔍 QuizGenerator: generateQuiz called with:', { 
    wordsCount: words.length, 
    settings,
    words: words.map(w => ({ word: w.word, book: w.bookTitle }))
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

  for (let i = 0; i < Math.min(settings.questionCount, shuffledWords.length); i++) {
    const word = shuffledWords[i];
    const questionType = settings.questionTypes[Math.floor(Math.random() * settings.questionTypes.length)];
    
    console.log(`🔍 QuizGenerator: Generating question ${i + 1} for word "${word.word}" with type "${questionType}"`);
    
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
  const correctAnswer = word.translation;
  const wrongAnswers = generateWrongAnswers(allWords, word, 'translation');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `translation-${word.word}-${Date.now()}`,
    word,
    type: 'translation',
    question: `"${word.word}" kelimesinin Türkçe karşılığı nedir?`,
    correctAnswer,
    options
  };
}

function generateDefinitionQuestion(word: SavedWord, allWords: SavedWord[]): QuizQuestion {
  const wordKey = word.word.toLowerCase();
  const definitions = mockDefinitions[wordKey] || [word.translation];
  const correctAnswer = definitions[0];
  const wrongAnswers = generateWrongAnswers(allWords, word, 'definition');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `definition-${word.word}-${Date.now()}`,
    word,
    type: 'definition',
    question: `Aşağıdaki tanımlardan hangisi "${word.word}" kelimesine aittir?`,
    correctAnswer,
    options
  };
}

function generateUsageQuestion(word: SavedWord, allWords: SavedWord[]): QuizQuestion {
  const wordKey = word.word.toLowerCase();
  const examples = mockUsageExamples[wordKey] || [`The ____ was very important.`];
  const example = examples[0];
  const correctAnswer = word.word;
  const wrongAnswers = generateWrongAnswers(allWords, word, 'usage');
  const options = shuffleArray([correctAnswer, ...wrongAnswers]);

  return {
    id: `usage-${word.word}-${Date.now()}`,
    word,
    type: 'usage',
    question: `Aşağıdaki cümlede boş bırakılan yere hangi kelime gelmelidir?\n\n"${example}"`,
    correctAnswer,
    options
  };
}

function generateWrongAnswers(allWords: SavedWord[], correctWord: SavedWord, type: 'translation' | 'definition' | 'usage'): string[] {
  const wrongAnswers: string[] = [];
  const usedAnswers = new Set<string>();
  
  // Add correct answer to used set to avoid duplicates
  if (type === 'translation') {
    usedAnswers.add(correctWord.translation);
  } else if (type === 'definition') {
    const wordKey = correctWord.word.toLowerCase();
    const definitions = mockDefinitions[wordKey] || [correctWord.translation];
    usedAnswers.add(definitions[0]);
  } else {
    usedAnswers.add(correctWord.word);
  }

  // Generate 3 wrong answers
  while (wrongAnswers.length < 3 && usedAnswers.size < allWords.length) {
    const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
    
    let wrongAnswer: string;
    if (type === 'translation') {
      wrongAnswer = randomWord.translation;
    } else if (type === 'definition') {
      const wordKey = randomWord.word.toLowerCase();
      const definitions = mockDefinitions[wordKey] || [randomWord.translation];
      wrongAnswer = definitions[0];
    } else {
      wrongAnswer = randomWord.word;
    }
    
    if (!usedAnswers.has(wrongAnswer)) {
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
