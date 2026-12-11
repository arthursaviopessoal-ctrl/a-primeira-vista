#!/usr/bin/env node
// Cria um álbum da galeria a partir de uma pasta de fotos.
//
//   npm run album
//   npm run album -- "/caminho/da/pasta" --titulo "Casa Ponta Verde" --local "Maceió, AL"
//
// Para cada foto gera uma versão para a tela (2400px) e uma miniatura (1000px),
// junta os originais num ZIP e sobe tudo para o Vercel Blob.
// No fim mostra o link do álbum, pronto para mandar ao cliente.
//
// Teste sem subir nada: --saida-local ../../public/galeria/demo

import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import archiver from 'archiver';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SITE = 'https://www.fotoaprimeiravista.com.br';
const EXTENSOES = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.heic', '.heif']);
const LARGURA_TELA = 2400;
const LARGURA_MINI = 1000;

// ─── utilidades ───────────────────────────────────────────────

function carregarEnv() {
  for (const nome of ['.env.local', '.env']) {
    const arq = path.join(AQUI, nome);
    if (!fs.existsSync(arq)) continue;
    for (const linha of fs.readFileSync(arq, 'utf8').split(/\r?\n/)) {
      const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  }
}

function lerArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const chave = a.slice(2);
      const prox = argv[i + 1];
      if (prox === undefined || prox.startsWith('--')) args[chave] = true;
      else { args[chave] = prox; i++; }
    } else args._.push(a);
  }
  return args;
}

function slugify(txt) {
  return txt.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'album';
}

function codigoAleatorio(n = 6) {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(n), b => abc[b % abc.length]).join('');
}

function tamanhoLegivel(bytes) {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(1).replace('.', ',') + ' GB';
  if (bytes >= 1e6) return Math.round(bytes / 1e6) + ' MB';
  return Math.max(1, Math.round(bytes / 1e3)) + ' KB';
}

function nomeArquivoSeguro(nome) {
  const ext = path.extname(nome).toLowerCase();
  return slugify(path.basename(nome, path.extname(nome))) + ext;
}

async function emLotes(itens, limite, fn) {
  const resultados = new Array(itens.length);
  let proximo = 0;
  async function trabalhador() {
    while (proximo < itens.length) {
      const i = proximo++;
      resultados[i] = await fn(itens[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limite, itens.length) }, trabalhador));
  return resultados;
}

function barra(feito, total, rotulo) {
  const largura = 24;
  const cheio = Math.round((feito / total) * largura);
  process.stdout.write(`\r  ${rotulo} [${'█'.repeat(cheio)}${'░'.repeat(largura - cheio)}] ${feito}/${total}   `);
  if (feito === total) process.stdout.write('\n');
}

// HEIC do iPhone: o sharp não lê, então o macOS converte antes.
function lerImagem(arquivo, tmpDir) {
  const ext = path.extname(arquivo).toLowerCase();
  if (ext === '.heic' || ext === '.heif') {
    const destino = path.join(tmpDir, path.basename(arquivo, ext) + '-' + codigoAleatorio(4) + '.jpg');
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '95', arquivo, '--out', destino], { stdio: 'ignore' });
    return destino;
  }
  return arquivo;
}

// ─── destinos: Vercel Blob ou pasta local (teste) ─────────────

async function criarDestino(args, slug) {
  if (args['saida-local']) {
    const base = path.resolve(process.cwd(), String(args['saida-local']));
    await fsp.rm(base, { recursive: true, force: true });
    await fsp.mkdir(base, { recursive: true });
    return {
      tipo: 'local',
      base,
      async enviar(caminho, conteudo) {
        const destino = path.join(base, caminho);
        await fsp.mkdir(path.dirname(destino), { recursive: true });
        if (typeof conteudo === 'string' && fs.existsSync(conteudo)) await fsp.copyFile(conteudo, destino);
        else await fsp.writeFile(destino, conteudo);
        return caminho; // relativo ao album.json
      },
    };
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error('\n✖ Falta o token do Vercel Blob.');
    console.error('  Crie o arquivo ferramentas/galeria/.env.local com a linha:');
    console.error('  BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...\n  (veja o LEIA-ME.md)\n');
    process.exit(1);
  }
  const { put } = await import('@vercel/blob');
  const prefixo = `galerias/${slug}/`;
  return {
    tipo: 'blob',
    async enviar(caminho, conteudo, contentType) {
      let corpo = conteudo;
      let tamanho = Buffer.isBuffer(conteudo) ? conteudo.length : 0;
      if (typeof conteudo === 'string') {
        tamanho = (await fsp.stat(conteudo)).size;
        corpo = fs.createReadStream(conteudo);
      }
      for (let tentativa = 1; ; tentativa++) {
        try {
          const r = await put(prefixo + caminho, corpo, {
            access: 'public',
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType,
            cacheControlMaxAge: caminho === 'album.json' ? 60 : 60 * 60 * 24 * 365,
            multipart: tamanho > 50e6,
          });
          return r.url;
        } catch (e) {
          if (tentativa >= 3) throw e;
          await new Promise(res => setTimeout(res, 1500 * tentativa));
          if (typeof conteudo === 'string') corpo = fs.createReadStream(conteudo);
        }
      }
    },
  };
}

// ─── principal ────────────────────────────────────────────────

async function main() {
  carregarEnv();
  const args = lerArgs(process.argv.slice(2));
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const perguntar = async (texto, padrao = '') => {
    const r = (await rl.question(padrao ? `${texto} (${padrao}): ` : `${texto}: `)).trim();
    return r || padrao;
  };

  console.log('\n  à primeira vista — novo álbum\n');

  let pasta = args._[0] || await perguntar('Arraste a pasta das fotos para cá e aperte Enter');
  pasta = pasta.replace(/^['"]|['"]$/g, '').replace(/\\ /g, ' ').trim();
  if (!pasta || !fs.existsSync(pasta) || !fs.statSync(pasta).isDirectory()) {
    console.error(`\n✖ Pasta não encontrada: ${pasta}\n`);
    process.exit(1);
  }

  // Fotos soltas na pasta vêm primeiro; cada subpasta vira um ambiente
  // ("01 Sala", "02 Banheiro"… — o número só serve para ordenar).
  const ordenar = (a, b) => a.localeCompare(b, 'pt-BR', { numeric: true });
  const ehFoto = n => !n.startsWith('.') && EXTENSOES.has(path.extname(n).toLowerCase());
  const entradas = await fsp.readdir(pasta, { withFileTypes: true });
  const itens = [];
  for (const n of entradas.filter(e => e.isFile() && ehFoto(e.name)).map(e => e.name).sort(ordenar)) {
    itens.push({ arquivo: path.join(pasta, n), secao: '' });
  }
  const subpastas = entradas.filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => e.name).sort(ordenar);
  for (const sub of subpastas) {
    const nomeSecao = sub.replace(/^\s*\d+\s*[-_.)]?\s*/, '').trim() || sub;
    const fotosSub = (await fsp.readdir(path.join(pasta, sub))).filter(ehFoto).sort(ordenar);
    for (const n of fotosSub) itens.push({ arquivo: path.join(pasta, sub, n), secao: nomeSecao });
  }
  const arquivos = itens.map(it => it.arquivo);
  if (!arquivos.length) {
    console.error('\n✖ Nenhuma foto (JPG, PNG, HEIC…) nessa pasta.\n');
    process.exit(1);
  }
  const secoes = [...new Set(itens.map(it => it.secao).filter(Boolean))];
  console.log(`  ${arquivos.length} fotos encontradas` + (secoes.length ? ` em ${secoes.length} ambientes: ${secoes.join(', ')}.` : '.') + '\n');

  const titulo = args.titulo || await perguntar('Nome do álbum', path.basename(pasta));
  const local = args.local ?? await perguntar('Local (opcional, ex: Ponta Verde, Maceió)');
  const hoje = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const data = args.data || await perguntar('Data', hoje);
  rl.close();

  const slug = args.slug ? slugify(String(args.slug)) : `${slugify(titulo)}-${codigoAleatorio()}`;
  const destino = await criarDestino(args, slug);
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'galeria-'));

  try {
    // 1. Processar e enviar cada foto
    const nomesUsados = new Set();
    let feitos = 0;
    barra(0, arquivos.length, 'Fotos   ');
    const fotos = await emLotes(arquivos, 3, async (arquivo, i) => {
      const fonte = lerImagem(arquivo, tmpDir);
      const img = sharp(fonte, { failOn: 'none' }).rotate();
      const meta = await img.metadata();
      const girada = (meta.orientation || 1) >= 5;
      const w = girada ? meta.height : meta.width;
      const h = girada ? meta.width : meta.height;

      const tela = await sharp(fonte, { failOn: 'none' }).rotate()
        .resize({ width: LARGURA_TELA, height: LARGURA_TELA, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 84, mozjpeg: true, progressive: true })
        .toBuffer({ resolveWithObject: true });
      const mini = await sharp(tela.data)
        .resize({ width: LARGURA_MINI, height: LARGURA_MINI * 2, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 78, mozjpeg: true, progressive: true }).toBuffer();
      const { dominant } = await sharp(mini).stats();

      const secao = itens[i].secao;
      const pastaZip = secao ? `${slugify(secao)}/` : '';
      let nome = nomeArquivoSeguro(path.basename(arquivo));
      while (nomesUsados.has(pastaZip + nome)) nome = nome.replace(/(\.[a-z]+)$/, `-${i + 1}$1`);
      nomesUsados.add(pastaZip + nome);
      const numero = String(i + 1).padStart(3, '0');
      const ext = path.extname(nome).toLowerCase();
      const tipoOriginal = { '.png': 'image/png', '.webp': 'image/webp', '.tif': 'image/tiff', '.tiff': 'image/tiff' }[ext] || 'image/jpeg';
      const tamanhoOriginal = (await fsp.stat(arquivo)).size;

      const [urlTela, urlMini, urlOriginal] = await Promise.all([
        destino.enviar(`tela/${numero}.jpg`, tela.data, 'image/jpeg'),
        destino.enviar(`mini/${numero}.jpg`, mini, 'image/jpeg'),
        destino.enviar(`original/${pastaZip}${nome}`, arquivo, tipoOriginal),
      ]);

      barra(++feitos, arquivos.length, 'Fotos   ');
      return {
        w, h,
        cor: `rgb(${dominant.r},${dominant.g},${dominant.b})`,
        mini: urlMini,
        tela: urlTela,
        original: urlOriginal,
        nome,
        caminhoZip: (secao ? secao.replace(/[\/\\:*?"<>|]/g, '-') + '/' : '') + nome,
        secao,
        tamanho: tamanhoOriginal,
      };
    });

    // 2. ZIP com todos os originais
    process.stdout.write('  ZIP      montando…');
    const nomeZip = `${slugify(titulo)}.zip`;
    const caminhoZip = path.join(tmpDir, nomeZip);
    await new Promise((resolve, reject) => {
      const saida = fs.createWriteStream(caminhoZip);
      const zip = archiver('zip', { store: true });
      saida.on('close', resolve);
      zip.on('error', reject);
      zip.pipe(saida);
      arquivos.forEach((arq, i) => zip.file(arq, { name: fotos[i].caminhoZip }));
      zip.finalize();
    });
    const tamanhoZip = (await fsp.stat(caminhoZip)).size;
    process.stdout.write(`\r  ZIP      enviando ${tamanhoLegivel(tamanhoZip)}…      `);
    const urlZip = await destino.enviar(nomeZip, caminhoZip, 'application/zip');
    process.stdout.write(`\r  ZIP      pronto (${tamanhoLegivel(tamanhoZip)})            \n`);

    // 3. album.json
    const capa = args.capa ? Math.max(0, Math.min(fotos.length - 1, Number(args.capa) - 1)) : 0;
    const album = {
      versao: 1,
      titulo,
      local: local || '',
      data: data || '',
      criadoEm: new Date().toISOString(),
      capa,
      secoes,
      zip: { url: urlZip, nome: nomeZip, tamanho: tamanhoZip },
      fotos,
    };
    await destino.enviar('album.json', Buffer.from(JSON.stringify(album)), 'application/json');

    console.log('\n  ✔ Álbum pronto!\n');
    if (destino.tipo === 'blob') {
      const base = fotos[0].tela.slice(0, fotos[0].tela.indexOf('/galerias/'));
      await garantirConfig(base);
      console.log(`  Link para o cliente:\n\n    ${SITE}/galeria/${slug}\n`);
    } else {
      console.log(`  Arquivos salvos em: ${destino.base}\n`);
    }
  } finally {
    await fsp.rm(tmpDir, { recursive: true, force: true });
  }
}

// A página precisa saber o endereço do seu Blob. Na primeira vez o script
// grava isso em public/galeria/config.js; aí é só dar commit + push uma única vez.
async function garantirConfig(base) {
  const arq = path.resolve(AQUI, '../../public/galeria/config.js');
  const conteudo = `// Gerado pelo ferramentas/galeria/novo-album.mjs\nwindow.GALERIA_BLOB = ${JSON.stringify(base)};\n`;
  const atual = fs.existsSync(arq) ? await fsp.readFile(arq, 'utf8') : '';
  if (atual.includes(JSON.stringify(base))) return;
  await fsp.writeFile(arq, conteudo);
  console.log('  ⚠ Primeira vez: o arquivo public/galeria/config.js foi atualizado.');
  console.log('    Faça commit + push dele no GitHub Desktop antes de mandar o link.\n');
}

main().catch(e => {
  console.error('\n✖ Deu erro:', e.message || e);
  process.exit(1);
});
