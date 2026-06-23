create extension if not exists pgcrypto;

create table if not exists public.justificaciones (
  id uuid primary key default gen_random_uuid(),
  dni text not null check (dni ~ '^[0-9]{8}$'),
  nombre_completo text not null,
  fecha_inasistencia date not null,
  motivo text not null check (motivo in ('Salud', 'Personal', 'Familiar', 'Otro')),
  descripcion text not null check (char_length(descripcion) <= 300),
  documento_nombre text not null,
  documento_path text not null unique,
  documento_url text not null,
  documento_tipo text not null,
  created_at timestamptz not null default now()
);

alter table public.justificaciones enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'justificaciones'
      and policyname = 'Allow anonymous insert justificaciones'
  ) then
    create policy "Allow anonymous insert justificaciones"
    on public.justificaciones
    for insert
    to anon
    with check (true);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'justificaciones'
      and policyname = 'Allow anonymous read justificaciones'
  ) then
    create policy "Allow anonymous read justificaciones"
    on public.justificaciones
    for select
    to anon
    using (true);
  end if;
end $$;

insert into storage.buckets (id, name, public)
values ('justificaciones-documentos', 'justificaciones-documentos', true)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Allow anonymous upload justificaciones docs'
  ) then
    create policy "Allow anonymous upload justificaciones docs"
    on storage.objects
    for insert
    to anon
    with check (bucket_id = 'justificaciones-documentos');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Allow anonymous read justificaciones docs'
  ) then
    create policy "Allow anonymous read justificaciones docs"
    on storage.objects
    for select
    to anon
    using (bucket_id = 'justificaciones-documentos');
  end if;
end $$;
