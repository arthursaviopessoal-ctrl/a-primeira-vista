'use client';
/* eslint-disable @next/next/no-img-element -- fotos já otimizadas em public/portfolio */

import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO, foto, fotoSrcSet } from '@/lib/portfolio';

const dois = (n: number) => String(n).padStart(2, '0');

export default function Carrossel() {
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const [aberta, setAberta] = useState<number | null>(null);
  const arrasto = useRef<{ x: number; scroll: number; inicio: number; moveu: boolean } | null>(null);
  // Foto para onde o carrossel está indo (enquanto desliza), para cliques rápidos não se perderem
  const destino = useRef<number | null>(null);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const total = PORTFOLIO.length;

  // Distância de cada foto até a linha onde ela "encaixa" (a margem esquerda)
  const distancia = (el: HTMLDivElement, slide: Element) =>
    slide.getBoundingClientRect().left - el.getBoundingClientRect().left - parseFloat(getComputedStyle(el).paddingLeft);

  // Qual foto está encaixada agora
  const atualizar = useCallback(() => {
    const el = trilho.current;
    if (!el) return;
    let melhor = 0;
    let menor = Infinity;
    Array.from(el.children).forEach((s, i) => {
      const d = Math.abs(distancia(el, s));
      if (d < menor) { menor = d; melhor = i; }
    });
    const noFim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (noFim) melhor = total - 1;
    const d = destino.current;
    if (d !== null && (noFim || Math.abs(distancia(el, el.children[d])) < 2)) destino.current = null;
    setAtual(melhor);
  }, [total]);

  const irPara = (i: number) => {
    const el = trilho.current;
    if (!el) return;
    const alvo = Math.max(0, Math.min(total - 1, i));
    destino.current = alvo;
    if (espera.current) clearTimeout(espera.current);
    espera.current = setTimeout(() => { destino.current = null; }, 1500);
    el.scrollTo({ left: Math.round(el.scrollLeft + distancia(el, el.children[alvo])), behavior: 'smooth' });
  };

  const passo = (n: number) => irPara((destino.current ?? atual) + n);

  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    el.addEventListener('scroll', atualizar, { passive: true });
    return () => el.removeEventListener('scroll', atualizar);
  }, [atualizar]);

  // Arrastar com o mouse no computador (no celular o dedo já rola sozinho)
  const aoApertar = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !trilho.current) return;
    arrasto.current = { x: e.clientX, scroll: trilho.current.scrollLeft, inicio: destino.current ?? atual, moveu: false };
    trilho.current.classList.add('arrastando');
  };
  const aoMover = (e: React.PointerEvent) => {
    const a = arrasto.current;
    if (!a || !trilho.current) return;
    const dx = e.clientX - a.x;
    if (Math.abs(dx) > 5) a.moveu = true;
    trilho.current.scrollLeft = a.scroll - dx;
  };
  const aoSoltar = () => {
    const a = arrasto.current;
    if (!a || !trilho.current) return;
    const el = trilho.current;
    if (a.moveu) {
      const dir = el.scrollLeft - a.scroll;
      irPara(a.inicio + (dir > 60 ? 1 : dir < -60 ? -1 : 0));
      // Só volta o encaixe automático depois que a foto terminar de deslizar
      setTimeout(() => el.classList.remove('arrastando'), 700);
    } else {
      el.classList.remove('arrastando');
    }
    setTimeout(() => { arrasto.current = null; }, 0);
  };

  // Teclado e rolagem da página com a foto aberta em tela cheia
  useEffect(() => {
    if (aberta === null) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberta(null);
      if (e.key === 'ArrowRight') setAberta((i) => (i === null ? i : (i + 1) % total));
      if (e.key === 'ArrowLeft') setAberta((i) => (i === null ? i : (i - 1 + total) % total));
    };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tecla);
      document.body.style.overflow = '';
    };
  }, [aberta, total]);

  const toque = useRef<number | null>(null);

  return (
    <div className="carrossel">
      <div
        className="carrossel-trilho"
        ref={trilho}
        onPointerDown={aoApertar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerLeave={aoSoltar}
      >
        {PORTFOLIO.map((f, i) => (
          <figure key={f.nome} className="carrossel-slide">
            <button
              type="button"
              className="carrossel-foto"
              onClick={() => { if (!arrasto.current?.moveu) setAberta(i); }}
              aria-label={`Ampliar foto: ${f.legenda}`}
            >
              <img
                src={foto(f.nome, 1600)}
                srcSet={fotoSrcSet(f.nome)}
                sizes="(max-width: 700px) 86vw, 62vw"
                alt={f.alt}
                loading={i < 2 ? 'eager' : 'lazy'}
                draggable={false}
              />
            </button>
            <figcaption>
              <span className="mono">{dois(i + 1)}</span> {f.legenda}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="container carrossel-controles">
        <span className="mono carrossel-contagem">
          {dois(atual + 1)} <span>/ {dois(total)}</span>
        </span>
        <div className="carrossel-barra" aria-hidden="true">
          <span style={{ width: `${((atual + 1) / total) * 100}%` }} />
        </div>
        <div className="carrossel-setas">
          <button type="button" onClick={() => passo(-1)} disabled={atual === 0} aria-label="Foto anterior">←</button>
          <button type="button" onClick={() => passo(1)} disabled={atual === total - 1} aria-label="Próxima foto">→</button>
        </div>
      </div>

      {aberta !== null && (
        <div
          className="visor"
          role="dialog"
          aria-modal="true"
          aria-label={PORTFOLIO[aberta].legenda}
          onClick={() => setAberta(null)}
          onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (toque.current === null) return;
            const dx = e.changedTouches[0].clientX - toque.current;
            toque.current = null;
            if (Math.abs(dx) > 50) setAberta((aberta + (dx < 0 ? 1 : -1) + total) % total);
          }}
        >
          <img src={foto(PORTFOLIO[aberta].nome, 1600)} alt={PORTFOLIO[aberta].alt} onClick={(e) => e.stopPropagation()} />
          <div className="visor-rodape mono">
            {dois(aberta + 1)} / {dois(total)} · {PORTFOLIO[aberta].legenda}
          </div>
          <button type="button" className="visor-fechar" aria-label="Fechar">✕</button>
          <button
            type="button"
            className="visor-seta esq"
            aria-label="Foto anterior"
            onClick={(e) => { e.stopPropagation(); setAberta((aberta - 1 + total) % total); }}
          >←</button>
          <button
            type="button"
            className="visor-seta dir"
            aria-label="Próxima foto"
            onClick={(e) => { e.stopPropagation(); setAberta((aberta + 1) % total); }}
          >→</button>
        </div>
      )}
    </div>
  );
}
