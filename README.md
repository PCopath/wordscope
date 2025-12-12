# 📘 WordScope

Smart reading companion for your English books. Upload a book (PDF text extraction supported), search any word, see Turkish translations and definitions, view every sentence from your book that contains the word, and practice with a built‑in quiz.

## 🔴 Live Demo

- Deployed app: [wordscopeai.com](https://wordscopeai.com/)

## ✨ What You Can Do

- **Upload books**: Add your English books and keep them available per user
- **Search words fast**: Find all in‑book sentences containing a word
- **See meaning & usage**: Definitions, Turkish translation, and generated example sentences
- **Paginated context**: Browse matched sentences with translations page by page
- **Notebook**: Save words to your personal notebook; later use them for quizzes
- **Quiz mode**: Generate quizzes from your saved words (translation/definition/usage)
- **Caching**: Client cache for faster repeated searches, with UI to clear per‑word/all
- **Authentication (optional)**: Google Sign‑In; sync books and notebook with Supabase

## 📂 High‑Level Architecture

- **UI**: Next.js App Router, React Server Components by default; client components for interactive features
- **State**: Lightweight local state in pages/components; `AuthContext` for auth/session
- **Storage**:
  - Unauthenticated users: browser `localStorage` (books, cached searches, notebook)
  - Authenticated users: Supabase (books, saved words, quiz sessions)
- **Services**:
  - Dictionary/definitions via Free Dictionary API wrapper
  - Translation via Google (wrapper with graceful fallback)
  - Example sentence generation via Hugging Face (optional)
- **PDF**: Text extraction utilities to find sentences containing a given word

## 🚀 Getting Started

1) Clone and install
```bash
git clone <repository-url>
cd wordscope
npm install
```

2) Create an environment file
```bash
cp .env.example .env.local
```

3) Fill environment variables (see below), then run dev
```bash
npm run dev
# open http://localhost:3000
```

## 🔐 Environment Variables

Create `.env.local` with the following keys (only the Supabase ones are required for auth/cloud persistence; the others are optional with graceful fallbacks):

```bash
# Supabase (required for auth + cloud persistence)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...

# Google Translate API (optional; app falls back if not provided)
NEXT_PUBLIC_TRANSLATE_API_KEY=...

# OpenAI API (optional)
NEXT_PUBLIC_OPENAI_API_KEY=...

# Hugging Face (optional; example sentence generation)
NEXT_PUBLIC_HUGGINGFACE_API_KEY=...

# Google Gemini API (optional)
NEXT_PUBLIC_GEMINI_API_KEY=...
```

**⚠️ Security Note**: Never commit `.env.local` to git. If you suspect your API keys were compromised (e.g., after CVE-2025-55182), rotate them immediately. See `SECURITY_CHECKLIST.md` for details.

If you don't configure Supabase, the app still works locally using `localStorage` (books, notebook, cache). Auth-only features (cross-device sync) will be disabled.

## 🧭 App Routes

- `/` Home: upload/select book, search words, view results, manage cache, open notebook
- `/quiz` Quiz: create and take quizzes from saved words
- `/login` Login: Google Sign‑In
- `/auth/callback` Auth callback route for Supabase OAuth
- `/auth/auth-code-error` Error handoff route for OAuth code errors

## 🧩 Key UI Components

- `src/app/page.tsx`: Home experience wiring (upload, select, search, results, cache, notebook)
- `src/components/search/SearchBar.tsx`: Word input and search action
- `src/components/word-detail/WordDetailCard.tsx`: Composed word result card (header, definitions, sentences, examples)
- `src/components/WordResults/*`: Result subcomponents: `WordHeader`, `WordDefinitions`, `BookSentences`, `ExampleSentences`
- `src/components/notebook/*`: Notebook panels (desktop + mobile) and word cards
- `src/components/books/BookSelector.tsx`: Select or upload books (handles refresh trigger)
- `src/components/upload/UploadSection.tsx`: PDF/text upload entry
- `src/app/quiz/page.tsx` + `src/components/quiz/*`: Quiz setup, questions, results
- `src/app/components/{Header,Footer,CacheManagement}.tsx`: Layout and cache controls

## 🔗 Data & Services

- `src/lib/pdf.ts`: Sentence extraction utilities from book text
- `src/lib/api/`:
  - `dictionary.ts`: Definitions via Free Dictionary API
  - `translation.ts`: Google translation wrapper (with error handling)
  - `examples.ts`: Example sentence generation (Hugging Face)
- `src/lib/db.ts`: Client storage helpers (localStorage, caching) and mock data
- `src/lib/quiz-generator.ts`: Build quiz questions from saved words; compute quiz stats
- `src/context/AuthContext.tsx`: Supabase auth, profile bootstrap/creation, and session state
- `src/lib/supabase/*`: Data access for books, saved words, quiz sessions

## 🔍 Core Flows

- **Upload a book**
  - Anonymous: persisted in localStorage
  - Authenticated: persisted in Supabase (`books` table), still available locally for speed

- **Search a word**
  - Checks client cache first; otherwise:
  - Finds all book sentences containing the word and paginates results
  - Fetches translation and detailed definitions
  - Optionally generates example sentences
  - Caches the final `SearchResult` locally for subsequent visits

- **Notebook**
  - Save interesting words with their translation and book context
  - Used later to generate quizzes

- **Quiz**
  - Choose question count/types and filter by books
  - Multiple choice questions (translation/definition/usage)
  - Saves progress/results to Supabase when signed in; otherwise stays local

## 🛠️ Tech Stack

- Next.js 14 (App Router), React 18, TypeScript
- Tailwind CSS, Framer Motion, Lucide Icons
- Supabase (Auth + Postgres + client SDK)
- pdfjs/text extraction utilities

## 🧱 Project Structure (simplified)

```
src/
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ login/page.tsx
│  ├─ quiz/page.tsx
│  └─ auth/
│     ├─ callback/route.ts
│     └─ auth-code-error/page.tsx
├─ components/
│  ├─ books/
│  ├─ notebook/
│  ├─ quiz/
│  ├─ search/
│  ├─ upload/
│  ├─ word-detail/
│  └─ WordResults/*
├─ context/AuthContext.tsx
├─ lib/
│  ├─ api/{dictionary,translation,examples}.ts
│  ├─ supabase/{client,server,books,saved-words,quiz}.ts
│  ├─ pdf.ts, db.ts, quiz-generator.ts, animations.ts
│  └─ api.ts (barrel)
└─ types/
   ├─ index.ts
   └─ supabase.ts
```

## 🧪 Development Tips

- The app prefers server components; interactive pieces are isolated as client components
- Keep props stable; avoid passing fresh objects/functions unnecessarily
- Use the notebook and cache management UI on the home page for quick iterations
- Quiz flow includes timeouts to prevent long UI blocking when network is flaky

## 🚀 Deployment

- Designed to run well on Vercel (Next.js App Router)
- Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set in Vercel Project → Settings → Environment Variables
- Optional keys (Translate/Hugging Face) can also be added if you want those features in production

## 🔒 Privacy & Security

- Anonymous users' data stays in the browser via `localStorage`
- Signed-in users are stored in Supabase under their user id
- Do not commit `.env.local`; rotate keys when needed
- **Security Headers**: Configured in `next.config.ts` (CSP, HSTS, X-Frame-Options, etc.)
- **Request Logging**: Suspicious requests are logged in production (see `src/middleware.ts`)
- **Security Checklist**: See `SECURITY_CHECKLIST.md` for post-CVE-2025-55182 security measures

## ♿ Accessibility & Mobile

- Mobile‑first UI with proper 44×44 tap targets, safe areas, and no horizontal scrolling
- Text contrast and focus states considered; respects prefers‑reduced‑motion
- Images and icons optimized for layout stability

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit changes: `git commit -m "feat: add your feature"`
4. Push: `git push origin feat/your-feature`
5. Open a Pull Request

## 📄 License

MIT License
