-- Sin Bando: opiniones, foro y boletín. Ejecutar UNA vez en Supabase > SQL Editor, después de comentarios.sql.
-- Igual que los comentarios: escribe solo el servidor (clave de servicio) tras moderar; desde fuera no se escribe nada.

-- Opinión de cada usuario sobre cada cosa de la web (un voto por persona y cosa; puede cambiarlo).
create table if not exists opiniones (
  clave text not null check (clave ~ '^[a-z0-9-]{3,100}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  voto text not null check (voto in ('a_favor', 'en_contra', 'neutral')),
  creado timestamptz not null default now(),
  primary key (clave, user_id)
);
create index if not exists opiniones_clave on opiniones (clave);

-- Recuento de una cosa, sin exponer quién votó qué.
create or replace view opiniones_recuento with (security_invoker = true) as
  select clave, voto, count(*)::int as total from opiniones group by clave, voto;

-- Temas del foro. Las respuestas van en la tabla comentarios con la clave foro-<id>.
create table if not exists foro_hilos (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,
  titulo text not null check (char_length(titulo) between 10 and 140),
  texto text not null check (char_length(texto) between 20 and 5000),
  user_id uuid not null references auth.users(id) on delete cascade,
  alias text not null,
  estado text not null default 'visible' check (estado in ('visible', 'retenido', 'borrado')),
  motivo text,
  fijado boolean not null default false,
  respuestas int not null default 0,
  ultima timestamptz not null default now(),
  creado timestamptz not null default now()
);
create index if not exists foro_hilos_lista on foro_hilos (estado, categoria, ultima desc);

create or replace function foro_sumar_respuesta(p_hilo uuid)
returns void language sql security definer set search_path = public as $$
  update foro_hilos set respuestas = respuestas + 1, ultima = now() where id = p_hilo;
$$;
revoke all on function foro_sumar_respuesta(uuid) from public, anon, authenticated;

-- Boletín semanal.
create table if not exists boletin (
  email text primary key check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  confirmado boolean not null default false,
  creado timestamptz not null default now()
);

alter table opiniones enable row level security;
alter table foro_hilos enable row level security;
alter table boletin enable row level security;
-- Sin políticas: nadie de fuera puede leer ni escribir; la web lo hace desde el servidor.
