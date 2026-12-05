-- Sin Bando: esquema de base de datos para Supabase (Postgres)
-- Ejecutar en el editor SQL de Supabase. Lectura pública, escritura solo para editores autenticados.

create extension if not exists "pgcrypto";

-- Estados judiciales posibles. Un caso o una persona siempre tiene uno.
create type estado_judicial as enum (
  'condena_firme', 'condena_supremo', 'condena_recurrible', 'anulada_parcial',
  'pendiente_sentencia', 'pendiente_juicio', 'investigado', 'sancion_administrativa',
  'sobreseido', 'absuelto', 'archivado'
);

create type tipo_documento as enum ('sentencia', 'auto', 'boe', 'informe_tcu', 'nota_cgpj', 'estadistica', 'prensa');

create table partidos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,40}$'),
  nombre text not null,
  siglas text not null,
  nota text
);

create table personas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,80}$'),
  nombre text not null,
  foto_url text,
  foto_licencia text,
  -- Una foto sin licencia no se puede guardar
  constraint foto_con_licencia check (foto_url is null or foto_licencia is not null)
);

create table cargos (
  id uuid primary key default gen_random_uuid(),
  persona_id uuid not null references personas(id) on delete cascade,
  partido_id uuid references partidos(id),
  cargo text not null,
  institucion text not null,
  desde date,
  hasta date
);

create table documentos (
  id uuid primary key default gen_random_uuid(),
  tipo tipo_documento not null,
  titulo text not null,
  organismo text not null,
  fecha date,
  url text not null check (url ~ '^https://'),
  archivo_path text,          -- ruta en Supabase Storage
  sha256 text check (sha256 is null or sha256 ~ '^[a-f0-9]{64}$'),
  creado_en timestamptz not null default now()
);

create table casos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{2,80}$'),
  titulo text not null,
  entradilla text not null,
  relacion_partido text not null,
  estado estado_judicial not null,
  tribunal text not null,
  periodo text,
  defensa text not null,
  dinero_cifra text,
  dinero_explicacion text,
  video_url text check (video_url is null or video_url ~ '^https://www\.youtube-nocookie\.com/embed/'),
  publicado boolean not null default false,
  actualizado_en timestamptz not null default now()
);

create table caso_partido (
  caso_id uuid references casos(id) on delete cascade,
  partido_id uuid references partidos(id) on delete cascade,
  primary key (caso_id, partido_id)
);

-- Estado de cada persona en cada caso. Sin documento no hay estado.
create table caso_persona (
  id uuid primary key default gen_random_uuid(),
  caso_id uuid not null references casos(id) on delete cascade,
  persona_id uuid not null references personas(id) on delete cascade,
  papel text not null,
  estado estado_judicial not null,
  detalle text not null,
  fecha_estado date not null,
  documento_id uuid not null references documentos(id),
  unique (caso_id, persona_id)
);

create table hitos (
  id uuid primary key default gen_random_uuid(),
  caso_id uuid not null references casos(id) on delete cascade,
  fecha text not null check (fecha ~ '^\d{4}(-\d{2}(-\d{2})?)?$'),
  texto text not null,
  documento_id uuid references documentos(id)
);

create table caso_documento (
  caso_id uuid references casos(id) on delete cascade,
  documento_id uuid references documentos(id) on delete cascade,
  primary key (caso_id, documento_id)
);

create table ccaa_datos (
  id uuid primary key default gen_random_uuid(),
  ccaa_slug text not null,
  ccaa text not null,
  periodo text not null,                 -- p. ej. '2026T2'
  deuda_millones numeric,
  deuda_pct_pib numeric(5,2),
  gasto_por_habitante numeric,
  presidente_persona_id uuid references personas(id),
  partido_id uuid references partidos(id),
  documento_id uuid not null references documentos(id),
  unique (ccaa_slug, periodo)
);

-- Formulario público de rectificación
create table rectificaciones (
  id uuid primary key default gen_random_uuid(),
  caso_slug text,
  nombre text not null check (char_length(nombre) between 2 and 120),
  correo text not null check (char_length(correo) <= 200 and correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  representa text check (char_length(representa) <= 200),
  mensaje text not null check (char_length(mensaje) between 20 and 5000),
  enlace_prueba text check (enlace_prueba is null or enlace_prueba ~ '^https://'),
  ip_hash text,
  recibida_en timestamptz not null default now(),
  respuesta text,
  respondida_en timestamptz,
  cambio_aplicado boolean
);

-- Historial de cambios de estado (auditoría)
create table historial_estados (
  id bigint generated always as identity primary key,
  tabla text not null,
  fila_id uuid not null,
  estado_anterior estado_judicial,
  estado_nuevo estado_judicial,
  cambiado_por uuid default auth.uid(),
  cambiado_en timestamptz not null default now()
);

create or replace function registrar_cambio_estado() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.estado is distinct from old.estado then
    insert into historial_estados (tabla, fila_id, estado_anterior, estado_nuevo)
    values (tg_table_name, new.id, old.estado, new.estado);
  end if;
  return new;
end $$;

create trigger casos_historial after update on casos
  for each row execute function registrar_cambio_estado();
create trigger caso_persona_historial after update on caso_persona
  for each row execute function registrar_cambio_estado();

-- Editores: usuarios de Supabase Auth dados de alta a mano en esta tabla
create table editores (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function es_editor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from editores where user_id = auth.uid());
$$;

-- Row Level Security
alter table partidos enable row level security;
alter table personas enable row level security;
alter table cargos enable row level security;
alter table documentos enable row level security;
alter table casos enable row level security;
alter table caso_partido enable row level security;
alter table caso_persona enable row level security;
alter table hitos enable row level security;
alter table caso_documento enable row level security;
alter table ccaa_datos enable row level security;
alter table rectificaciones enable row level security;
alter table historial_estados enable row level security;
alter table editores enable row level security;

-- Lectura pública de datos publicados
create policy lectura_publica on partidos for select using (true);
create policy lectura_publica on personas for select using (true);
create policy lectura_publica on cargos for select using (true);
create policy lectura_publica on documentos for select using (true);
create policy lectura_publica on casos for select using (publicado or es_editor());
create policy lectura_publica on caso_partido for select using (true);
create policy lectura_publica on caso_persona for select using (true);
create policy lectura_publica on hitos for select using (true);
create policy lectura_publica on caso_documento for select using (true);
create policy lectura_publica on ccaa_datos for select using (true);

-- Escritura solo editores
create policy escritura_editores on partidos for all using (es_editor()) with check (es_editor());
create policy escritura_editores on personas for all using (es_editor()) with check (es_editor());
create policy escritura_editores on cargos for all using (es_editor()) with check (es_editor());
create policy escritura_editores on documentos for all using (es_editor()) with check (es_editor());
create policy escritura_editores on casos for all using (es_editor()) with check (es_editor());
create policy escritura_editores on caso_partido for all using (es_editor()) with check (es_editor());
create policy escritura_editores on caso_persona for all using (es_editor()) with check (es_editor());
create policy escritura_editores on hitos for all using (es_editor()) with check (es_editor());
create policy escritura_editores on caso_documento for all using (es_editor()) with check (es_editor());
create policy escritura_editores on ccaa_datos for all using (es_editor()) with check (es_editor());

-- Rectificaciones: cualquiera puede enviar, nadie anónimo puede leer
create policy enviar_rectificacion on rectificaciones for insert to anon, authenticated
  with check (respuesta is null and respondida_en is null and cambio_aplicado is null);
create policy gestionar_rectificaciones on rectificaciones for all to authenticated
  using (es_editor()) with check (es_editor());

create policy ver_historial on historial_estados for select using (es_editor());
create policy ver_editores on editores for select using (es_editor());

-- Permisos de columna: el rol anónimo solo puede insertar estos campos
revoke insert on rectificaciones from anon;
grant insert (caso_slug, nombre, correo, representa, mensaje, enlace_prueba, ip_hash) on rectificaciones to anon;
