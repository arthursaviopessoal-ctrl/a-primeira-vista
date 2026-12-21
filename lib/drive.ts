import 'server-only';

const API = 'https://www.googleapis.com/drive/v3/files';
const PASTA = 'application/vnd.google-apps.folder';
const MAX_FOTOS = 500;
const MAX_NIVEIS = 3;

type Arquivo = {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  videoMediaMetadata?: { width?: number; height?: number; durationMillis?: string };
};
export type FotoDoDrive = { driveId: string; nome: string; secao: string; tamanho: number };
// largura/altura/duração podem faltar enquanto o Google ainda processa o vídeo.
export type VideoDoDrive = { driveId: string; nome: string; tamanho: number; largura: number | null; altura: number | null; duracao: number | null };

// Erro com mensagem feita para aparecer no painel.
export class ErroDoDrive extends Error {}

function chave() {
  const k = process.env.GOOGLE_DRIVE_API_KEY;
  if (!k) throw new ErroDoDrive('Falta a variável GOOGLE_DRIVE_API_KEY na Vercel.');
  return k;
}

export const linkDaPasta = (id: string) => `https://drive.google.com/drive/folders/${id}`;
export const linkDoArquivo = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;
export const linkDoPlayer = (id: string) => `https://drive.google.com/file/d/${id}/preview`;
export const linkDoVideo = (id: string) => `https://drive.google.com/file/d/${id}/view`;

export function idDaPasta(link: string) {
  const t = link.trim();
  const m = t.match(/\/folders\/([\w-]{15,})/) || t.match(/[?&]id=([\w-]{15,})/) || t.match(/^([\w-]{15,})$/);
  return m ? m[1] : null;
}

async function pedir(caminho: string, parametros: Record<string, string>) {
  const url = new URL(API + caminho);
  for (const [k, v] of Object.entries({ ...parametros, supportsAllDrives: 'true' })) url.searchParams.set(k, v);
  // A chave vai no cabeçalho, para não aparecer em registros de endereço.
  return fetch(url, { headers: { 'x-goog-api-key': chave() }, cache: 'no-store', signal: AbortSignal.timeout(45000) });
}

async function explicar(r: Response) {
  const corpo = await r.text().catch(() => '');
  console.error('[drive]', r.status, corpo.slice(0, 500));
  if (r.status === 404) return 'Pasta não encontrada. Confira se ela está compartilhada como "Qualquer pessoa com o link".';
  if (r.status === 400 && /API key/i.test(corpo)) return 'A chave do Google não é válida. Confira a GOOGLE_DRIVE_API_KEY na Vercel.';
  if (r.status === 403 && /accessNotConfigured|SERVICE_DISABLED|has not been used/i.test(corpo)) return 'A Google Drive API ainda não está ativada no projeto da chave.';
  if (r.status === 403 && /blocked|restrict/i.test(corpo)) return 'A chave do Google está restrita e não permite usar a Google Drive API.';
  if (r.status === 403 || r.status === 429) return 'O Google recusou o acesso agora. Confira o compartilhamento da pasta ou tente de novo em alguns minutos.';
  return `O Google Drive respondeu com erro ${r.status}.`;
}

async function listar(pasta: string) {
  const itens: Arquivo[] = [];
  let pagina = '';
  do {
    const r = await pedir('', {
      q: `'${pasta}' in parents and trashed = false`,
      fields: 'nextPageToken,files(id,name,mimeType,size,videoMediaMetadata(width,height,durationMillis))',
      pageSize: '1000',
      includeItemsFromAllDrives: 'true',
      ...(pagina ? { pageToken: pagina } : {}),
    });
    if (!r.ok) throw new ErroDoDrive(await explicar(r));
    const d = (await r.json()) as { files?: Arquivo[]; nextPageToken?: string };
    itens.push(...(d.files || []));
    pagina = d.nextPageToken || '';
  } while (pagina);
  return itens.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { numeric: true }));
}

// "01 Sala" e "1 - Sala" viram "Sala"; "3 Quartos" continua "3 Quartos".
export function nomeDoAmbiente(pasta: string) {
  return pasta.replace(/^\s*(?:\d+\s*[-_.)]+\s*|\d{2,}\s+)/, '').trim() || pasta.trim();
}

// A pasta "Vídeo Tour" (com ou sem acento, número na frente ou plural) guarda os vídeos, não vira ambiente.
export function ehPastaDeVideo(pasta: string) {
  const n = nomeDoAmbiente(pasta).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  return /^videos?tours?$/.test(n);
}

const numero = (v?: number | string) => (Number(v) > 0 ? Number(v) : null);

// Lê a pasta: fotos soltas vêm primeiro e cada subpasta vira um ambiente.
export async function lerPasta(id: string) {
  const r = await pedir(`/${id}`, { fields: 'id,name,mimeType' });
  if (!r.ok) throw new ErroDoDrive(await explicar(r));
  const raiz = (await r.json()) as Arquivo;
  if (raiz.mimeType !== PASTA) throw new ErroDoDrive('Esse link é de um arquivo. Cole o link da pasta.');

  const fotos: FotoDoDrive[] = [];
  const videos: VideoDoDrive[] = [];
  const vistos = new Set<string>();
  async function entrarNosVideos(pasta: string, nivel: number) {
    for (const i of await listar(pasta)) {
      if (i.mimeType.startsWith('video/') && !vistos.has(i.id)) {
        vistos.add(i.id);
        const m = i.videoMediaMetadata;
        videos.push({ driveId: i.id, nome: i.name, tamanho: Number(i.size || 0), largura: numero(m?.width), altura: numero(m?.height), duracao: numero(m?.durationMillis) });
      } else if (i.mimeType === PASTA && nivel < MAX_NIVEIS) {
        await entrarNosVideos(i.id, nivel + 1);
      }
    }
  }
  async function entrar(pasta: string, secao: string, nivel: number) {
    const itens = await listar(pasta);
    for (const i of itens) {
      if (!i.mimeType.startsWith('image/') || vistos.has(i.id)) continue;
      vistos.add(i.id);
      fotos.push({ driveId: i.id, nome: i.name, secao, tamanho: Number(i.size || 0) });
    }
    if (fotos.length > MAX_FOTOS) throw new ErroDoDrive(`Essa pasta tem mais de ${MAX_FOTOS} fotos. Divida em mais de um álbum.`);
    if (nivel >= MAX_NIVEIS) return;
    for (const i of itens) {
      if (i.mimeType !== PASTA) continue;
      if (ehPastaDeVideo(i.name)) await entrarNosVideos(i.id, nivel + 1);
      else await entrar(i.id, nomeDoAmbiente(i.name), nivel + 1);
    }
  }
  await entrar(id, '', 0);
  if (!fotos.length) {
    throw new ErroDoDrive('Não achei fotos nessa pasta. Confira se ela está compartilhada como "Qualquer pessoa com o link".');
  }
  return { nome: raiz.name, fotos, videos };
}

export async function baixarOriginal(driveId: string) {
  const r = await pedir(`/${driveId}`, { alt: 'media' });
  if (!r.ok) throw new ErroDoDrive(await explicar(r));
  return Buffer.from(await r.arrayBuffer());
}

// Prévia que o próprio Google gera: serve para formatos que não conseguimos abrir (HEIC, RAW).
export async function baixarPrevia(driveId: string) {
  const r = await pedir(`/${driveId}`, { fields: 'thumbnailLink' });
  if (!r.ok) throw new ErroDoDrive(await explicar(r));
  const { thumbnailLink } = (await r.json()) as { thumbnailLink?: string };
  if (!thumbnailLink) throw new ErroDoDrive('Formato de foto não suportado.');
  const p = await fetch(thumbnailLink.replace(/=s\d+$/, '=s2400'), { cache: 'no-store', signal: AbortSignal.timeout(30000) });
  if (!p.ok) throw new ErroDoDrive('Formato de foto não suportado.');
  return Buffer.from(await p.arrayBuffer());
}
