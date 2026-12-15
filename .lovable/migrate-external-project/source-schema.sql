create type public.app_role as enum ('admin');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, role public.app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated; grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.grant_admin_for_owner_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'admin@shalomlifecenter.org' then
    insert into public.user_roles(user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.grant_admin_for_owner_email();

create table public.leaders (id uuid primary key default gen_random_uuid(), name text not null, role text not null, sort int not null default 100, created_at timestamptz not null default now());
create table public.gallery_items (id uuid primary key default gen_random_uuid(), title text not null, category text not null default 'Events', image_path text not null, created_at timestamptz not null default now());
create table public.inquiries (id uuid primary key default gen_random_uuid(), name text not null, phone text not null, email text, type text not null default 'General inquiry', message text not null, created_at timestamptz not null default now());
create table public.site_settings (key text primary key, value text not null, updated_at timestamptz not null default now());

grant select on public.leaders, public.gallery_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.leaders, public.gallery_items, public.site_settings to authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, delete on public.inquiries to authenticated;
grant all on public.leaders, public.gallery_items, public.site_settings, public.inquiries to service_role;

alter table public.leaders enable row level security;
alter table public.gallery_items enable row level security;
alter table public.inquiries enable row level security;
alter table public.site_settings enable row level security;

create policy "public read" on public.leaders for select using (true);
create policy "admin insert" on public.leaders for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.leaders for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.leaders for delete to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "public read" on public.gallery_items for select using (true);
create policy "admin insert" on public.gallery_items for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.gallery_items for delete to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "public read" on public.site_settings for select using (true);
create policy "admin insert" on public.site_settings for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admin update" on public.site_settings for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "anyone submit" on public.inquiries for insert to anon, authenticated with check (length(name) between 1 and 100 and length(message) between 1 and 1000 and length(phone) <= 20);
create policy "admin read" on public.inquiries for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete" on public.inquiries for delete to authenticated using (public.has_role(auth.uid(),'admin'));

insert into public.leaders(name, role, sort) values
('JOHN MARK.C','Director',1),('ANANDAKUMAR.Y','Secretary',2),('SELVARANI.J','Treasurer',3),
('JAMES DURAIRAJ.M','Trustee',10),('JEYAKRISHNAN.M','Trustee',11),('PETER PAUL','Trustee',12),('DEKSHINA MOORTHY.P','Trustee',13);
insert into public.site_settings(key, value) values ('announcement','Volunteers welcome — join our weekend education & meal programs. Call +91 87541 40732.');

create policy "gallery public read" on storage.objects for select using (bucket_id = 'gallery');
create policy "gallery admin upload" on storage.objects for insert to authenticated with check (bucket_id = 'gallery' and public.has_role(auth.uid(),'admin'));
create policy "gallery admin delete" on storage.objects for delete to authenticated using (bucket_id = 'gallery' and public.has_role(auth.uid(),'admin'));CREATE TABLE public.volunteer_submissions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 full_name text NOT NULL CHECK (length(full_name) BETWEEN 1 AND 100),
 phone text NOT NULL CHECK (length(phone) BETWEEN 7 AND 20 AND phone ~ '^[+0-9 ()-]+$'),
 email text NOT NULL CHECK (length(email) BETWEEN 3 AND 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 city text NOT NULL CHECK (length(city) BETWEEN 1 AND 100),
 interest text NOT NULL CHECK (interest IN ('Teaching', 'Healthcare Support', 'Event Organizing', 'Elder Care')),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.volunteer_submissions TO authenticated;
GRANT ALL ON public.volunteer_submissions TO service_role;
ALTER TABLE public.volunteer_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin read volunteers" ON public.volunteer_submissions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admin delete volunteers" ON public.volunteer_submissions FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX volunteer_submissions_created_at_idx ON public.volunteer_submissions (created_at DESC);GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
GRANT INSERT ON public.inquiries TO anon, authenticated;
GRANT SELECT, DELETE ON public.inquiries TO authenticated;
GRANT ALL ON public.inquiries TO service_role;
CREATE POLICY "mission published photo read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'mission' AND (public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.site_settings s, jsonb_array_elements(CASE WHEN s.key = 'mission' THEN s.value::jsonb -> 'photos' ELSE '[]'::jsonb END) p WHERE s.key = 'mission' AND p ->> 'path' = name)));
CREATE POLICY "mission admin upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'mission' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "mission admin delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'mission' AND public.has_role(auth.uid(), 'admin'));CREATE POLICY "causes published photo read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'causes' AND (public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.site_settings s, jsonb_array_elements(CASE WHEN s.key = 'causes' THEN s.value::jsonb ELSE '[]'::jsonb END) p WHERE s.key = 'causes' AND p ->> 'imagePath' = name)));
CREATE POLICY "causes admin upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'causes' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "causes admin delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'causes' AND public.has_role(auth.uid(), 'admin'));CREATE POLICY "donation published qr read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'donation' AND (public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.site_settings s WHERE s.key = 'donation' AND (s.value::jsonb ->> 'qrPath') = name)));
CREATE POLICY "donation admin upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'donation' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "donation admin delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'donation' AND public.has_role(auth.uid(), 'admin'));DROP POLICY IF EXISTS "donation published qr read" ON storage.objects;
CREATE POLICY "donation published qr read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'donation' AND (public.has_role(auth.uid(), 'admin') OR EXISTS (SELECT 1 FROM public.site_settings s WHERE s.key = 'donation' AND (CASE WHEN s.key = 'donation' THEN s.value::jsonb ->> 'qrPath' ELSE NULL END) = name)));DROP POLICY IF EXISTS "donation published qr read" ON storage.objects;
CREATE POLICY "donation admin read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'donation' AND public.has_role(auth.uid(), 'admin'));DROP POLICY IF EXISTS "anyone register volunteer" ON public.volunteer_submissions;
CREATE POLICY "anyone register volunteer" ON public.volunteer_submissions
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    length(btrim(full_name)) BETWEEN 1 AND 100
    AND length(btrim(phone)) BETWEEN 7 AND 20
    AND phone ~ '^[+0-9 ()-]+$'
    AND length(email) BETWEEN 3 AND 255 AND position('@' in email) > 1
    AND length(btrim(city)) BETWEEN 1 AND 100
    AND interest IN ('Teaching', 'Healthcare Support', 'Event Organizing', 'Elder Care')
  );