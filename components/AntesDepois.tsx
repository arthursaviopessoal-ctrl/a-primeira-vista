'use client';
/* eslint-disable @next/next/no-img-element -- fotos já otimizadas em public */

import { useState } from 'react';

// Comparação com divisória: arraste para ver o antes e o depois.
export default function AntesDepois({ antes, depois, local }: { antes: string; depois: string; local: string }) {
  const [pos, setPos] = useState(50);

  return (
    <div className="comparador" style={{ '--pos': `${pos}%` } as React.CSSProperties}>
      <img src={depois} alt={`Foto profissional: ${local}`} className="comparador-depois" draggable={false} />
      <div className="comparador-antes">
        <img src={antes} alt={`Foto de celular: ${local}`} draggable={false} />
      </div>
      <span className="comparador-tag mono antes">Antes</span>
      <span className="comparador-tag mono depois">Depois</span>
      <span className="comparador-linha" aria-hidden="true"><span>↔</span></span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Comparar antes e depois: ${local}`}
      />
    </div>
  );
}
