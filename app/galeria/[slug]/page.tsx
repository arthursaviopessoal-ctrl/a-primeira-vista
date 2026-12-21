import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import Album from '@/components/galeria/Album';
import PedirSenha from '@/components/galeria/PedirSenha';
import { buscarAlbum, fotosDoAlbum } from '@/lib/albuns';
import { linkDaPasta, linkDoArquivo, linkDoPlayer } from '@/lib/drive';
import { albumLiberado, estaLogado } from '@/lib/seguranca';

// Sempre consulta o banco: tirar do ar ou trocar a senha vale na hora.
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const carregar = cache(async (slug: string) => {
  const album = await buscarAlbum('slug', slug);
  if (!album) return null;
  const dono = await estaLogado();
  if (!album.publicado && !dono) return null;
  return { album, liberado: dono || (await albumLiberado(album)) };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await carregar((await params).slug);
  return r?.liberado ? { title: `${r.album.titulo} — à primeira vista` } : {};
}

export default async function PaginaDoAlbum({ params }: Props) {
  const { slug } = await params;
  const r = await carregar(slug);
  if (!r) notFound();
  if (!r.liberado) return <PedirSenha slug={slug} />;

  const { album } = r;
  const prontas = (await fotosDoAlbum(album.id)).filter((f) => f.status === 'pronta');
  if (!prontas.length) notFound();
  const video = album.videos.find((v) => v.driveId === album.video_id);
  // Só vai para o navegador o que a página mostra.
  return (
    <Album
      titulo={album.titulo}
      local={album.local}
      data={album.data}
      pasta={linkDaPasta(album.drive_pasta)}
      capa={Math.max(0, prontas.findIndex((f) => f.id === album.capa_id))}
      previa={!album.publicado}
      video={video ? {
        player: linkDoPlayer(video.driveId),
        baixar: linkDoArquivo(video.driveId),
        deitado: Boolean(video.largura && video.altura && video.largura > video.altura),
      } : null}
      fotos={prontas.map((f) => ({
        nome: f.nome,
        secao: f.secao,
        tamanho: Number(f.tamanho),
        r: f.largura! / f.altura!,
        cor: f.cor ?? '',
        mini: f.mini_url!,
        tela: f.tela_url!,
        original: linkDoArquivo(f.drive_id),
        sugerida: f.sugerida,
      }))}
    />
  );
}
