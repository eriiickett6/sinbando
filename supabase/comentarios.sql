-- Sin Bando: cuentas y comentarios de las noticias.
-- Ejecutar UNA vez en Supabase > SQL Editor. Toda la escritura la hace el servidor con la clave de servicio,
-- después de pasar el filtro de moderación; desde fuera solo se pueden leer comentarios visibles.

create table if not exists perfiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  alias text not null unique check (alias ~ '^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ_.-]{3,30}$'),
  bloqueado boolean not null default false,
  creado timestamptz not null default now()
);

create table if not exists comentarios (
  id uuid primary key default gen_random_uuid(),
  noticia text not null check (noticia ~ '^[a-z0-9-]{3,100}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  alias text not null,
  texto text not null check (char_length(texto) between 2 and 1500),
  respuesta_a uuid references comentarios(id) on delete cascade,
  estado text not null default 'visible' check (estado in ('visible', 'retenido', 'borrado')),
  motivo text,
  denuncias int not null default 0,
  creado timestamptz not null default now()
);
create index if not exists comentarios_noticia on comentarios (noticia, creado);
create index if not exists comentarios_estado on comentarios (estado, creado desc);

create table if not exists denuncias (
  comentario_id uuid references comentarios(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (comentario_id, user_id)
);

alter table perfiles enable row level security;
alter table comentarios enable row level security;
alter table denuncias enable row level security;

drop policy if exists "comentarios visibles" on comentarios;
create policy "comentarios visibles" on comentarios for select using (estado = 'visible');
-- perfiles y denuncias: sin políticas = nadie de fuera puede leerlas ni escribirlas.

-- Suma una denuncia y retiene el comentario al llegar a 3, de una sola vez.
create or replace function denunciar_comentario(p_comentario uuid, p_usuario uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into denuncias (comentario_id, user_id) values (p_comentario, p_usuario) on conflict do nothing;
  if found then
    update comentarios set denuncias = denuncias + 1,
      estado = case when denuncias + 1 >= 3 and estado = 'visible' then 'retenido' else estado end,
      motivo = case when denuncias + 1 >= 3 and estado = 'visible' then 'Denunciado por 3 personas' else motivo end
    where id = p_comentario;
  end if;
end $$;
revoke all on function denunciar_comentario(uuid, uuid) from public, anon, authenticated;
