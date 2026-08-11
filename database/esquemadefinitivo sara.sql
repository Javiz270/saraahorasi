-- =========================================================
-- LEARNING COMMONS - Sistema de Biblioteca Universitaria
-- Ejecutar completo en Supabase -> SQL Editor
-- =========================================================

-- =========================================================
-- 1. TABLAS
-- =========================================================

-- Perfiles (extiende auth.users)
create table if not exists perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  matricula text unique check (matricula ~ '^[0-9]{4}$'), -- null = pendiente de completar (ej. login por Google)
  nombre text not null,
  carrera text,
  grado text,
  grupo text,
  idioma text check (idioma in ('inglés','francés','japonés','alemán')),
  rol text not null default 'estudiante' check (rol in ('estudiante','bibliotecaria','admin')),
  datos_opcionales_solicitados boolean not null default false, -- ya se le pidio carrera/grado/grupo/idioma una vez
  creado_en timestamptz default now()
);

create index if not exists idx_perfiles_matricula on perfiles(matricula);

-- Espacios: cubículos, salones de idioma, sala de conferencias, computadoras
create table if not exists espacios (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('cubiculo','salon_idioma','sala_conferencia','computadora')),
  nombre text not null,           -- "América", "Japonés", "Sala de Conferencias", "PC-01"
  numero int,                     -- solo computadoras: 1-28
  capacidad int default 1,
  activo boolean default true
);

-- Ocupaciones (walk-in): cubre cubículos, salones, sala de conferencias y computadoras
create table if not exists ocupaciones (
  id uuid primary key default gen_random_uuid(),
  espacio_id uuid not null references espacios(id) on delete cascade,
  estudiante_id uuid not null references perfiles(id) on delete cascade,
  bibliotecaria_id uuid references perfiles(id) on delete cascade,
  servicio text,                  -- ej. "Estudio en grupo", "Práctica de idioma"
  idioma text check (idioma in ('inglés','francés','japonés','alemán')),
  hora_inicio timestamptz not null default now(),
  hora_fin timestamptz             -- null = sigue ocupado
);

create index if not exists idx_ocupaciones_espacio on ocupaciones(espacio_id);
create index if not exists idx_ocupaciones_hora_inicio on ocupaciones(hora_inicio);

-- Uso de áreas comunes (sala de espera/relax + zona de silencio, unificadas)
create table if not exists areas_comunes_uso (
  id uuid primary key default gen_random_uuid(),
  estudiante_id uuid not null references perfiles(id) on delete cascade,
  bibliotecaria_id uuid references perfiles(id) on delete cascade,
  hora_entrada timestamptz not null default now(),
  hora_salida timestamptz          -- null = sigue dentro
);

create unique index if not exists uidx_area_comun_dentro
  on areas_comunes_uso(estudiante_id) where hora_salida is null;

-- Libros (info local; se completa buscando en Google Books API)
create table if not exists libros (
  id uuid primary key default gen_random_uuid(),
  isbn text unique,
  google_books_id text,
  titulo text not null,
  autor text,
  portada_url text,
  copias_totales int not null default 1,
  copias_disponibles int not null default 1,
  creado_en timestamptz default now()
);

create index if not exists idx_libros_isbn on libros(isbn);

-- Préstamos de libros
create table if not exists prestamos (
  id uuid primary key default gen_random_uuid(),
  libro_id uuid not null references libros(id) on delete cascade,
  estudiante_id uuid not null references perfiles(id) on delete cascade,
  bibliotecaria_id uuid references perfiles(id) on delete cascade,
  fecha_prestamo date not null default current_date,
  fecha_limite date not null default (current_date + 15),
  fecha_devolucion date,           -- null = activo
  estado text not null default 'activo' check (estado in ('activo','devuelto','atrasado')),
  creado_en timestamptz default now()
);

create index if not exists idx_prestamos_fecha on prestamos(fecha_prestamo);
create index if not exists idx_prestamos_estudiante on prestamos(estudiante_id);

-- FAQs para la sección "Dudas"
create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  pregunta text not null,
  respuesta text not null,
  orden int default 0
);

-- =========================================================
-- 2. TRIGGERS
-- =========================================================

-- 2.1 Crear perfil automáticamente al registrarse (email/pass o Google)
create or replace function crear_perfil_nuevo_usuario()
returns trigger as $$
begin
  insert into public.perfiles (id, email, matricula, nombre, rol)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'matricula', -- null si no vino (ej. Google) -> se completa despues
    coalesce(
      new.raw_user_meta_data->>'nombre',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    ),
    'estudiante'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function crear_perfil_nuevo_usuario();

-- 2.2 Descontar/regresar copias de libros al prestar/devolver
create or replace function ajustar_copias_libro()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    update libros set copias_disponibles = copias_disponibles - 1 where id = new.libro_id;
  elsif (tg_op = 'UPDATE') and (old.fecha_devolucion is null) and (new.fecha_devolucion is not null) then
    update libros set copias_disponibles = copias_disponibles + 1 where id = new.libro_id;
    new.estado := 'devuelto';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_prestamo_insert on prestamos;
create trigger trg_prestamo_insert
  before insert on prestamos
  for each row execute function ajustar_copias_libro();

drop trigger if exists trg_prestamo_devolucion on prestamos;
create trigger trg_prestamo_devolucion
  before update on prestamos
  for each row execute function ajustar_copias_libro();

-- 2.3 Limita cuantas ocupaciones activas puede tener un espacio.
--     sala_conferencia: hasta su "capacidad" concurrentes (varios grupos a la vez).
--     salon_idioma: sin tope, solo se cuenta cuantos estudiantes hay dentro.
--     cubiculo / computadora: 1 a la vez (como antes, era el indice unico).
create or replace function limitar_capacidad_ocupacion()
returns trigger as $$
declare
  tipo_espacio text;
  cap int;
  activos int;
begin
  select tipo, capacidad into tipo_espacio, cap from espacios where id = new.espacio_id;
  select count(*) into activos from ocupaciones
    where espacio_id = new.espacio_id and hora_fin is null;

  if tipo_espacio = 'sala_conferencia' then
    if activos >= cap then
      raise exception 'La sala de conferencias está llena';
    end if;
  elsif tipo_espacio = 'salon_idioma' then
    null; -- sin limite, cualquier cantidad de estudiantes puede practicar a la vez
  else
    if activos >= 1 then
      raise exception 'Ese espacio ya está ocupado';
    end if;
  end if;

  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_limitar_capacidad_ocupacion on ocupaciones;
create trigger trg_limitar_capacidad_ocupacion
  before insert on ocupaciones
  for each row execute function limitar_capacidad_ocupacion();

-- 2.4 Limita el área de uso común a 50 estudiantes dentro a la vez.
create or replace function limitar_capacidad_area_comun()
returns trigger as $$
declare
  activos int;
begin
  select count(*) into activos from areas_comunes_uso where hora_salida is null;
  if activos >= 50 then
    raise exception 'El área de uso común está llena';
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_limitar_capacidad_area_comun on areas_comunes_uso;
create trigger trg_limitar_capacidad_area_comun
  before insert on areas_comunes_uso
  for each row execute function limitar_capacidad_area_comun();

-- =========================================================
-- 3. VISTAS
-- =========================================================

-- Espacios disponibles / ocupados en este momento.
-- "ocupados"/"libres" soportan multi-ocupación (ej. sala_conferencia); para
-- cubiculo/salon_idioma/computadora, ocupados solo puede ser 0 o 1.
-- drop+create (no "or replace") porque cambia el orden/nombre de columnas.
drop view if exists vista_espacios_disponibles;
create view vista_espacios_disponibles as
select
  e.id, e.tipo, e.nombre, e.numero, e.capacidad,
  coalesce(o.activos, 0) as ocupados,
  (e.capacidad - coalesce(o.activos, 0)) as libres,
  (coalesce(o.activos, 0) < e.capacidad) as disponible
from espacios e
left join (
  select espacio_id, count(*) as activos
  from ocupaciones
  where hora_fin is null
  group by espacio_id
) o on o.espacio_id = e.id
where e.activo = true;

-- Bitácora del día (todo lo que pasó hoy)
create or replace view vista_bitacora_hoy as
select 'espacio' as tipo_evento, o.id, p.matricula, p.nombre, e.nombre as detalle,
       o.hora_inicio as hora, o.hora_fin
from ocupaciones o
join perfiles p on p.id = o.estudiante_id
join espacios e on e.id = o.espacio_id
where o.hora_inicio::date = current_date
union all
select 'area_comun', a.id, p.matricula, p.nombre, 'Área común',
       a.hora_entrada, a.hora_salida
from areas_comunes_uso a
join perfiles p on p.id = a.estudiante_id
where a.hora_entrada::date = current_date
union all
select 'libro', pr.id, p.matricula, p.nombre, l.titulo,
       pr.creado_en, pr.fecha_devolucion::timestamptz
from prestamos pr
join perfiles p on p.id = pr.estudiante_id
join libros l on l.id = pr.libro_id
where pr.fecha_prestamo = current_date;

-- Historial de uso por estudiante (para su panel personal)
create or replace view vista_historial_estudiante as
select
  p.id as estudiante_id,
  p.matricula,
  (select count(*) from ocupaciones o where o.estudiante_id = p.id) as veces_espacios,
  (select count(*) from areas_comunes_uso a where a.estudiante_id = p.id) as veces_areas_comunes,
  (select count(*) from prestamos pr where pr.estudiante_id = p.id and pr.estado = 'activo') as libros_activos,
  (select count(*) from prestamos pr where pr.estudiante_id = p.id and pr.estado = 'devuelto') as libros_devueltos,
  (select count(*) from prestamos pr where pr.estudiante_id = p.id and pr.estado = 'atrasado') as libros_atrasados
from perfiles p;

-- =========================================================
-- 4. ROW LEVEL SECURITY (básico)
-- =========================================================
alter table perfiles enable row level security;
alter table espacios enable row level security;
alter table ocupaciones enable row level security;
alter table areas_comunes_uso enable row level security;
alter table libros enable row level security;
alter table prestamos enable row level security;
alter table faqs enable row level security;

-- Helper "es bibliotecaria o admin" para usar en las políticas de abajo.
-- IMPORTANTE: tiene que ser security definer. Si una política de "perfiles"
-- hiciera "exists (select 1 from perfiles ...)" directamente, Postgres
-- detecta recursión infinita (la política se dispara a sí misma) y todas
-- las lecturas de perfiles truenan con el error 42P17. Al ser security
-- definer, esta función corre sin volver a pasar por RLS.
create or replace function es_staff()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from perfiles where id = auth.uid() and rol in ('bibliotecaria', 'admin')
  );
$$;

-- lectura pública (landing, catálogo, faqs, espacios)
create policy "espacios publicos" on espacios for select using (true);
create policy "libros publicos" on libros for select using (true);
create policy "faqs publicas" on faqs for select using (true);

-- perfiles: cada quien ve el suyo; bibliotecaria/admin ven todos
create policy "ver perfiles" on perfiles for select using (
  auth.uid() = id or es_staff()
);
-- auth.uid() es null cuando el trigger crea el perfil al registrarse (no hay
-- sesion de usuario en ese momento), por eso tambien se permite ese caso.
create policy "crear propio perfil" on perfiles for insert with check (
  auth.uid() = id or auth.uid() is null
);
create policy "editar perfiles staff" on perfiles for update using (
  auth.uid() = id or es_staff()
);

-- ocupaciones: estudiante ve las suyas; staff ve/crea/edita todas
create policy "ver ocupaciones" on ocupaciones for select using (
  auth.uid() = estudiante_id or es_staff()
);
create policy "staff crea ocupaciones" on ocupaciones for insert with check (es_staff());
create policy "staff libera ocupaciones" on ocupaciones for update using (es_staff());

-- áreas comunes: mismo patrón
create policy "ver areas comunes" on areas_comunes_uso for select using (
  auth.uid() = estudiante_id or es_staff()
);
create policy "staff crea areas comunes" on areas_comunes_uso for insert with check (es_staff());
create policy "staff cierra areas comunes" on areas_comunes_uso for update using (es_staff());

-- préstamos: estudiante ve los suyos; staff ve/crea/edita todos
create policy "ver prestamos" on prestamos for select using (
  auth.uid() = estudiante_id or es_staff()
);
create policy "staff crea prestamos" on prestamos for insert with check (es_staff());
create policy "staff actualiza prestamos" on prestamos for update using (es_staff());

-- libros/espacios: solo staff inserta/edita
create policy "staff administra libros" on libros for insert with check (es_staff());
create policy "staff edita libros" on libros for update using (es_staff());

-- =========================================================
-- 5. SEEDS (espacios + datos de ejemplo)
-- =========================================================

-- 5 cubículos (continentes)
insert into espacios (tipo, nombre, capacidad) values
  ('cubiculo','América', 4),
  ('cubiculo','África', 4),
  ('cubiculo','Asia', 4),
  ('cubiculo','Europa', 4),
  ('cubiculo','Oceanía', 4)
on conflict do nothing;

-- 2 salones de idiomas
insert into espacios (tipo, nombre, capacidad) values
  ('salon_idioma','Japonés', 6),
  ('salon_idioma','Alemán', 6)
on conflict do nothing;

-- Sala de conferencias (25 cupos concurrentes)
insert into espacios (tipo, nombre, capacidad) values
  ('sala_conferencia','Sala de Conferencias', 25)
on conflict do nothing;

update espacios set capacidad = 25 where tipo = 'sala_conferencia';

-- 28 computadoras
insert into espacios (tipo, nombre, numero, capacidad)
select 'computadora', 'PC-' || lpad(n::text, 2, '0'), n, 1
from generate_series(1, 28) as n
on conflict do nothing;

-- FAQs de ejemplo
insert into faqs (pregunta, respuesta, orden) values
  ('¿Cuántos libros puedo pedir prestado?', 'Hasta 3 libros a la vez por 15 días.', 1),
  ('¿Cómo uso un cubículo?', 'Acércate con la bibliotecaria, ella lo reserva a tu nombre.', 2),
  ('¿Qué pasa si entrego tarde un libro?', 'Se marca como atrasado hasta que lo regularices.', 3)
on conflict do nothing;

-- NOTA IMPORTANTE sobre usuarios de prueba:
-- Los estudiantes/bibliotecaria/admin de prueba NO se crean con INSERT
-- directo a "perfiles", porque perfiles.id debe existir primero en
-- auth.users (constraint de la FK). Créalos así:
--
-- 1. Ve a Supabase -> Authentication -> Users -> Add user
--    (dale email + password a cada uno: 2-3 estudiantes, 1 bibliotecaria, 1 admin)
--    El trigger de arriba crea automáticamente su fila en "perfiles"
--    con matrícula '0000' y rol 'estudiante' por default.
--
-- 2. Luego actualiza cada uno con UPDATE, por ejemplo:
--
-- update perfiles set matricula = '1001', nombre = 'Ana Torres',
--   carrera = 'Ing. en Sistemas', grado = '5to', grupo = 'A', idioma = 'inglés'
--   where email = 'ana.test@uni.edu';
--
-- update perfiles set matricula = '1002', nombre = 'Luis Pérez',
--   carrera = 'Arquitectura', grado = '3ro', grupo = 'B', idioma = 'francés'
--   where email = 'luis.test@uni.edu';
--
-- update perfiles set rol = 'bibliotecaria', matricula = '9001',
--   nombre = 'Bibliotecaria Demo' where email = 'biblio@uni.edu';
--
-- update perfiles set rol = 'admin', matricula = '9000',
--   nombre = 'Admin Demo' where email = 'admin@uni.edu';
