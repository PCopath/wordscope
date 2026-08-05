begin;

-- Personal vocabulary records already have ownership policies, but RLS was disabled.
alter table public.saved_words enable row level security;

-- Shared dictionary records are readable and append-only for signed-in users.
alter table public.words enable row level security;
drop policy if exists "Authenticated users can read shared words" on public.words;
create policy "Authenticated users can read shared words"
on public.words for select
to authenticated
using (true);

drop policy if exists "Authenticated users can add shared words" on public.words;
create policy "Authenticated users can add shared words"
on public.words for insert
to authenticated
with check (true);

-- This legacy table is not used by the application. RLS with no policies denies access.
alter table public.word_sentences enable row level security;

-- Replace broad storage policies with owner-scoped policies.
drop policy if exists "Authenticated upload to books bucket 1jx2ne_0" on storage.objects;
drop policy if exists "Users can update own files in books bucket 1jx2ne_0" on storage.objects;
drop policy if exists "Users can delete own files in books bucket 1jx2ne_0" on storage.objects;
drop policy if exists "Public read access for books bucket 1jx2ne_0" on storage.objects;

create policy "Users can upload own book files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'books'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users can read own book files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'books'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users can update own book files"
on storage.objects for update
to authenticated
using (
  bucket_id = 'books'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'books'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "Users can delete own book files"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'books'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

update storage.buckets
set public = false
where id = 'books';

commit;
