# Supabase RLS Audit

Audit date: 5 August 2026. Scope: the live WordScope Supabase project and the tables and storage operations referenced by the current application source. The hardening migration was applied successfully and the resulting RLS, bucket visibility, and policy roles were verified in the dashboard.

## Findings

| Severity | Finding | Remediation |
| --- | --- | --- |
| Critical | `saved_words` had ownership policies but RLS was disabled, so the policies were not enforced | Enable RLS |
| Critical | The `books` bucket was public and had a public read policy | Make the bucket private and require signed URLs for owner-scoped files or database-declared curated books |
| Critical | The storage insert policy checked only `bucket_id`, so it did not enforce an authenticated owner path | Restrict insert, select, update, and delete to `auth.uid()` as the first path segment |
| High | `words` and unused `word_sentences` tables had RLS disabled and no policies | Enable RLS; permit only the minimum operations needed by signed-in users |
| Pass | RLS was enabled on `profiles`, `books`, `quiz_sessions`, and `quiz_answers` | Keep policies under migration control and test cross-user isolation |
| Pass | Sampled ownership policies used `auth.uid()` and book reads allowed only the owner or curated rows with a null owner | Retest after schema changes |

The corrective SQL is versioned in [`supabase/migrations/20260805160000_harden_rls.sql`](../supabase/migrations/20260805160000_harden_rls.sql). Authenticated access to the private files referenced by curated default-book rows is versioned separately in [`supabase/migrations/20260805170000_allow_default_book_storage_reads.sql`](../supabase/migrations/20260805170000_allow_default_book_storage_reads.sql) and was applied to the live project on 5 August 2026.

## Required policy model

| Resource | Required access |
| --- | --- |
| `profiles` | A signed-in user can select and update only the row whose `id = auth.uid()` |
| `books` | Users can manage only rows whose `user_id = auth.uid()`; rows with a null owner and their referenced private storage objects may be read as curated defaults only |
| `saved_words` | Users can select, insert, update, and delete only rows whose `user_id = auth.uid()` |
| `quiz_sessions` | Users can manage only rows whose `user_id = auth.uid()` |
| `quiz_answers` | Access must be limited through a quiz session owned by `auth.uid()` |
| `words` | Shared dictionary data may be readable, but browser-side writes must be deliberately restricted |
| `books` storage bucket | The bucket must be private. Personal object paths must be scoped to the authenticated user's ID; curated default-book objects may be signed for authenticated readers only when referenced by a `books.user_id IS NULL` row |

## Verification checklist

- [x] Apply the hardening migration to the live project.
- [x] Confirm RLS is enabled on every table in the exposed schema.
- [x] Confirm no user-owned table has an unrestricted `anon` or `authenticated` policy.
- [x] Confirm every user-owned `INSERT` policy has an ownership `WITH CHECK` expression.
- [x] Confirm user-owned `UPDATE` policies validate ownership.
- [x] Confirm `quiz_answers` policies verify ownership through `quiz_sessions`.
- [x] Confirm Storage policies validate the first path segment against `auth.uid()`.
- [x] Confirm the `books` bucket is private and private uploads never use `getPublicUrl`.
- [x] Confirm authenticated readers can sign only database-declared curated default-book objects in addition to their own files.
- [x] Confirm anonymous requests cannot enumerate profiles, private books, saved words, or quiz data through the reviewed RLS expressions.
- [ ] Add tests with two distinct users proving neither can read or mutate the other's records.

This checklist documents the application's expected authorization boundary. Dashboard policy definitions must be reviewed after every schema change because the public Supabase anonymous key cannot compensate for missing RLS.
