-- Ranking de los juegos del día. Aplicado en el proyecto hullsxudwdqwbyvwgmqg (migraciones «juegos», «cuentas», «nombre_y_foto» y «sin_apodos»):
-- este archivo es cómo queda todo, para crearlo de cero.
--
-- Para figurar hay que iniciar sesión con Google o con X (Supabase Auth). Mirar los rankings puede cualquiera.
-- Nadie lee ni escribe las tablas directo (RLS sin políticas y sin permisos): las páginas llaman a estas funciones,
--   mi_perfil()                      cómo se ve la cuenta, y si ya aceptó que se vea           (con sesión)
--   mostrar_cuenta()                 acepta, y actualiza el nombre y la foto                   (con sesión)
--   enviar(juego, dia, detalle)      guarda el resultado, uno por día y juego, y da el puesto  (con sesión)
--   borrar_cuenta()                  borra la cuenta con su nombre, su foto y sus resultados   (con sesión)
--   ranking_dia(juego, dia)          el del día: los 100 primeros y tu fila
--   ranking_semana(juego)            de lunes a domingo; sin juego, suma los cuatro
--   resumen_dia(juego, dia)          cuántos jugaron y cómo les fue
--
-- El servidor no conoce las respuestas (son públicas, están en datos/): recibe cómo salió la partida, revisa que
-- sea posible y calcula él los puntos. Cada juego da de 0 a 10 por día, para que pesen lo mismo en la semana.

create table public.jugadores (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users on delete cascade,
  apodo text not null check (char_length(apodo) between 2 and 20),  -- cómo se lo ve: sale de la cuenta (como_se_ve), no se elige. Puede repetirse
  foto text,
  acepto boolean not null default false,  -- que se vean su nombre y su foto. En falso, los que entraron cuando se elegía un apodo
  oculto boolean not null default false,  -- lo marca quien administra: se ve «Hincha», sin foto
  created_at timestamptz not null default now()
);

create table public.resultados (
  id bigint generated always as identity primary key,
  jugador_id bigint not null references public.jugadores on delete cascade,
  juego text not null check (juego in ('quien', 'anio', 'grilla', 'copa')),
  dia date not null,
  puntos smallint not null check (puntos between 0 and 10),
  marca int not null,                -- ordena el ranking del día: más es mejor
  detalle jsonb not null,            -- lo que muestra el ranking del día
  created_at timestamptz not null default now(),
  unique (jugador_id, juego, dia)
);
create index resultados_dia on public.resultados (dia, juego, marca desc, created_at);

alter table public.jugadores enable row level security;
alter table public.resultados enable row level security;
revoke all on public.jugadores, public.resultados from public, anon, authenticated;

-- ---------- internas ----------
create function public.hoy_ar() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Argentina/Buenos_Aires')::date
$$;

create function public.llano(p text) returns text language sql immutable set search_path = '' as $$  -- sin acentos, mayúsculas ni signos
  select regexp_replace(lower(translate(p, 'áéíóúüÁÉÍÓÚÜÑ', 'aeiouuaeiouuñ')), '[^a-z0-9ñ]', '', 'g')
$$;

-- El nombre y la foto que ven los demás. Salen de lo que mandó Google o X al entrar (auth.identities), no de user_metadata,
-- que cada uno puede editar. De X, «@usuario»; de Google, «Juan P.». Si tiene las dos, la última con la que entró.
create function public.como_se_ve(p_user uuid, out apodo text, out foto text) language plpgsql stable security definer set search_path = '' as $$
declare i record; n text; partes text[];
begin
  select x.provider, x.identity_data as d into i from auth.identities x
    where x.user_id = p_user and x.provider in ('google', 'x') order by x.last_sign_in_at desc nulls last limit 1;
  if i.provider = 'x' then
    n := coalesce(i.d ->> 'user_name', i.d ->> 'preferred_username');
    if n ~ '^[A-Za-z0-9_]{1,15}$' then apodo := '@' || n; end if;
  else
    n := btrim(regexp_replace(regexp_replace(coalesce(i.d ->> 'full_name', i.d ->> 'name', ''), '[^[:alpha:] ''-]', '', 'g'), '\s+', ' ', 'g'));
    partes := string_to_array(n, ' ');
    apodo := left(partes[1], 16) || case when cardinality(partes) > 1 then ' ' || upper(left(partes[cardinality(partes)], 1)) || '.' else '' end;
  end if;
  foto := replace(i.d ->> 'avatar_url', '_normal.', '_bigger.');
  if foto !~ '^https://(lh[0-9]+\.googleusercontent\.com|pbs\.twimg\.com)/[^\s"<>]+$' or char_length(foto) > 500 then foto := null; end if;
  -- los números que imitan letras cuentan como letras
  if coalesce(char_length(apodo), 0) < 2 or translate(public.llano(apodo), '013457', 'oieast') ~ '(puto|puta|trolo|pelotud|boludo|forro|conchud|concha|pija|verga|mierda|hdp|hijodeputa|nazi|hitler|sorete|mogolic|retrasad|chupala|cagon)'
    or exists (select 1 from public.jugadores j where j.user_id = p_user and j.oculto) then apodo := 'Hincha'; foto := null; end if;
end $$;

create function public.entero(p jsonb, k text, desde int, hasta int) returns int language plpgsql immutable set search_path = '' as $$
declare n numeric;
begin
  if jsonb_typeof(p -> k) is distinct from 'number' then raise exception 'resultado invalido'; end if;
  n := (p ->> k)::numeric;
  if n <> trunc(n) or n < desde or n > hasta then raise exception 'resultado invalido'; end if;
  return n::int;
end $$;

-- revisa el resultado, calcula puntos y marca, y se queda sólo con los datos que conoce
create function public.calificar(p_juego text, p jsonb, out puntos int, out marca int, out detalle jsonb)
language plpgsql immutable set search_path = '' as $$
declare a int; b int; c int; n int := 0; total int := 0; camino text;
begin
  if p_juego = 'quien' then      -- {intentos: 1 a 6, ok}: 10, 8, 6, 4, 3 y 2 puntos según el intento
    a := public.entero(p, 'intentos', 1, 6);
    if jsonb_typeof(p -> 'ok') is distinct from 'boolean' then raise exception 'resultado invalido'; end if;
    if not (p ->> 'ok')::boolean and a <> 6 then raise exception 'resultado invalido'; end if;
    puntos := case when (p ->> 'ok')::boolean then (array[10, 8, 6, 4, 3, 2])[a] else 0 end;
    marca := case when (p ->> 'ok')::boolean then 7 - a else 0 end;
    detalle := jsonb_build_object('intentos', a, 'ok', p -> 'ok');

  elsif p_juego = 'anio' then    -- {era, anio}, o anio null si se acabó el tiempo: 10 justo; 7, 5, 3, 1 y 1 si erró por 1 a 5
    a := public.entero(p, 'era', 1908, 2100);
    if jsonb_typeof(p -> 'anio') = 'null' then
      puntos := 0; marca := 0;
    else
      b := abs(a - public.entero(p, 'anio', 1908, 2100));
      puntos := case when b > 5 then 0 else (array[10, 7, 5, 3, 1, 1])[b + 1] end;
      marca := 200 - b;
    end if;
    detalle := jsonb_build_object('era', a, 'anio', p -> 'anio');

  elsif p_juego = 'grilla' then  -- {celdas: nueve números, 0 si quedó vacía, errores}: un punto por casillero y uno más si está completa
    b := public.entero(p, 'errores', 0, 9);
    if jsonb_typeof(p -> 'celdas') is distinct from 'array' or jsonb_array_length(p -> 'celdas') <> 9 then raise exception 'resultado invalido'; end if;
    if exists (select 1 from jsonb_array_elements(p -> 'celdas') x where x not in ('0', '6', '12', '20', '30')) then raise exception 'resultado invalido'; end if;
    for c in select x::int from jsonb_array_elements_text(p -> 'celdas') x loop
      total := total + c; n := n + (c > 0)::int;
    end loop;
    if n + b > 9 then raise exception 'resultado invalido'; end if;
    if n = 9 then total := total + 30; end if;
    puntos := n + (n = 9)::int;
    marca := total * 10 + n;
    detalle := jsonb_build_object('celdas', p -> 'celdas', 'errores', b, 'llenos', n, 'total', total);

  elsif p_juego = 'copa' then    -- {camino, media}: una letra por partido, G ganado, P ganado por penales, X perdido
    a := public.entero(p, 'media', 50, 99);
    camino := p ->> 'camino';
    if camino is null or camino !~ '^([GP]{5}|[GP]{0,4}X)$' then raise exception 'resultado invalido'; end if;
    n := char_length(replace(camino, 'X', ''));
    puntos := (array[1, 2, 3, 5, 7, 10])[n + 1];
    marca := n * 100 + a;
    detalle := jsonb_build_object('camino', camino, 'media', a, 'llega', n);

  else raise exception 'juego invalido';
  end if;
end $$;

-- ---------- las que usan las páginas ----------
-- la cuenta de quien llama. Sólo valen las de Google y X: una creada con mail no entra al ranking.
create function public.cuenta() returns uuid language plpgsql stable security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists (select 1 from auth.identities i where i.user_id = u and i.provider in ('google', 'x')) then raise exception 'sin sesion'; end if;
  return u;
end $$;

create function public.mi_perfil() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('apodo', v.apodo, 'foto', v.foto, 'acepto', coalesce((select j.acepto from public.jugadores j where j.user_id = c.u), false))
  from (select public.cuenta() as u) c, lateral public.como_se_ve(c.u) v
$$;

create function public.mostrar_cuenta() returns json language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.cuenta(); v record;
begin
  select * into v from public.como_se_ve(u);
  insert into public.jugadores as j (user_id, apodo, foto, acepto) values (u, v.apodo, v.foto, true)
    on conflict (user_id) do update set apodo = excluded.apodo, foto = excluded.foto, acepto = true;
  return json_build_object('apodo', v.apodo, 'foto', v.foto, 'acepto', true);
end $$;

create function public.enviar(p_juego text, p_dia date, p_detalle jsonb) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.cuenta(); v_jugador bigint; c record;
begin
  select id into v_jugador from public.jugadores where user_id = u;
  if v_jugador is null then raise exception 'sin apodo'; end if;
  perform 1 from public.jugadores where id = v_jugador for no key update;  -- dos resultados juntos de la misma persona van en fila
  -- se acepta también el de ayer, por las partidas que cruzan la medianoche
  if p_dia is null or p_dia > public.hoy_ar() or p_dia < public.hoy_ar() - 1 then raise exception 'dia invalido'; end if;
  select * into c from public.calificar(p_juego, p_detalle);
  insert into public.resultados (jugador_id, juego, dia, puntos, marca, detalle)
  values (v_jugador, p_juego, p_dia, c.puntos, c.marca, c.detalle)
  on conflict (jugador_id, juego, dia) do nothing;
  -- con los cuatro del día, un sobre para el álbum (premiar y premios están en album.sql)
  if (select count(*) from public.resultados x where x.jugador_id = v_jugador and x.dia = p_dia) = 4 then
    perform public.premiar(v_jugador, 'juegos', p_dia::text);
  end if;
  return (
    select json_build_object('puesto', r.puesto, 'total', r.total, 'puntos', r.puntos,
      'sobre', exists (select 1 from public.premios p where p.jugador_id = v_jugador and p.motivo = 'juegos' and p.clave = p_dia::text))
    from (select x.jugador_id, x.puntos, rank() over (order by x.marca desc, x.created_at) as puesto, count(*) over () as total
          from public.resultados x where x.juego = p_juego and x.dia = p_dia) r
    where r.jugador_id = v_jugador);
end $$;

-- borra al usuario de Supabase Auth; el apodo y los resultados se van con él
create function public.borrar_cuenta() returns void language plpgsql volatile security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin sesion'; end if;
  delete from auth.users where id = auth.uid();
end $$;

create function public.ranking_dia(p_juego text, p_dia date)
returns table (puesto bigint, apodo text, foto text, puntos smallint, detalle jsonb, yo boolean)
language sql stable security definer set search_path = '' as $$
  with r as (
    select rank() over (order by x.marca desc, x.created_at) as puesto, j.apodo, j.foto, x.puntos, x.detalle, coalesce(j.user_id = auth.uid(), false) as yo
    from public.resultados x join public.jugadores j on j.id = x.jugador_id
    where x.juego = p_juego and x.dia = p_dia
  )
  select * from r where r.puesto <= 100 or r.yo order by r.puesto
$$;

create function public.ranking_semana(p_juego text default null)
returns table (puesto bigint, apodo text, foto text, puntos bigint, dias bigint, quien bigint, anio bigint, grilla bigint, copa bigint, yo boolean)
language sql stable security definer set search_path = '' as $$
  with s as (
    select x.jugador_id, sum(x.puntos) as puntos, count(distinct x.dia) as dias,
           coalesce(sum(x.puntos) filter (where x.juego = 'quien'), 0) as quien, coalesce(sum(x.puntos) filter (where x.juego = 'anio'), 0) as anio,
           coalesce(sum(x.puntos) filter (where x.juego = 'grilla'), 0) as grilla, coalesce(sum(x.puntos) filter (where x.juego = 'copa'), 0) as copa
    from public.resultados x
    where x.dia between date_trunc('week', public.hoy_ar())::date and public.hoy_ar() and (p_juego is null or x.juego = p_juego)
    group by x.jugador_id
  ), r as (
    select rank() over (order by s.puntos desc) as puesto, j.apodo, j.foto, s.puntos, s.dias, s.quien, s.anio, s.grilla, s.copa, coalesce(j.user_id = auth.uid(), false) as yo
    from s join public.jugadores j on j.id = s.jugador_id
  )
  select * from r where r.puesto <= 100 or r.yo order by r.puesto, r.apodo
$$;

create function public.resumen_dia(p_juego text, p_dia date) returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('total', count(*), 'plenos', count(*) filter (where puntos = 10), 'promedio', coalesce(round(avg(puntos), 1), 0))
  from public.resultados where juego = p_juego and dia = p_dia
$$;

-- Supabase da permiso a anon y authenticated sobre cada función nueva: se saca todo y se abren sólo las siete.
revoke all on function public.hoy_ar(), public.llano(text), public.como_se_ve(uuid), public.entero(jsonb, text, int, int), public.calificar(text, jsonb), public.cuenta(),
  public.mi_perfil(), public.mostrar_cuenta(), public.enviar(text, date, jsonb), public.borrar_cuenta(), public.ranking_dia(text, date), public.ranking_semana(text), public.resumen_dia(text, date)
  from public, anon, authenticated;
grant execute on function public.ranking_dia(text, date), public.ranking_semana(text), public.resumen_dia(text, date) to anon, authenticated;
grant execute on function public.mi_perfil(), public.mostrar_cuenta(), public.enviar(text, date, jsonb), public.borrar_cuenta() to authenticated;
