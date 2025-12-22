# API Key Security Refactoring - Complete Guide

## Overview

This document describes the security refactoring implemented to move all sensitive API keys from client-side to server-side, ensuring they are never exposed in the browser bundle.

## What Changed?

### Before (Insecure)
- API keys were prefixed with `NEXT_PUBLIC_*` and exposed to the client
- API calls were made directly from the browser with visible API keys
- Anyone could inspect the browser bundle and steal API keys

### After (Secure)
- All sensitive API keys are now server-side only (no `NEXT_PUBLIC_` prefix)
- API calls go through Next.js API routes that run on the server
- Client code never sees or handles API keys
- Rate limiting and input validation added to all endpoints

## Architecture

```
Client (Browser)          Server (Next.js API Routes)       External APIs
     │                             │                              │
     │  POST /api/translate        │                              │
     ├────────────────────────────>│                              │
     │  { text, sourceLang,        │  Rate Limit Check            │
     │    targetLang }              │  Input Validation            │
     │                              │  (Zod Schema)                │
     │                              │                              │
     │                              │  GET TRANSLATE_API_KEY       │
     │                              │  (from process.env)          │
     │                              │                              │
     │                              │  Call Google Translate API   │
     │                              ├─────────────────────────────>│
     │                              │<─────────────────────────────┤
     │                              │  Sanitize Response           │
     │<────────────────────────────┤                              │
     │  { translatedText,           │                              │
     │    sourceLanguage,           │                              │
     │    targetLanguage }          │                              │
```

## API Routes Created

### 1. `/api/translate` - Translation Service
- **Rate Limit**: 60 requests/minute per IP
- **Input Validation**:
  - `text`: 1-5000 characters
  - `sourceLang` & `targetLang`: ISO 639-1 format (e.g., "en", "tr")
- **Server-side Key**: `TRANSLATE_API_KEY`

### 2. `/api/dictionary` - Dictionary Lookup
- **Rate Limit**: 30 requests/minute per IP
- **Input Validation**:
  - `word`: 1-100 characters
  - `sourceLang` & `targetLang`: ISO 639-1 format
- **Server-side Keys**:
  - `LEXICALA_API_KEY` (for Lexicala API)
  - `TRANSLATE_API_KEY` (for fallback translation)

### 3. `/api/examples` - Example Sentence Generation
- **Rate Limit**: 20 requests/minute per IP
- **Timeout**: 30 seconds
- **Input Validation**:
  - `word`: 1-100 characters
  - `count`: 1-10
  - `sourceLang` & `targetLang`: ISO 639-1 format
  - `preferredModel`: "deepseek" | "gemini" | "auto"
- **Server-side Keys**:
  - `HUGGINGFACE_API_KEY` (for DeepSeek & other models)
  - `GEMINI_API_KEY` (for Gemini)
  - `TRANSLATE_API_KEY` (for translation)

## Environment Variables Structure

### `.env.local` (Local Development)

```bash
# ============================================
# PUBLIC Environment Variables (Client-side)
# ============================================
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_SUPABASE_STORAGE_URL=your_storage_url
NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=books
NEXT_PUBLIC_GOOGLE_PROJECT_ID=your_project_id

# ============================================
# PRIVATE Environment Variables (Server-side)
# ============================================
TRANSLATE_API_KEY=your_google_translate_api_key
GOOGLE_CLOUD_VISION_API_KEY=your_vision_api_key
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_CLIENT_EMAIL=your_service_account_email
GOOGLE_CLOUD_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
HUGGINGFACE_API_KEY=your_huggingface_api_key
GEMINI_API_KEY=your_gemini_api_key
LEXICALA_API_KEY=your_lexicala_api_key
SUPABASE_S3_ACCESS_KEY_ID=your_s3_access_key
SUPABASE_S3_SECRET_ACCESS_KEY=your_s3_secret_key
```

### Vercel Environment Variables

1. Go to **Vercel Dashboard** → **Your Project** → **Settings** → **Environment Variables**

2. Add the following **PRIVATE** keys (without `NEXT_PUBLIC_` prefix):
   - `TRANSLATE_API_KEY`
   - `GOOGLE_CLOUD_VISION_API_KEY`
   - `GOOGLE_CLOUD_PROJECT_ID`
   - `GOOGLE_CLOUD_CLIENT_EMAIL`
   - `GOOGLE_CLOUD_PRIVATE_KEY`
   - `HUGGINGFACE_API_KEY`
   - `GEMINI_API_KEY`
   - `LEXICALA_API_KEY`
   - `SUPABASE_S3_ACCESS_KEY_ID`
   - `SUPABASE_S3_SECRET_ACCESS_KEY`

3. For sensitive keys (like `GOOGLE_CLOUD_PRIVATE_KEY`, `SUPABASE_S3_SECRET_ACCESS_KEY`), enable **"Sensitive"** option in Vercel

4. Set environment scope:
   - **Production**: ✓
   - **Preview**: ✓
   - **Development**: ✓

5. PUBLIC keys (keep `NEXT_PUBLIC_` prefix):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SUPABASE_STORAGE_URL`
   - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET`
   - `NEXT_PUBLIC_GOOGLE_PROJECT_ID`

## Rate Limiting

### Implementation
- **Type**: In-memory per serverless instance
- **Identifier**: IP address + User-Agent
- **Window**: 60 seconds (rolling)
- **Response**: HTTP 429 with `Retry-After` header

### Limits
| Endpoint | Requests | Window |
|----------|----------|--------|
| `/api/translate` | 60 | 1 minute |
| `/api/dictionary` | 30 | 1 minute |
| `/api/examples` | 20 | 1 minute |

### Production Considerations
For production with multiple serverless instances, consider using:
- **Upstash Redis**: Distributed rate limiting
- **Vercel Edge Config**: Edge-based rate limiting
- **Vercel Pro Plan**: Built-in DDoS protection

## Input Validation

All API routes use **Zod** for schema validation:

```typescript
// Example: Translation Schema
const translateSchema = z.object({
  text: z.string().min(1).max(5000),
  targetLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
  sourceLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).optional(),
});
```

Validation errors return HTTP 400 with detailed error messages.

## Error Handling

### Client-Side Errors
- **429 Too Many Requests**: "Too many requests. Please wait a moment and try again."
- **400 Bad Request**: "Invalid input" + validation details
- **500 Server Error**: "Translation service error. Please try again later."

### Server-Side Logging
- API key errors logged server-side only
- Full error details in Vercel logs
- Client never sees internal error details (prevents API key leakage)

## Security Features

### 1. API Key Protection
- ✅ All sensitive keys moved to server-side
- ✅ No `NEXT_PUBLIC_` prefix on sensitive keys
- ✅ Keys never appear in client bundle
- ✅ Keys not exposed in error messages

### 2. Rate Limiting
- ✅ IP-based rate limiting
- ✅ Per-endpoint limits
- ✅ HTTP 429 responses with `Retry-After`

### 3. Input Validation
- ✅ Zod schema validation
- ✅ Length limits (prevent DoS)
- ✅ Format validation (ISO language codes)
- ✅ Type checking

### 4. Error Sanitization
- ✅ Generic error messages to client
- ✅ Detailed errors logged server-side only
- ✅ No API key exposure in errors

### 5. CORS Protection
- ✅ Next.js API routes default to same-origin
- ✅ No additional CORS headers added

## Testing Checklist

### Local Testing

```bash
# 1. Install dependencies
npm install

# 2. Update .env.local with new structure
# Remove NEXT_PUBLIC_ prefix from sensitive keys

# 3. Start development server
npm run dev

# 4. Test translation
curl -X POST http://localhost:3000/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello","targetLang":"tr","sourceLang":"en"}'

# 5. Test rate limiting (send 61+ requests in 60 seconds)
for i in {1..65}; do
  curl -X POST http://localhost:3000/api/translate \
    -H "Content-Type: application/json" \
    -d '{"text":"Test","targetLang":"tr","sourceLang":"en"}' &
done
```

### Browser Testing

1. Open DevTools → **Network** tab
2. Trigger a translation/dictionary/example request
3. Verify:
   - ✅ Request goes to `/api/*` (not external API)
   - ✅ No API keys in request headers
   - ✅ No API keys in response

4. Open DevTools → **Sources** → **Webpack** bundles
5. Search for API keys (e.g., "AIza", "hf_", "55f8b5fa")
6. Verify:
   - ✅ No API keys found in any bundle

### Vercel Testing

1. Deploy to Vercel
2. Set all environment variables in Vercel Dashboard
3. Test all API routes in production
4. Check Vercel logs for errors

## Migration Steps for Deployment

### Step 1: Code Deployment
```bash
git add .
git commit -m "Security: Move API keys to server-side with rate limiting"
git push
```

### Step 2: Vercel Environment Variables
1. Go to Vercel Dashboard
2. Add all PRIVATE keys (without `NEXT_PUBLIC_` prefix)
3. Mark sensitive keys as "Sensitive"
4. Save and redeploy

### Step 3: API Key Rotation (Recommended)
Since old keys were exposed client-side, rotate them:

1. **Google Translate API**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Create new API key
   - Update `TRANSLATE_API_KEY` in Vercel
   - Delete old key

2. **Hugging Face**:
   - Go to [HuggingFace Settings](https://huggingface.co/settings/tokens)
   - Revoke old token
   - Create new token
   - Update `HUGGINGFACE_API_KEY` in Vercel

3. **Lexicala (RapidAPI)**:
   - Go to [RapidAPI Dashboard](https://rapidapi.com/developer/dashboard)
   - Rotate API key
   - Update `LEXICALA_API_KEY` in Vercel

4. **Gemini**:
   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create new API key
   - Update `GEMINI_API_KEY` in Vercel

### Step 4: Verify Deployment
1. Test all features in production
2. Check Vercel logs for errors
3. Verify no API keys in browser DevTools

## Troubleshooting

### Issue: "Translation service is not configured"
- **Cause**: `TRANSLATE_API_KEY` not set in environment
- **Fix**: Add `TRANSLATE_API_KEY` to Vercel environment variables

### Issue: "Too many requests"
- **Cause**: Rate limit exceeded
- **Fix**: Wait 60 seconds or adjust rate limits in `src/lib/rate-limit.ts`

### Issue: API calls fail in production but work locally
- **Cause**: Environment variables not set in Vercel
- **Fix**: Double-check all variables in Vercel Dashboard

### Issue: Build fails with TypeScript errors
- **Cause**: Removed `process.env.NEXT_PUBLIC_*` references
- **Fix**: Ensure all client-side code uses `/api/*` routes instead

## Performance Considerations

### Rate Limiting Storage
- **Current**: In-memory (per serverless instance)
- **Limitation**: Different instances have separate counters
- **Upgrade Path**: Use Upstash Redis for distributed rate limiting

### API Route Optimization
- API routes run on Vercel Edge Network (low latency)
- Cold starts: ~50-200ms (serverless functions)
- Warm requests: ~10-50ms overhead

### Bundle Size Impact
- **Before**: API keys + client-side API libraries
- **After**: Smaller client bundle (API logic moved to server)
- **Savings**: ~5-10KB (depending on libraries)

## Additional Security Recommendations

1. **Enable Vercel Authentication** for preview deployments
2. **Set up Vercel Firewall** (Pro plan) to block malicious IPs
3. **Monitor API usage** in Google Cloud Console / HuggingFace
4. **Set spending alerts** for API quotas
5. **Implement user authentication** to track per-user rate limits
6. **Add request signing** for additional security (optional)

## Conclusion

This refactoring significantly improves security by:
- ✅ Eliminating client-side API key exposure
- ✅ Adding rate limiting to prevent abuse
- ✅ Validating all inputs to prevent injection attacks
- ✅ Sanitizing errors to prevent information leakage
- ✅ Following Next.js and Vercel best practices

All API keys are now secure and the application is ready for production deployment.
