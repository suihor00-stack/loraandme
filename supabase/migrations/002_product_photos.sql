-- Only run this migration once, in the same Supabase project as 001_lora.sql.
-- This public bucket is for published product imagery, never private files.
-- If the bucket or policy already exists the transaction stops without changing it.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lora-product-photos', 'lora-product-photos', true, 3145728, array['image/jpeg']);

create policy "Lora catalog admins may add product photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'lora-product-photos'
  and name ~ '^catalog/[0-9a-f-]{36}[.]jpg$'
  and exists (
    select 1 from public.lora_admins where user_id = (select auth.uid())
  )
);

commit;

select id, public, file_size_limit from storage.buckets
where id = 'lora-product-photos';
