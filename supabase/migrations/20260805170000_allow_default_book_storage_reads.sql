begin;

-- Curated books are shared at the database level (books.user_id is null).
-- Keep the bucket private, but let signed-in users create signed URLs for the
-- exact storage objects referenced by those curated book rows.
drop policy if exists "Authenticated users can read curated book files" on storage.objects;

create policy "Authenticated users can read curated book files"
on storage.objects for select
to authenticated
using (
  bucket_id = 'books'
  and exists (
    select 1
    from public.books
    where books.user_id is null
      and books.pdf_storage_path = storage.objects.name
  )
);

commit;
