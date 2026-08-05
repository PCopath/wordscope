# Supabase RLS Audit

Audit scope: the tables and storage operations referenced by the current application source.

## Required policy model

| Resource | Required access |
| --- | --- |
| `profiles` | A signed-in user can select and update only the row whose `id = auth.uid()` |
| `books` | Users can manage only rows whose `user_id = auth.uid()`; rows with a null owner may be read as curated defaults only |
| `saved_words` | Users can select, insert, update, and delete only rows whose `user_id = auth.uid()` |
| `quiz_sessions` | Users can manage only rows whose `user_id = auth.uid()` |
| `quiz_answers` | Access must be limited through a quiz session owned by `auth.uid()` |
| `words` | Shared dictionary data may be readable, but browser-side writes must be deliberately restricted |
| `books` storage bucket | The bucket must be private. Object paths must be scoped to the authenticated user's ID; listing, upload, signed download, and delete must enforce that scope |

## Verification checklist

- [ ] RLS is enabled on every table in the exposed schema.
- [ ] No user-owned table has an unrestricted `anon` or `authenticated` policy.
- [ ] Every `INSERT` policy has an ownership `WITH CHECK` expression.
- [ ] `UPDATE` policies validate both the existing row and the new ownership value.
- [ ] `quiz_answers` policies verify ownership through `quiz_sessions`.
- [ ] Storage policies validate the first path segment against `auth.uid()`.
- [ ] The `books` bucket is private; private uploads are never exposed through `getPublicUrl`.
- [ ] Anonymous requests cannot enumerate profiles, private books, saved words, or quiz data.
- [ ] Tests cover two distinct users and prove that neither can read or mutate the other's records.

This checklist documents the application's expected authorization boundary. Dashboard policy definitions must be reviewed after every schema change because the public Supabase anonymous key cannot compensate for missing RLS.
