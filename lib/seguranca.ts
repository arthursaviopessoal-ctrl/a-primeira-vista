import 'server-only';
import { createHmac, randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { consultar } from './db';

const scryptAsync = promisify(scrypt) as (s: string, sal: Buffer, n: number) => Promise<Buffer>;
const COOKIE_PAINEL = 'painel';
const DIAS_PAINEL = 14;
const DIAS_ALBUM = 30;

function chave() {
  const senha = process.env.PAINEL_SENHA;
  if (!senha) throw new Error('Painel não configurado: falta a variável PAINEL_SENHA.');
  return createHash('sha256').update(`a-primeira-vista:${senha}`).digest();
}

function assinar(texto: string) {
  return createHmac('sha256', chave()).update(texto).digest('base64url');
}

function iguais(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

// Bilhete assinado: "validade.assinatura". Trocar a PAINEL_SENHA derruba todos.
function criarBilhete(assunto: string, dias: number) {
  const validade = String(Date.now() + dias * 864e5);
  return `${validade}.${assinar(`${assunto}|${validade}`)}`;
}

function bilheteValido(assunto: string, bilhete: string | undefined) {
  if (!bilhete) return false;
  const [validade, assinatura] = bilhete.split('.');
  if (!validade || !assinatura || !(Number(validade) > Date.now())) return false;
  return iguais(assinatura, assinar(`${assunto}|${validade}`));
}

const opcoesCookie = (dias: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: dias * 86400,
});

// ─── Painel ───────────────────────────────────

export async function estaLogado() {
  if (!process.env.PAINEL_SENHA) return false;
  return bilheteValido('painel', (await cookies()).get(COOKIE_PAINEL)?.value);
}

export async function exigirLogin() {
  if (!(await estaLogado())) redirect('/painel/entrar');
}

export function senhaDoPainelConfere(senha: string) {
  const certa = process.env.PAINEL_SENHA;
  return Boolean(certa) && iguais(senha, certa!);
}

export async function abrirSessao() {
  (await cookies()).set(COOKIE_PAINEL, criarBilhete('painel', DIAS_PAINEL), opcoesCookie(DIAS_PAINEL));
}

export async function fecharSessao() {
  (await cookies()).delete(COOKIE_PAINEL);
}

// ─── Senha dos álbuns ─────────────────────────

export async function gerarHash(senha: string) {
  const sal = randomBytes(16);
  return `${sal.toString('hex')}:${(await scryptAsync(senha, sal, 32)).toString('hex')}`;
}

export async function senhaConfere(senha: string, hash: string) {
  const [sal, esperado] = hash.split(':');
  const calculado = await scryptAsync(senha, Buffer.from(sal, 'hex'), 32);
  return timingSafeEqual(calculado, Buffer.from(esperado, 'hex'));
}

const assuntoAlbum = (a: { id: string; senha_hash: string | null }) => `album|${a.id}|${a.senha_hash}`;

export async function liberarAlbum(album: { id: string; senha_hash: string | null }) {
  (await cookies()).set(`album-${album.id}`, criarBilhete(assuntoAlbum(album), DIAS_ALBUM), opcoesCookie(DIAS_ALBUM));
}

export async function albumLiberado(album: { id: string; senha_hash: string | null }) {
  if (!album.senha_hash) return true;
  if (!process.env.PAINEL_SENHA) return false;
  return bilheteValido(assuntoAlbum(album), (await cookies()).get(`album-${album.id}`)?.value);
}

// ─── Limite de tentativas de senha ────────────

const LIMITE = 8;

// Registra a tentativa e diz se ainda pode tentar (8 a cada 15 minutos por IP).
export async function podeTentar(assunto: string) {
  const h = await headers();
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'desconhecido';
  const id = createHash('sha256').update(`${assunto}|${ip}`).digest('hex');
  await consultar(`delete from tentativas where em < now() - interval '15 minutes'`);
  await consultar('insert into tentativas (chave) values ($1)', [id]);
  const [{ n }] = await consultar<{ n: number }>('select count(*)::int as n from tentativas where chave = $1', [id]);
  return n <= LIMITE;
}
