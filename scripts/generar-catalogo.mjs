// Arma supabase/figuritas.sql: la lista de figuritas que el servidor puede sortear y cambiar, sacada de datos/album.json.
//
//   node scripts/generar-catalogo.mjs
//
// Cada vez que cambia el álbum hay que correrlo y ejecutar ese archivo en Supabase (SQL Editor). Las que ya no están dejan de salir.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const D = JSON.parse(await readFile(path.join(RAIZ, 'datos', 'album.json'), 'utf8'));
const ids = [...D.trofeos.figus.map(f => `trofeos-${f.k}`), ...D.paginas.flatMap(p => p.figus.map(f => `${p.a}-${f.k}`))];
if (new Set(ids).size !== ids.length || ids.some(k => !/^[\w-]+$/.test(k))) throw new Error('hay claves repetidas o raras');
const renglones = [];
for (let i = 0; i < ids.length; i += 12) renglones.push(ids.slice(i, i + 12).join(' '));
await writeFile(path.join(RAIZ, 'supabase', 'figuritas.sql'), `-- Generado por scripts/generar-catalogo.mjs: ${ids.length} figuritas. No editar a mano.
begin;
create temp table catalogo on commit drop as select regexp_split_to_table($$${renglones.join('\n')}$$, '\\s+') as id;
insert into public.figuritas (id) select id from catalogo on conflict (id) do update set fuera = false;
update public.figuritas f set fuera = true where not exists (select 1 from catalogo c where c.id = f.id);
commit;
`);
console.log(`${ids.length} figuritas en supabase/figuritas.sql`);
