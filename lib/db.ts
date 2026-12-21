import 'server-only';
import { Pool, type PoolClient, type QueryResultRow } from 'pg';

// Conexão com o Postgres (Neon). A Vercel cria a variável sozinha.
export function enderecoDoBanco() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

let pool: Pool | null = null;
let preparo: Promise<void> | null = null;

function conexoes() {
  if (!pool) {
    const url = enderecoDoBanco();
    if (!url) throw new Error('Banco não configurado: falta a variável DATABASE_URL.');
    pool = new Pool({ connectionString: url, max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 10000 });
    pool.on('error', (e) => console.error('[banco] conexão ociosa caiu:', e.message));
  }
  return pool;
}

const TABELAS = `
  create table if not exists albuns (
    id uuid primary key,
    slug text not null unique,
    titulo text not null,
    cliente text not null default '',
    local text not null default '',
    data text not null default '',
    drive_pasta text not null,
    senha_hash text,
    publicado boolean not null default false,
    capa_id uuid,
    criado_em timestamptz not null default now()
  );
  create table if not exists fotos (
    id uuid primary key,
    album_id uuid not null references albuns(id) on delete cascade,
    drive_id text not null,
    nome text not null,
    secao text not null default '',
    ordem integer not null,
    tamanho bigint not null default 0,
    status text not null default 'pendente',
    erro text,
    largura integer,
    altura integer,
    cor text,
    mini_url text,
    tela_url text,
    bytes_leves integer not null default 0,
    unique (album_id, drive_id)
  );
  alter table fotos add column if not exists sugerida boolean not null default false;
  alter table albuns add column if not exists videos jsonb not null default '[]'::jsonb;
  alter table albuns add column if not exists video_id text;
  create table if not exists tentativas (
    chave text not null,
    em timestamptz not null default now()
  );
  create index if not exists tentativas_chave on tentativas (chave, em);
`;

// Cria as tabelas na primeira vez que o sistema roda.
function preparar() {
  preparo ??= transacaoSemPreparo(async (c) => {
    await c.query('select pg_advisory_xact_lock(727001)');
    await c.query(TABELAS);
  }).catch((e) => {
    preparo = null;
    throw e;
  });
  return preparo;
}

async function transacaoSemPreparo<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await conexoes().connect();
  try {
    await c.query('begin');
    const r = await fn(c);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export async function consultar<T extends QueryResultRow>(texto: string, valores: unknown[] = []): Promise<T[]> {
  await preparar();
  return (await conexoes().query<T>(texto, valores)).rows;
}

export async function transacao<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  await preparar();
  return transacaoSemPreparo(fn);
}
