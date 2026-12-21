'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { atualizarDoDrive, buscarAlbum, criarAlbum, ehId, excluirAlbum, MAX_SUGESTOES, type DadosDoAlbum } from '@/lib/albuns';
import { consultar } from '@/lib/db';
import { ErroDoDrive, idDaPasta } from '@/lib/drive';
import { abrirSessao, exigirLogin, fecharSessao, gerarHash, podeTentar, senhaDoPainelConfere } from '@/lib/seguranca';

export type Resposta = { erro?: string; ok?: string } | null;

const campo = (f: FormData, nome: string, max = 120) => String(f.get(nome) ?? '').trim().slice(0, max);
const dadosDe = (f: FormData): DadosDoAlbum => ({
  titulo: campo(f, 'titulo'),
  cliente: campo(f, 'cliente'),
  local: campo(f, 'local'),
  data: campo(f, 'data', 60),
});

function mensagem(e: unknown, padrao: string) {
  if (e instanceof ErroDoDrive) return e.message;
  console.error('[painel]', e);
  return padrao;
}

export async function entrar(_: Resposta, f: FormData): Promise<Resposta> {
  try {
    if (!(await podeTentar('painel'))) return { erro: 'Muitas tentativas. Espere 15 minutos e tente de novo.' };
  } catch (e) {
    return { erro: mensagem(e, 'Não consegui falar com o banco de dados. Confira a conexão do Neon na Vercel.') };
  }
  if (!senhaDoPainelConfere(String(f.get('senha') ?? ''))) return { erro: 'Senha incorreta.' };
  await abrirSessao();
  redirect('/painel');
}

export async function sair() {
  await fecharSessao();
  redirect('/painel/entrar');
}

export async function criarEntrega(_: Resposta, f: FormData): Promise<Resposta> {
  await exigirLogin();
  const pasta = idDaPasta(campo(f, 'drive', 500));
  if (!pasta) return { erro: 'Esse não parece um link de pasta do Google Drive.' };
  const senha = campo(f, 'senha', 100);
  let id: string;
  try {
    id = await criarAlbum(dadosDe(f), pasta, senha ? await gerarHash(senha) : null);
  } catch (e) {
    return { erro: mensagem(e, 'Não consegui criar a entrega. Tente de novo.') };
  }
  redirect(`/painel/albuns/${id}`);
}

async function albumDoFormulario(f: FormData) {
  await exigirLogin();
  const album = await buscarAlbum('id', String(f.get('id') ?? ''));
  if (!album) redirect('/painel');
  return album;
}

export async function salvarDados(_: Resposta, f: FormData): Promise<Resposta> {
  const album = await albumDoFormulario(f);
  const d = dadosDe(f);
  if (!d.titulo) return { erro: 'O nome do imóvel não pode ficar vazio.' };
  await consultar('update albuns set titulo = $2, cliente = $3, local = $4, data = $5 where id = $1', [album.id, d.titulo, d.cliente, d.local, d.data]);
  revalidatePath(`/painel/albuns/${album.id}`);
  return { ok: 'Dados salvos.' };
}

export async function salvarSenha(_: Resposta, f: FormData): Promise<Resposta> {
  const album = await albumDoFormulario(f);
  const remover = f.get('remover') === '1';
  const senha = campo(f, 'senha', 100);
  if (!remover && senha.length < 4) return { erro: 'Use pelo menos 4 caracteres.' };
  await consultar('update albuns set senha_hash = $2 where id = $1', [album.id, remover ? null : await gerarHash(senha)]);
  revalidatePath(`/painel/albuns/${album.id}`);
  return { ok: remover ? 'Senha removida.' : 'Senha salva.' };
}

export async function alternarPublicacao(f: FormData) {
  const album = await albumDoFormulario(f);
  await consultar('update albuns set publicado = not publicado where id = $1', [album.id]);
  revalidatePath(`/painel/albuns/${album.id}`);
}

export async function escolherCapa(f: FormData) {
  const album = await albumDoFormulario(f);
  const foto = String(f.get('foto') ?? '');
  if (ehId(foto)) {
    await consultar('update albuns set capa_id = $2 where id = $1 and exists (select 1 from fotos where id = $2 and album_id = $1)', [album.id, foto]);
  }
  revalidatePath(`/painel/albuns/${album.id}`);
}

// Marca ou desmarca a foto como sugestão de capa do Airbnb (no máximo duas).
export async function alternarSugestao(f: FormData) {
  const album = await albumDoFormulario(f);
  const foto = String(f.get('foto') ?? '');
  if (ehId(foto)) {
    await consultar(
      `update fotos set sugerida = not sugerida where id = $2 and album_id = $1
       and (sugerida or (select count(*) from fotos where album_id = $1 and sugerida) < $3)`,
      [album.id, foto, MAX_SUGESTOES],
    );
  }
  revalidatePath(`/painel/albuns/${album.id}`);
}

// Escolhe qual vídeo da pasta "Vídeo Tour" aparece no álbum (vazio = nenhum).
export async function escolherVideo(f: FormData) {
  const album = await albumDoFormulario(f);
  const video = String(f.get('video') ?? '');
  if (!video || album.videos.some((v) => v.driveId === video)) {
    await consultar('update albuns set video_id = $2 where id = $1', [album.id, video || null]);
  }
  revalidatePath(`/painel/albuns/${album.id}`);
}

export async function sincronizar(_: Resposta, f: FormData): Promise<Resposta> {
  const album = await albumDoFormulario(f);
  try {
    await atualizarDoDrive(album);
  } catch (e) {
    return { erro: mensagem(e, 'Não consegui reler a pasta. Tente de novo.') };
  }
  revalidatePath(`/painel/albuns/${album.id}`);
  return { ok: 'Pasta relida.' };
}

export async function excluir(_: Resposta, f: FormData): Promise<Resposta> {
  const album = await albumDoFormulario(f);
  try {
    await excluirAlbum(album.id);
  } catch (e) {
    return { erro: mensagem(e, 'Não consegui excluir. Tente de novo.') };
  }
  redirect('/painel');
}
