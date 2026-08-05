# WordScopeAI

An AI-assisted reading workspace for learning vocabulary from real books and PDFs.

[Live demo](https://wordscopeai.com) · [Security policy](SECURITY.md)

![WordScopeAI landing page](docs/screenshots/landing.png)

## What it does

- Upload a PDF or paste text and read it in a focused workspace.
- Select words for instant definitions, translations, and contextual examples.
- Save vocabulary to a personal notebook and review it with generated quizzes.
- Work across more than 20 source and target languages.
- Sign in with Google and keep personal books, words, and quiz history separated by user.

![WordScopeAI sign-in page](docs/screenshots/login.png)

## Tech stack

- Next.js 16, React 19, TypeScript, and Tailwind CSS
- Supabase Auth, Postgres, and Storage
- Google Gemini, Google Translate, and dictionary APIs behind server routes
- Jest and Testing Library
- Vercel Analytics and deployment

## Architecture

```mermaid
flowchart LR
    Browser["Next.js client"] --> App["Next.js App Router"]
    App --> Api["Authenticated API routes"]
    App --> Supabase["Supabase Auth, Postgres, Storage"]
    Api --> Gemini["Gemini"]
    Api --> Translate["Google Translate"]
    Api --> Dictionary["Dictionary API"]
```

Browser code receives only the Supabase URL and anonymous key. Private provider credentials stay in server-side environment variables. Supabase Row Level Security must remain enabled for every user-owned table and storage bucket; see [the RLS audit](docs/RLS_AUDIT.md).

## Local development

Requirements: Node.js 20+ and npm.

```bash
git clone https://github.com/PCopath/wordscope.git
cd wordscope
npm ci
cp .env.example .env.local
npm run dev
```

Configure the values documented in `.env.example`. Never commit `.env.local` or service credentials.

## Quality checks

```bash
npm run lint
npm test
npm run build
```

The same commands run in GitHub Actions for every push and pull request.

## Security

- API-provider credentials are read only by server routes.
- API routes validate authentication, input size, and rate limits.
- Uploaded files are validated before processing.
- User data isolation depends on reviewed Supabase RLS and Storage policies.

If you discover a vulnerability, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

Source available for portfolio review. All rights reserved; see [LICENSE](LICENSE).
