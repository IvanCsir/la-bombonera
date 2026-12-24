-- El álbum de figuritas y los cambios entre personas. Va después de juegos.sql: usa sus jugadores, cuenta() y hoy_ar().
-- Las figuritas que existen se cargan con figuritas.sql (sale de `node scripts/generar-catalogo.mjs`).
--
-- Como en los juegos, nadie toca las tablas directo. Todas estas funciones piden sesión y figurar en jugadores (mostrar_cuenta):
--   mi_album()                              sobres, figuritas, pedidos y cambios de quien llama
--   abrir_sobre()                           doce al azar entre todas; {salen, estrenos, album}
--   pegar(figuritas)                        las nuevas que ya se vieron en su hoja
--   canjear(figurita)                       tres repetidas por una que falta
--   publicar_cambio(ofrece, busca, cualquiera)  se cruza en el momento o queda esperando; {cambio, album}
--   cancelar_cambio(id)                     la ofrecida vuelve
--   ver_cambios()                           marca como vistos los cambios hechos
--   aceptar_invitacion(codigo)              la cuenta nueva que llegó con el enlace de otro: un sobre para cada uno; {ok, album}
--   ver_premios(ids)                        marca como vistos los avisos de sobres ganados
--   importar_album(figuritas)               una sola vez: lo que se había juntado en el navegador, sin repetidas

create table public.figuritas (
  id text primary key,                    -- «1981-j345», como en datos/album.json
  fuera boolean not null default false    -- ya no está en el álbum: no sale más, pero quien la tiene la conserva
);

create table public.albumes (
  jugador_id bigint primary key references public.jugadores on delete cascade,
  dia date not null default public.hoy_ar(),
  sobres smallint not null default 2 check (sobres between 0 and 6),
  importado boolean not null default false,
  extra int not null default 0 check (extra >= 0),   -- los ganados: aparte de los del día y sin tope
  racha int not null default 1,                      -- días seguidos entrando al álbum, hasta «dia»
  codigo text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)  -- el de su enlace para invitar
);

-- Los sobres ganados, uno por fila. La clave evita darlo dos veces: el día; si invitó a alguien, el id de esa cuenta; en «meta», cuántos invitó.
-- No se premia publicar en X: sus reglas para desarrolladores lo prohíben («Pay to engage») y «Entrar con X» depende de ellas.
create table public.premios (
  id bigint generated always as identity primary key,
  jugador_id bigint not null references public.jugadores on delete cascade,
  motivo text not null check (motivo in ('juegos', 'racha', 'cambio', 'amigo', 'bienvenida', 'meta')),
  clave text not null,
  de bigint references public.jugadores on delete set null,  -- en «bienvenida», quién invitó
  dia date not null default public.hoy_ar(),
  visto boolean not null default false,
  unique (jugador_id, motivo, clave)
);
create index premios_de on public.premios (de) where motivo = 'bienvenida';

-- cuantas incluye la pegada. La que se ofrece en un pedido se descuenta de acá hasta que se cambia o se cancela
create table public.tengo (
  jugador_id bigint not null references public.jugadores on delete cascade,
  figurita text not null references public.figuritas,
  cuantas int not null default 1 check (cuantas >= 1),
  nueva boolean not null default true,    -- todavía no se pegó
  primary key (jugador_id, figurita)
);

create table public.pedidos (
  id bigint generated always as identity primary key,
  jugador_id bigint not null references public.jugadores on delete cascade,
  ofrece text not null references public.figuritas,
  busca text[] not null,                  -- vacío si sirve cualquiera
  cualquiera boolean not null,
  created_at timestamptz not null default now(),
  recibida text references public.figuritas,  -- null mientras está esperando
  con_id bigint references public.jugadores on delete set null,
  hecho_at timestamptz,
  visto boolean not null default false
);
create index pedidos_jugador on public.pedidos (jugador_id);
create index pedidos_con on public.pedidos (con_id);
create index pedidos_ofrece on public.pedidos (ofrece) where recibida is null;
create index pedidos_busca on public.pedidos using gin (busca) where recibida is null;

alter table public.figuritas enable row level security;
alter table public.albumes enable row level security;
alter table public.tengo enable row level security;
alter table public.pedidos enable row level security;
alter table public.premios enable row level security;
revoke all on public.figuritas, public.albumes, public.tengo, public.pedidos, public.premios from public, anon, authenticated;

-- ---------- internas ----------
create function public.premiar(p_jugador bigint, p_motivo text, p_clave text) returns void language plpgsql volatile set search_path = '' as $$
begin
  insert into public.premios (jugador_id, motivo, clave) values (p_jugador, p_motivo, p_clave) on conflict do nothing;
  if not found then return; end if;
  insert into public.albumes (jugador_id) values (p_jugador) on conflict do nothing;
  update public.albumes set extra = extra + 1 where jugador_id = p_jugador;
end $$;

-- quien llama, con su álbum creado, los sobres al día y la fila tomada: dos pedidos juntos de la misma persona van en fila
create function public.mi_jugador() returns bigint language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := public.cuenta(); j bigint; hoy date := public.hoy_ar(); v_racha int;
begin
  select id into j from public.jugadores where user_id = u;
  if j is null then raise exception 'sin apodo'; end if;
  insert into public.albumes (jugador_id) values (j) on conflict do nothing;
  perform 1 from public.albumes where jugador_id = j for update;
  -- dos por día; los que no se abren se juntan hasta seis
  update public.albumes set sobres = least(6, sobres + 2 * (hoy - dia)), racha = case when hoy - dia = 1 then racha + 1 else 1 end, dia = hoy
    where jugador_id = j and dia < hoy returning racha into v_racha;
  if v_racha % 7 = 0 then perform public.premiar(j, 'racha', hoy::text); end if;
  return j;
end $$;

create function public.tiene(p_jugador bigint, p_figurita text) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.tengo t where t.jugador_id = p_jugador and t.figurita = p_figurita)
$$;

create function public.dar(p_jugador bigint, p_figurita text) returns void language sql volatile set search_path = '' as $$
  insert into public.tengo as t (jugador_id, figurita) values (p_jugador, p_figurita)
  on conflict (jugador_id, figurita) do update set cuantas = t.cuantas + 1
$$;

create function public.album_de(p_jugador bigint) returns json language sql stable set search_path = '' as $$
  select json_build_object(
    'dia', a.dia, 'sobres', a.sobres + a.extra, 'extra', a.extra, 'importado', a.importado, 'racha', a.racha, 'codigo', a.codigo,
    'juegos', (select count(*) from public.resultados r where r.jugador_id = p_jugador and r.dia = public.hoy_ar()),
    'ganados', (select coalesce(json_object_agg(x.motivo, x.n), '{}') from (select p.motivo, count(*) as n from public.premios p where p.jugador_id = p_jugador and p.dia = public.hoy_ar() group by p.motivo) x),
    'amigos', (select count(*) from public.premios p where p.de = p_jugador and p.motivo = 'bienvenida'),
    'premios', (select coalesce(json_agg(json_build_object('id', p.id, 'motivo', p.motivo) order by p.id), '[]') from public.premios p where p.jugador_id = p_jugador and not p.visto),
    'tengo', (select coalesce(json_object_agg(t.figurita, t.cuantas), '{}') from public.tengo t where t.jugador_id = p_jugador),
    'nuevas', (select coalesce(json_agg(t.figurita), '[]') from public.tengo t where t.jugador_id = p_jugador and t.nueva),
    'pedidos', (select coalesce(json_agg(json_build_object('id', p.id, 'ofrece', p.ofrece, 'busca', p.busca, 'cualquiera', p.cualquiera) order by p.id desc), '[]')
                from public.pedidos p where p.jugador_id = p_jugador and p.recibida is null),
    'cambios', (select coalesce(json_agg(json_build_object('id', c.id, 'di', c.ofrece, 'recibi', c.recibida, 'con', c.apodo, 'cuando', c.hecho_at, 'visto', c.visto) order by c.hecho_at desc, c.id desc), '[]')
                from (select p.*, o.apodo from public.pedidos p left join public.jugadores o on o.id = p.con_id
                      where p.jugador_id = p_jugador and p.recibida is not null order by p.hecho_at desc, p.id desc limit 50) c))
  from public.albumes a where a.jugador_id = p_jugador
$$;

-- ---------- las que usa la página ----------
create function public.mi_album() returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();  -- aparte: en la misma expresión, album_de no vería lo que mi_jugador acaba de cambiar
begin
  return public.album_de(j);
end $$;

create function public.abrir_sobre() returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador(); v_salen text[]; v_estrenos text[]; f text;
begin
  -- primero los del día, que tienen tope
  update public.albumes set sobres = greatest(sobres - 1, 0), extra = extra - (sobres = 0)::int where jugador_id = j and sobres + extra > 0;
  if not found then raise exception 'sin sobres'; end if;
  select array_agg(x.id) into v_salen from (select id from public.figuritas where not fuera order by random() limit 12) x;
  select coalesce(array_agg(x), '{}') into v_estrenos from unnest(v_salen) x where not public.tiene(j, x);
  foreach f in array v_salen loop perform public.dar(j, f); end loop;
  return json_build_object('salen', v_salen, 'estrenos', v_estrenos, 'album', public.album_de(j));
end $$;

create function public.pegar(p_figuritas text[]) returns void language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();
begin
  update public.tengo set nueva = false where jugador_id = j and nueva and figurita = any(p_figuritas);
end $$;

create function public.canjear(p_figurita text) returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();
begin
  if public.tiene(j, p_figurita) or not exists (select 1 from public.figuritas where id = p_figurita and not fuera) then raise exception 'figurita invalida'; end if;
  for i in 1..3 loop  -- primero de las que más hay
    update public.tengo set cuantas = cuantas - 1 where jugador_id = j and cuantas > 1
      and figurita = (select t.figurita from public.tengo t where t.jugador_id = j order by t.cuantas desc, t.figurita limit 1);
    if not found then raise exception 'faltan repetidas'; end if;
  end loop;
  perform public.dar(j, p_figurita);
  return public.album_de(j);
end $$;

-- Dos pedidos se cruzan si cada uno ofrece algo que el otro acepta y todavía no tiene. Entre varios, el más viejo.
-- Alcanza con buscar al publicar: tener más figuritas sólo puede hacer que dos pedidos dejen de servirse.
create function public.publicar_cambio(p_ofrece text, p_busca text[], p_cualquiera boolean) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare j bigint; v_busca text[] := '{}'; o record; v_id bigint; v_cambio json;
begin
  perform pg_advisory_xact_lock(hashtext('bombonera.cambios')::bigint);  -- de a uno: si no, dos pedidos simultáneos no se verían
  j := public.mi_jugador();
  if p_cualquiera is null or cardinality(coalesce(p_busca, '{}')) > 100 then raise exception 'pedido invalido'; end if;
  if not p_cualquiera then
    select coalesce(array_agg(f.id), '{}') into v_busca from public.figuritas f where f.id = any(p_busca) and not f.fuera and not public.tiene(j, f.id);
    if cardinality(v_busca) = 0 then raise exception 'busca invalida'; end if;
  end if;
  if (select count(*) from public.pedidos where jugador_id = j and recibida is null) >= 20 then raise exception 'muchos pedidos'; end if;
  update public.tengo set cuantas = cuantas - 1 where jugador_id = j and figurita = p_ofrece and cuantas > 1;
  if not found then raise exception 'no es repetida'; end if;

  select p.id, p.jugador_id, p.ofrece, q.apodo into o
  from public.pedidos p join public.jugadores q on q.id = p.jugador_id
  where p.recibida is null and p.jugador_id <> j
    and (p_cualquiera or p.ofrece = any(v_busca)) and not public.tiene(j, p.ofrece)
    and (p.cualquiera or p.busca @> array[p_ofrece]) and not public.tiene(p.jugador_id, p_ofrece)
  order by p.id limit 1;

  if o.id is null then
    insert into public.pedidos (jugador_id, ofrece, busca, cualquiera) values (j, p_ofrece, v_busca, p_cualquiera);
  else
    update public.pedidos set recibida = p_ofrece, con_id = j, hecho_at = now() where id = o.id;
    insert into public.pedidos (jugador_id, ofrece, busca, cualquiera, recibida, con_id, hecho_at, visto)
      values (j, p_ofrece, v_busca, p_cualquiera, o.ofrece, o.jugador_id, now(), true) returning id into v_id;
    perform public.dar(j, o.ofrece);
    perform public.dar(o.jugador_id, p_ofrece);
    perform public.premiar(j, 'cambio', public.hoy_ar()::text);  -- el primero del día de cada uno
    perform public.premiar(o.jugador_id, 'cambio', public.hoy_ar()::text);
    v_cambio := json_build_object('id', v_id, 'di', p_ofrece, 'recibi', o.ofrece, 'con', o.apodo);
  end if;
  return json_build_object('cambio', v_cambio, 'album', public.album_de(j));
end $$;

create function public.cancelar_cambio(p_id bigint) returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint; v_ofrece text;
begin
  perform pg_advisory_xact_lock(hashtext('bombonera.cambios')::bigint);
  j := public.mi_jugador();
  delete from public.pedidos where id = p_id and jugador_id = j and recibida is null returning ofrece into v_ofrece;
  if v_ofrece is not null then perform public.dar(j, v_ofrece); end if;  -- si se cruzó recién, el álbum que vuelve ya lo muestra
  return public.album_de(j);
end $$;

create function public.ver_cambios() returns void language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();
begin
  update public.pedidos set visto = true where jugador_id = j and recibida is not null and not visto;
end $$;

create function public.ver_premios(p_ids bigint[]) returns void language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();
begin
  update public.premios set visto = true where jugador_id = j and id = any(p_ids) and not visto;
end $$;

-- Vale una vez por cuenta, en su primer día, y sólo si quien invita ya estaba. Quien invita gana hasta cinco por día;
-- la cuenta nueva se lleva el suyo igual. Al llegar a 3, 10 y 25 invitados hay uno más; ahí cuentan todos, sin el tope diario,
-- pero no los que borraron su cuenta.
create function public.aceptar_invitacion(p_codigo text) returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint; v_de bigint; v_ok boolean := false; v_meta int;
begin
  perform pg_advisory_xact_lock(hashtext('bombonera.cambios')::bigint);  -- toca dos álbumes, como los cambios: en fila
  j := public.mi_jugador();
  select a.jugador_id into v_de from public.albumes a where a.codigo = p_codigo and a.jugador_id < j;
  if v_de is not null and exists (select 1 from public.jugadores where id = j and created_at > now() - interval '1 day')
    and not exists (select 1 from public.premios where jugador_id = j and motivo = 'bienvenida') then
    v_ok := true;
    perform public.premiar(j, 'bienvenida', '1');
    update public.premios set de = v_de where jugador_id = j and motivo = 'bienvenida';
    if (select count(*) from public.premios where jugador_id = v_de and motivo = 'amigo' and dia = public.hoy_ar()) < 5 then
      perform public.premiar(v_de, 'amigo', j::text);
    end if;
    foreach v_meta in array array[3, 10, 25] loop
      if (select count(*) from public.premios p where p.de = v_de and p.motivo = 'bienvenida') >= v_meta then perform public.premiar(v_de, 'meta', v_meta::text); end if;
    end loop;
  end if;
  return json_build_object('ok', v_ok, 'album', public.album_de(j));
end $$;

-- No se puede comprobar lo que dice el navegador: entran sin repetidas y no más de las que se pudieron juntar desde que existe el álbum
create function public.importar_album(p_figuritas text[]) returns json language plpgsql volatile security definer set search_path = '' as $$
declare j bigint := public.mi_jugador();
begin
  update public.albumes set importado = true where jugador_id = j and not importado;
  if found then
    insert into public.tengo (jugador_id, figurita, nueva)
      select j, f.id, false from public.figuritas f where f.id = any(p_figuritas) limit 24 * (public.hoy_ar() - date '2026-12-23' + 1)
      on conflict do nothing;
  end if;
  return public.album_de(j);
end $$;

revoke all on function public.premiar(bigint, text, text), public.ver_premios(bigint[]), public.aceptar_invitacion(text), public.mi_jugador(), public.tiene(bigint, text), public.dar(bigint, text), public.album_de(bigint), public.mi_album(), public.abrir_sobre(), public.pegar(text[]),
  public.canjear(text), public.publicar_cambio(text, text[], boolean), public.cancelar_cambio(bigint), public.ver_cambios(), public.importar_album(text[])
  from public, anon, authenticated;
grant execute on function public.mi_album(), public.abrir_sobre(), public.pegar(text[]), public.canjear(text), public.publicar_cambio(text, text[], boolean),
  public.cancelar_cambio(bigint), public.ver_cambios(), public.importar_album(text[]), public.ver_premios(bigint[]), public.aceptar_invitacion(text) to authenticated;
