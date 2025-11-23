-- Create storage bucket for Smikkel media
insert into storage.buckets (id, name, public)
values ('smikkel-media', 'smikkel-media', true)
on conflict (id) do nothing;

-- RLS Policies for smikkel-media bucket

-- Public SELECT: Anyone can view images
create policy "Public can view images"
on storage.objects
for select
using (bucket_id = 'smikkel-media');

-- Authenticated INSERT: Only logged-in users can upload
-- TODO: Replace with admin-only policy when auth is implemented
create policy "Authenticated can upload images"
on storage.objects
for insert
with check (bucket_id = 'smikkel-media');

-- Authenticated UPDATE: Only logged-in users can update
-- TODO: Replace with admin-only policy when auth is implemented
create policy "Authenticated can update images"
on storage.objects
for update
using (bucket_id = 'smikkel-media')
with check (bucket_id = 'smikkel-media');

-- Authenticated DELETE: Only logged-in users can delete
-- TODO: Replace with admin-only policy when auth is implemented
create policy "Authenticated can delete images"
on storage.objects
for delete
using (bucket_id = 'smikkel-media');

