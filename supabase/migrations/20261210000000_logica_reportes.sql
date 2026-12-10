-- Esquema adicional para los flujos de reportes y solicitudes de devolución.
-- La tabla reportes_objetos existente conserva sus columnas actuales.

alter table public.reportes_objetos
  add column if not exists estado text not null default 'activo';

alter table public.reportes_objetos enable row level security;

drop policy if exists "reportes_publicos_lectura" on public.reportes_objetos;
create policy "reportes_publicos_lectura"
  on public.reportes_objetos for select
  to anon, authenticated
  using (estado = 'activo' or usuario_id = (select auth.uid()));

drop policy if exists "reportes_usuario_inserta" on public.reportes_objetos;
create policy "reportes_usuario_inserta"
  on public.reportes_objetos for insert
  to authenticated
  with check (usuario_id = (select auth.uid()));

create table if not exists public.solicitudes_reclamo (
  id uuid primary key default gen_random_uuid(),
  reporte_id uuid not null references public.reportes_objetos(id) on delete cascade,
  usuario_id uuid not null references auth.users(id) on delete cascade,
  mensaje text not null check (char_length(btrim(mensaje)) between 10 and 500),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada')),
  creado_en timestamptz not null default now(),
  constraint una_solicitud_por_usuario unique (reporte_id, usuario_id)
);

alter table public.solicitudes_reclamo enable row level security;

drop policy if exists "reclamos_crear_propios" on public.solicitudes_reclamo;
create policy "reclamos_crear_propios"
  on public.solicitudes_reclamo for insert
  to authenticated
  with check (
    usuario_id = (select auth.uid())
    and exists (
      select 1 from public.reportes_objetos r
      where r.id = reporte_id and r.tipo = 'encontrado'
        and r.usuario_id <> (select auth.uid()) and r.estado = 'activo'
    )
  );

drop policy if exists "reclamos_ver_participantes" on public.solicitudes_reclamo;
create policy "reclamos_ver_participantes"
  on public.solicitudes_reclamo for select
  to authenticated
  using (
    usuario_id = (select auth.uid())
    or exists (
      select 1 from public.reportes_objetos r
      where r.id = reporte_id and r.usuario_id = (select auth.uid())
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reportes-objetos', 'reportes-objetos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- La lectura pública permite mostrar fotos de reportes publicados.
drop policy if exists "fotos_reportes_lectura_publica" on storage.objects;
create policy "fotos_reportes_lectura_publica"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'reportes-objetos');

drop policy if exists "fotos_reportes_subir_propias" on storage.objects;
create policy "fotos_reportes_subir_propias"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'reportes-objetos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "fotos_reportes_borrar_propias" on storage.objects;
create policy "fotos_reportes_borrar_propias"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'reportes-objetos' and (storage.foldername(name))[1] = (select auth.uid())::text);
