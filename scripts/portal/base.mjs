// Base de datos de prueba: Postgres en memoria (PGlite) con las mismas migraciones que irán a Supabase.
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
const DIR = new URL('../../supabase/migrations/', import.meta.url);
export async function crearBase() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, email_confirmed_at timestamptz default now());
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated; -- como en Supabase
    alter default privileges in schema public grant execute on functions to anon, authenticated;`);
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.sql')).sort()) await db.exec(fs.readFileSync(new URL(f, DIR), 'utf8'));
  return db;
}
// Ejecuta como lo haría la API: rol y token de la persona, dentro de una transacción.
export const como = (db, claims, fn, headers = {}) => db.transaction(async (tx) => {
  await tx.query(`select set_config('request.jwt.claims', $1, true), set_config('request.headers', $2, true)`, [JSON.stringify(claims ?? {}), JSON.stringify(headers)]);
  await tx.exec(`set local role ${claims?.sub ? 'authenticated' : 'anon'}`);
  return fn(tx);
});
