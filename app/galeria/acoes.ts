'use server';

import { redirect } from 'next/navigation';
import { buscarAlbum } from '@/lib/albuns';
import { liberarAlbum, podeTentar, senhaConfere } from '@/lib/seguranca';

export async function abrirComSenha(_: string, f: FormData): Promise<string> {
  const album = await buscarAlbum('slug', String(f.get('slug') ?? ''));
  if (!album?.publicado || !album.senha_hash) return 'Álbum não encontrado.';
  if (!(await podeTentar(`album-${album.id}`))) return 'Muitas tentativas. Espere 15 minutos e tente de novo.';
  if (!(await senhaConfere(String(f.get('senha') ?? '').trim(), album.senha_hash))) return 'Senha incorreta.';
  await liberarAlbum(album);
  redirect(`/galeria/${album.slug}`);
}
