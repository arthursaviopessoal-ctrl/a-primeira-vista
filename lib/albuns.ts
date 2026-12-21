import 'server-only';
import { randomInt, randomUUID } from 'node:crypto';
import { del, put } from '@vercel/blob';
import sharp from 'sharp';
import { consultar, transacao } from './db';
import { baixarOriginal, baixarPrevia, lerPasta, type FotoDoDrive, type VideoDoDrive } from './drive';

export type Album = {
  id: string;
  slug: string;
  titulo: string;
  cliente: string;
  local: string;
  data: string;
  drive_pasta: string;
  senha_hash: string | null;
  publicado: boolean;
  capa_id: string | null;
  videos: VideoDoDrive[]; // o que está na pasta "Vídeo Tour" do Drive
  video_id: string | null; // o vídeo escolhido para aparecer no álbum (ou nenhum)
  criado_em: Date;
};

export type Foto = {
  id: string;
  album_id: string;
  drive_id: string;
  nome: string;
  secao: string;
  ordem: number;
  tamanho: string; // bigint chega como texto
  status: 'pendente' | 'pronta' | 'erro';
  erro: string | null;
  largura: number | null;
  altura: number | null;
  cor: string | null;
  mini_url: string | null;
  tela_url: string | null;
  sugerida: boolean; // sugestão de capa para o Airbnb
};

export const MAX_SUGESTOES = 2;

export type DadosDoAlbum = { titulo: string; cliente: string; local: string; data: string };

export const ehId = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v);

function criarSlug(titulo: string) {
  const base = titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').slice(0, 48).replace(/^-+|-+$/g, '') || 'album';
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return `${base}-${Array.from({ length: 8 }, () => abc[randomInt(abc.length)]).join('')}`;
}

export async function listarAlbuns() {
  return consultar<Album & { total: number; prontas: number; capa_url: string | null }>(`
    select a.*,
      (select count(*)::int from fotos f where f.album_id = a.id) as total,
      (select count(*)::int from fotos f where f.album_id = a.id and f.status = 'pronta') as prontas,
      (select f.mini_url from fotos f where f.album_id = a.id and f.status = 'pronta'
        order by (f.id = a.capa_id) desc nulls last, f.ordem limit 1) as capa_url
    from albuns a order by a.criado_em desc`);
}

export async function espacoUsado() {
  const [{ bytes }] = await consultar<{ bytes: string }>('select coalesce(sum(bytes_leves), 0)::text as bytes from fotos');
  return Number(bytes);
}

export async function buscarAlbum(por: 'id' | 'slug', valor: string) {
  if (por === 'id' && !ehId(valor)) return null;
  const [a] = await consultar<Album>(`select * from albuns where ${por === 'id' ? 'id' : 'slug'} = $1`, [valor]);
  return a ?? null;
}

export async function fotosDoAlbum(albumId: string) {
  return consultar<Foto>('select * from fotos where album_id = $1 order by ordem', [albumId]);
}

async function gravarFotos(c: { query: (t: string, v: unknown[]) => Promise<unknown> }, albumId: string, fotos: FotoDoDrive[]) {
  for (const [ordem, f] of fotos.entries()) {
    await c.query(
      `insert into fotos (id, album_id, drive_id, nome, secao, ordem, tamanho) values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (album_id, drive_id) do update set nome = $4, secao = $5, ordem = $6, tamanho = $7,
         status = case when fotos.tamanho <> $7 then 'pendente' else fotos.status end`,
      [randomUUID(), albumId, f.driveId, f.nome, f.secao, ordem, f.tamanho],
    );
  }
}

export async function criarAlbum(dados: DadosDoAlbum, pasta: string, senhaHash: string | null) {
  const { nome, fotos, videos } = await lerPasta(pasta);
  const id = randomUUID();
  const titulo = dados.titulo || nome;
  await transacao(async (c) => {
    await c.query(
      `insert into albuns (id, slug, titulo, cliente, local, data, drive_pasta, senha_hash, videos) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [id, criarSlug(titulo), titulo, dados.cliente, dados.local, dados.data, pasta, senhaHash, JSON.stringify(videos)],
    );
    await gravarFotos(c, id, fotos);
  });
  return id;
}

async function apagarArquivos(urls: (string | null)[]) {
  const validas = urls.filter((u): u is string => Boolean(u));
  if (validas.length) await del(validas);
}

// Relê a pasta do Drive: entra o que é novo, sai o que foi apagado.
export async function atualizarDoDrive(album: Album) {
  const { fotos, videos } = await lerPasta(album.drive_pasta);
  const removidas = await transacao(async (c) => {
    // Se o vídeo escolhido saiu da pasta, o álbum fica sem vídeo.
    await c.query(
      `update albuns set videos = $2::jsonb,
         video_id = case when video_id = any($3) then video_id else null end where id = $1`,
      [album.id, JSON.stringify(videos), videos.map((v) => v.driveId)],
    );
    const r = await c.query<{ mini_url: string | null; tela_url: string | null }>(
      'delete from fotos where album_id = $1 and not (drive_id = any($2)) returning mini_url, tela_url',
      [album.id, fotos.map((f) => f.driveId)],
    );
    await gravarFotos(c, album.id, fotos);
    return r.rows;
  });
  await apagarArquivos(removidas.flatMap((f) => [f.mini_url, f.tela_url]));
}

export async function excluirAlbum(id: string) {
  const fotos = await fotosDoAlbum(id);
  // Apaga os arquivos antes: se falhar, o álbum continua no painel para tentar de novo.
  await apagarArquivos(fotos.flatMap((f) => [f.mini_url, f.tela_url]));
  await consultar('delete from albuns where id = $1', [id]);
}

async function gerarVersoes(original: Buffer) {
  const tela = await sharp(original, { failOn: 'none' }).rotate()
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toBuffer({ resolveWithObject: true });
  const mini = await sharp(tela.data)
    .resize({ width: 1000, height: 1400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 76, mozjpeg: true, progressive: true })
    .toBuffer();
  const { dominant: d } = await sharp(mini).stats();
  return { tela: tela.data, mini, largura: tela.info.width, altura: tela.info.height, cor: `rgb(${d.r},${d.g},${d.b})` };
}

// Baixa a foto do Drive, gera as versões leves e guarda no Blob.
export async function importarFoto(fotoId: string) {
  if (!ehId(fotoId)) return null;
  const [foto] = await consultar<Foto>('select * from fotos where id = $1', [fotoId]);
  if (!foto) return null;
  if (foto.status === 'pronta') return { ok: true as const };
  try {
    let v: Awaited<ReturnType<typeof gerarVersoes>>;
    const original = await baixarOriginal(foto.drive_id);
    try {
      v = await gerarVersoes(original);
    } catch {
      v = await gerarVersoes(await baixarPrevia(foto.drive_id));
    }
    const enviar = (tipo: string, corpo: Buffer) =>
      put(`albuns/${foto.album_id}/${foto.id}-${tipo}.jpg`, corpo, {
        access: 'public',
        contentType: 'image/jpeg',
        addRandomSuffix: true, // endereço novo a cada importação: nunca mostra versão antiga em cache
        cacheControlMaxAge: 31536000,
      });
    const [tela, mini] = await Promise.all([enviar('tela', v.tela), enviar('mini', v.mini)]);
    const salvas = await consultar(
      `update fotos set status = 'pronta', erro = null, largura = $2, altura = $3, cor = $4, mini_url = $5, tela_url = $6, bytes_leves = $7
       where id = $1 returning id`,
      [foto.id, v.largura, v.altura, v.cor, mini.url, tela.url, v.tela.length + v.mini.length],
    );
    // Se a foto foi excluída durante a importação, não deixa arquivo sobrando.
    await apagarArquivos(salvas.length ? [foto.mini_url, foto.tela_url] : [mini.url, tela.url]).catch((e) => console.error('[blob] limpeza:', e));
    return { ok: true as const };
  } catch (e) {
    console.error('[importar]', foto.id, e);
    const bruto = e instanceof Error ? e.message : 'Erro desconhecido';
    const erro = /private store|access.*public|public.*access/i.test(bruto)
      ? 'O Blob foi criado como privado. Crie outro com acesso Public e conecte ao projeto.'
      : bruto.slice(0, 300);
    await consultar(`update fotos set status = 'erro', erro = $2 where id = $1`, [foto.id, erro]);
    return { ok: false as const, erro };
  }
}
