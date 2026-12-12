/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import { IconeBaixar } from './icones';
import type { FotoNumerada } from './mosaico';

function tamanho(bytes: number) {
  if (!bytes) return '';
  return bytes >= 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.round(bytes / 1e3)} KB`;
}

const Seta = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

// Foto em tela cheia. `atual` nulo significa fechado.
export default function Visor({ fotos, atual, ir, fechar }: { fotos: FotoNumerada[]; atual: number | null; ir: (i: number) => void; fechar: () => void }) {
  const aberto = atual !== null;
  const [ultima, setUltima] = useState(0);
  if (aberto && ultima !== atual) setUltima(atual); // mantém a foto durante a animação de fechar
  const i = atual ?? ultima;
  const f = fotos[i];
  const [carregada, setCarregada] = useState('');
  const toque = useRef<{ x: number; y: number } | null>(null);
  const botaoFechar = useRef<HTMLButtonElement>(null);
  const mover = (d: number) => ir((i + d + fotos.length) % fotos.length);

  useEffect(() => {
    if (!aberto) return;
    for (const d of [1, -1]) new Image().src = fotos[(i + d + fotos.length) % fotos.length].tela;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') ir((i - 1 + fotos.length) % fotos.length);
      if (e.key === 'ArrowRight') ir((i + 1) % fotos.length);
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [aberto, i, fotos, ir, fechar]);

  useEffect(() => {
    document.body.classList.toggle('travado', aberto);
    if (!aberto) return;
    const antes = document.activeElement as HTMLElement | null;
    botaoFechar.current?.focus({ preventScroll: true });
    return () => antes?.focus?.({ preventScroll: true });
  }, [aberto]);

  return (
    <div
      className={`visor${aberto ? ' aberto' : ''}`} role="dialog" aria-modal="true" aria-label="Foto em tela cheia" aria-hidden={!aberto}
      onTouchStart={(e) => { toque.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }}
      onTouchEnd={(e) => {
        if (!toque.current) return;
        const dx = e.changedTouches[0].clientX - toque.current.x;
        const dy = e.changedTouches[0].clientY - toque.current.y;
        toque.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mover(dx < 0 ? 1 : -1);
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) fechar();
      }}
    >
      <div className="visor-topo">
        <div className="visor-info">
          <span>{i + 1} de {fotos.length}</span>
          {f.secao && <span className="etiqueta">{f.secao}</span>}
        </div>
        <div className="visor-acoes">
          <a className="botao botao-branco botao-pequeno" href={f.original}><IconeBaixar /><span>Baixar <span className="longo">foto</span></span></a>
          <button ref={botaoFechar} className="circulo" aria-label="Fechar" onClick={fechar}><Seta d="M6 6l12 12M18 6L6 18" /></button>
        </div>
      </div>
      <div className="visor-palco" onClick={(e) => { if (e.target === e.currentTarget) fechar(); }}>
        <button className="circulo visor-seta ant" aria-label="Foto anterior" onClick={() => mover(-1)}><Seta d="M15 5l-7 7 7 7" /></button>
        {aberto || carregada ? (
          <img key={f.tela} src={f.tela} alt={[f.secao, `foto ${i + 1}`].filter(Boolean).join(', ')} className={carregada === f.tela ? '' : 'trocando'} onLoad={() => setCarregada(f.tela)} />
        ) : null}
        <button className="circulo visor-seta prox" aria-label="Próxima foto" onClick={() => mover(1)}><Seta d="M9 5l7 7-7 7" /></button>
      </div>
      <div className="visor-base">{[f.nome, tamanho(f.tamanho)].filter(Boolean).join(' · ')}</div>
    </div>
  );
}
