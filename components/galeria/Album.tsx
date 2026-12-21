/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import IconeWhatsApp from '@/components/IconeWhatsApp';
import { WHATSAPP_NUMERO } from '@/lib/contato';
import { IconeBaixar } from './icones';
import { planejar, type FotoDaGaleria, type FotoNumerada } from './mosaico';
import Visor from './Visor';

export type VideoDoAlbum = { player: string; baixar: string; deitado: boolean };
type Props = { titulo: string; local: string; data: string; pasta: string; capa: number; previa: boolean; fotos: FotoDaGaleria[]; video: VideoDoAlbum | null };
type Grupo = { nome: string; id: string; fotos: FotoNumerada[] };

const SITE = 'https://www.fotoaprimeiravista.com.br';
const plural = (n: number) => `${n} ${n === 1 ? 'foto' : 'fotos'}`;

export default function Album({ titulo, local, data, pasta, capa, previa, fotos: recebidas, video }: Props) {
  const fotos = useMemo<FotoNumerada[]>(() => recebidas.map((f, i) => ({ ...f, i })), [recebidas]);
  // Agrupa por ambiente, na ordem em que aparecem
  const grupos = useMemo<Grupo[]>(() => {
    const mapa = new Map<string, FotoNumerada[]>();
    for (const f of fotos) mapa.set(f.secao, [...(mapa.get(f.secao) ?? []), f]);
    return [...mapa].map(([nome, lista], n) => ({ nome, id: `ambiente-${n + 1}`, fotos: lista }));
  }, [fotos]);
  const comNome = useMemo(() => grupos.filter((g) => g.nome), [grupos]);

  const sugeridas = useMemo(() => fotos.filter((f) => f.sugerida), [fotos]);

  // ─── Capa ───────────────────────────────────
  const fotoDaCapa = useRef<HTMLImageElement>(null);
  const [pronta, setPronta] = useState(false);
  useEffect(() => {
    const espera = setTimeout(() => setPronta(true), fotoDaCapa.current?.complete ? 50 : 4000);
    return () => clearTimeout(espera);
  }, []);

  // ─── Mosaico: mede a largura e recalcula ao redimensionar ───
  const area = useRef<HTMLDivElement>(null);
  const [medida, setMedida] = useState<{ W: number; vao: number; tela: number; dpr: number } | null>(null);
  useLayoutEffect(() => {
    const el = area.current!;
    const medir = () => {
      const estilo = getComputedStyle(el);
      const W = el.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      const mosaico = el.querySelector('.mosaico');
      const vao = (mosaico && parseFloat(getComputedStyle(mosaico).rowGap)) || 8;
      setMedida((m) => (m && Math.abs(m.W - W) < 1 ? m : { W, vao, tela: window.innerHeight, dpr: Math.min(window.devicePixelRatio || 1, 2) }));
    };
    medir();
    let t: ReturnType<typeof setTimeout>;
    const obs = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(medir, 150); });
    obs.observe(el);
    return () => { clearTimeout(t); obs.disconnect(); };
  }, []);

  // ─── Visor, com o botão "voltar" do celular fechando a foto ───
  const [atual, setAtual] = useState<number | null>(null);
  const abrir = useCallback((i: number) => {
    window.history.pushState({ visor: true }, '', `#foto-${i + 1}`);
    setAtual(i);
  }, []);
  const ir = useCallback((i: number) => {
    window.history.replaceState({ visor: true }, '', `#foto-${i + 1}`);
    setAtual(i);
  }, []);
  const fechar = useCallback(() => window.history.back(), []);
  useEffect(() => {
    const aoVoltar = () => {
      const m = location.hash.match(/^#foto-(\d+)$/);
      const i = m ? Number(m[1]) - 1 : -1;
      setAtual(i >= 0 && i < fotos.length ? i : null);
    };
    window.addEventListener('popstate', aoVoltar);
    const m = location.hash.match(/^#foto-(\d+)$/);
    if (m) {
      window.history.replaceState(null, '', location.pathname);
      abrir(Math.max(0, Math.min(fotos.length, Number(m[1])) - 1));
    }
    return () => window.removeEventListener('popstate', aoVoltar);
  }, [abrir, fotos.length]);

  const vistas = useRef(new Set<number>());
  const sugeridasVistas = useRef(new Set<number>());
  const mensagem = `Olá! Recebi o álbum "${titulo}" da À Primeira Vista e queria falar com vocês.`;

  return (
    <>
      <div className={`tela-estado carregando${pronta ? ' some' : ''}`} aria-hidden="true"><img src="/galeria/logo-azul.png" alt="" /></div>

      <header className={`capa${pronta ? ' pronta' : ''}`} style={{ background: fotos[capa].cor }}>
        <img ref={fotoDaCapa} className="capa-foto" src={fotos[capa].tela} alt="" fetchPriority="high" onLoad={() => setPronta(true)} onError={() => setPronta(true)} />
        <div className="capa-topo">
          <div className="container">
            <a href={SITE} target="_blank" rel="noopener" className="sobe d1"><img src="/galeria/logo-branca.png" alt="à primeira vista" /></a>
            <a className="botao botao-branco botao-pequeno sobe d1" href={pasta} target="_blank" rel="noopener"><IconeBaixar /><span>Baixar <span className="longo">todas</span></span></a>
          </div>
        </div>
        <div className="capa-texto">
          <div className="container">
            <span className="etiqueta sobe d1">Álbum de fotos · {plural(fotos.length)}{video && ' · vídeo tour'}</span>
            <h1 className="sobe d2">{titulo}</h1>
            <div className="capa-meta sobe d3">{[local, data].filter(Boolean).map((t) => <span key={t}>{t}</span>)}</div>
          </div>
        </div>
        <svg className="capa-seta" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </header>

      <main>
        {video && <VideoTour video={video} />}

        <section className="abertura">
          <div className="container">
            <h2>Suas fotos estão <span>prontas!</span></h2>
            <div>
              <p>
                {fotos.length === 1 ? 'É 1 foto' : `São ${fotos.length} fotos`} em alta resolução{comNome.length > 1 && ', separadas por ambiente'}. Toque em qualquer uma para ver em tela cheia e baixar, ou baixe todas de uma vez.
              </p>
              <div className="abertura-acoes">
                <a className="botao botao-azul" href={pasta} target="_blank" rel="noopener"><IconeBaixar />Baixar todas as fotos</a>
                <small>Abre a pasta no Google Drive</small>
              </div>
            </div>
          </div>
        </section>

        {sugeridas.length > 0 && (
          <section className="sugestoes">
            <div className="container">
              <div className="sugestoes-topo">
                <h2>{sugeridas.length > 1 ? 'Sugestões de capa para o seu Airbnb' : 'Sugestão de capa para o seu Airbnb'}</h2>
                <p>
                  {sugeridas.length > 1
                    ? 'Estas são as duas fotos que melhor mostram a beleza do seu espaço para o hóspede. Considere usá-las como capa do anúncio.'
                    : 'Esta é a foto que melhor mostra a beleza do seu espaço para o hóspede. Considere usá-la como capa do anúncio.'}
                </p>
              </div>
              <div className="sugestoes-fotos">
                {medida && emLinha(sugeridas, medida).map(({ f, w, h }, k) => (
                  <Peca key={f.i} f={f} w={w} h={h} atraso={k * 0.06} grande={Math.max(w, h) * medida.dpr > 1000} vistas={sugeridasVistas.current} abrir={abrir} />
                ))}
              </div>
            </div>
          </section>
        )}

        {comNome.length > 1 && <Menu grupos={comNome} />}

        <div className="container" ref={area}>
          {grupos.map((g) => (
            <section className="ambiente" id={g.id} key={g.id}>
              {g.nome && <div className="ambiente-topo"><h2>{g.nome}</h2><span>{plural(g.fotos.length)}</span></div>}
              <div className="mosaico">
                {medida && planejar(g.fotos, medida.W, medida.vao, medida.tela).map((linha) => (
                  <div className="linha" key={linha[0].f.i}>
                    {linha.map(({ f, w, h }, k) => (
                      <Peca key={f.i} f={f} w={w} h={h} atraso={k * 0.06} grande={Math.max(w, h) * medida.dpr > 1000} vistas={vistas.current} abrir={abrir} />
                    ))}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="fechamento">
          <div className="container">
            <h2>Gostou do resultado?</h2>
            <p>Se precisar de mais alguma coisa, é só chamar. E se conhecer alguém que quer mostrar o imóvel do jeito certo, indica a gente!</p>
            <div className="fechamento-acoes">
              <a className="botao botao-whats" href={`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noopener"><IconeWhatsApp />Falar no WhatsApp</a>
              <a className="botao botao-contorno" href={SITE} target="_blank" rel="noopener">Conhecer o site</a>
            </div>
          </div>
        </section>
        <footer className="rodape">
          <div className="container">
            <img src="/galeria/logo-branca.png" alt="à primeira vista" />
            <span>© {new Date().getFullYear()} à primeira vista · Fotografia e vídeo de imóveis</span>
          </div>
        </footer>
      </main>

      <Visor fotos={fotos} atual={atual} ir={ir} fechar={fechar} />
      {previa && <div className="previa">Prévia: este álbum ainda está fora do ar</div>}
    </>
  );
}

// Vídeo tour do Google Drive, dentro de uma moldura de celular.
// O player só carrega quando a seção chega perto da tela.
function VideoTour({ video }: { video: VideoDoAlbum }) {
  const secao = useRef<HTMLElement>(null);
  const [perto, setPerto] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPerto(true); obs.disconnect(); } }, { rootMargin: '400px 0px' });
    obs.observe(secao.current!);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={secao} className={`video-tour${video.deitado ? ' deitado' : ''}`}>
      <div className="container">
        <div className="video-texto">
          <span className="video-rotulo">Vídeo tour</span>
          <h2>Seu imóvel em <span>movimento.</span></h2>
          <p>Um passeio pelo espaço, pronto pra postar no Instagram, no Reels ou no seu anúncio. Dê o play aqui ou baixe o arquivo em alta qualidade.</p>
          <div className="abertura-acoes">
            <a className="botao botao-azul" href={video.baixar} target="_blank" rel="noopener"><IconeBaixar />Baixar o vídeo</a>
          </div>
        </div>
        <div className="celular" aria-label="Vídeo tour do imóvel">
          <span className="celular-botao b1" aria-hidden="true" />
          <span className="celular-botao b2" aria-hidden="true" />
          <span className="celular-botao b3" aria-hidden="true" />
          <div className="celular-tela">
            {perto && (
              <iframe
                src={video.player}
                title="Vídeo tour do imóvel"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
            <span className="celular-ilha" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

// Sugestões: lado a lado na mesma altura; no celular, uma embaixo da outra.
function emLinha(fotos: FotoNumerada[], { W, vao, tela }: { W: number; vao: number; tela: number }) {
  if (W < 600) return fotos.map((f) => ({ f, w: W, h: Math.min(W / f.r, W * 1.25) }));
  const soma = fotos.reduce((s, f) => s + f.r, 0);
  const h = Math.min((W - vao * (fotos.length - 1)) / soma, tela * 0.82);
  return fotos.map((f) => ({ f, w: f.r * h, h }));
}

function Peca({ f, w, h, atraso, grande, vistas, abrir }: { f: FotoNumerada; w: number; h: number; atraso: number; grande: boolean; vistas: Set<number>; abrir: (i: number) => void }) {
  const el = useRef<HTMLElement>(null);
  const [visivel, setVisivel] = useState(() => vistas.has(f.i));
  const [carregada, setCarregada] = useState(false);
  useEffect(() => {
    if (visivel) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vistas.add(f.i);
      setVisivel(true);
    }, { rootMargin: '0px 0px -5% 0px' });
    obs.observe(el.current!);
    return () => obs.disconnect();
  }, [visivel, vistas, f.i]);

  return (
    <figure
      ref={el} className={`peca${visivel ? ' visivel' : ''}`} role="button" tabIndex={0} aria-label={`Ver foto ${f.i + 1} em tela cheia`}
      style={{ width: Math.floor(w * 100) / 100, height: Math.round(h), background: f.cor, transitionDelay: `${atraso}s` }}
      onClick={() => abrir(f.i)}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) abrir(f.i); }}
    >
      <img src={grande ? f.tela : f.mini} alt={[f.secao, `foto ${f.i + 1}`].filter(Boolean).join(', ')} loading="lazy" decoding="async" className={carregada ? 'carregada' : ''} onLoad={() => setCarregada(true)} />
      <a className="peca-baixar" href={f.original} aria-label={`Baixar foto ${f.i + 1}`} onClick={(e) => e.stopPropagation()}><IconeBaixar /></a>
    </figure>
  );
}

// Menu de ambientes, fixo no topo
function Menu({ grupos }: { grupos: Grupo[] }) {
  const menu = useRef<HTMLElement>(null);
  const itens = useRef<HTMLDivElement>(null);
  const [fixo, setFixo] = useState(false);
  const [ativo, setAtivo] = useState('');

  useEffect(() => {
    const nav = menu.current!;
    const aoRolar = () => {
      setFixo(nav.getBoundingClientRect().top <= 0);
      const linha = nav.offsetHeight + window.innerHeight * 0.25;
      setAtivo(grupos.filter((g) => document.getElementById(g.id)!.getBoundingClientRect().top <= linha).at(-1)?.id ?? '');
    };
    const medir = () => {
      document.documentElement.style.setProperty('--altura-menu', `${nav.offsetHeight}px`);
      aoRolar();
    };
    medir();
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => {
      window.removeEventListener('resize', medir);
      window.removeEventListener('scroll', aoRolar);
    };
  }, [grupos]);

  useEffect(() => {
    const caixa = itens.current!;
    const b = caixa.querySelector<HTMLElement>('.ativo');
    if (b) caixa.scrollTo({ left: b.offsetLeft - caixa.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [ativo]);

  return (
    <nav ref={menu} className={`menu${fixo ? ' fixo' : ''}`} aria-label="Ambientes">
      <div className="container" ref={itens}>
        {grupos.map((g) => (
          <button key={g.id} className={`menu-btn${ativo === g.id ? ' ativo' : ''}`} onClick={() => document.getElementById(g.id)!.scrollIntoView({ behavior: 'smooth' })}>
            <span>{g.nome}</span><small>{g.fotos.length}</small>
          </button>
        ))}
      </div>
    </nav>
  );
}
