export type FotoDaGaleria = { nome: string; secao: string; tamanho: number; r: number; cor: string; mini: string; tela: string; original: string; sugerida: boolean };
export type FotoNumerada = FotoDaGaleria & { i: number };
type Peca = { f: FotoNumerada; w: number; h: number };

// Linhas com todas as fotos na mesma altura, preenchendo a largura,
// com uma foto horizontal em destaque de tempos em tempos.
export function planejar(lista: FotoNumerada[], W: number, vao: number, alturaDaTela: number): Peca[][] {
  const alvo = W >= 1100 ? 360 : W >= 760 ? 280 : W >= 480 ? 200 : 150;
  const blocos: Peca[][] = [];
  // Ambiente com 4+ fotos já abre com uma foto grande; depois, uma a cada 2 linhas.
  let i = 0;
  let linhasDesdeDestaque = lista.length >= 4 ? 2 : 0;
  while (i < lista.length) {
    const f = lista[i];
    if (linhasDesdeDestaque >= 2 && f.r >= 1.25 && lista.length - i > 1) {
      blocos.push([{ f, w: W, h: Math.min(W / f.r, alturaDaTela * 0.82) }]);
      linhasDesdeDestaque = 0;
      i++;
      continue;
    }
    const linha: FotoNumerada[] = [];
    let soma = 0;
    while (i < lista.length) {
      linha.push(lista[i]);
      soma += lista[i].r;
      i++;
      if (soma * alvo + vao * (linha.length - 1) >= W) break;
    }
    const h = Math.min((W - vao * (linha.length - 1)) / soma, alvo * 1.35);
    blocos.push(linha.map((x) => ({ f: x, w: x.r * h, h })));
    linhasDesdeDestaque++;
  }

  // Última linha incompleta: junta com a anterior ou redistribui as fotos
  // das duas últimas linhas para elas ficarem parecidas.
  const ehLinha = (b?: Peca[]) => Boolean(b) && !(b!.length === 1 && b![0].w >= W - 1);
  const largura = (b: Peca[]) => b.reduce((s, p) => s + p.w, 0) + vao * (b.length - 1);
  const ult = blocos[blocos.length - 1];
  const pen = blocos[blocos.length - 2];
  if (ehLinha(ult) && ehLinha(pen) && largura(ult) < W - 1) {
    const todas = [...pen, ...ult].map((p) => p.f);
    const justificar = (fs: FotoNumerada[]) => {
      const h = (W - vao * (fs.length - 1)) / fs.reduce((s, f) => s + f.r, 0);
      return { h, pecas: fs.map((f) => ({ f, w: f.r * h, h })) };
    };
    const ok = (h: number) => h >= alvo * 0.55 && h <= alvo * 1.6;
    let melhor = { custo: 1 + (W - largura(ult)) / W, blocos: [pen, ult] };
    const junta = justificar(todas);
    if (ok(junta.h)) {
      const custo = Math.abs(junta.h - alvo) / alvo + 0.15;
      if (custo < melhor.custo) melhor = { custo, blocos: [junta.pecas] };
    }
    for (let k = 1; k < todas.length; k++) {
      const a = justificar(todas.slice(0, k));
      const b = justificar(todas.slice(k));
      if (!ok(a.h) || !ok(b.h)) continue;
      const custo = (Math.abs(a.h - alvo) + Math.abs(b.h - alvo)) / alvo / 2 + (Math.abs(a.h - b.h) / alvo) * 0.5;
      if (custo < melhor.custo) melhor = { custo, blocos: [a.pecas, b.pecas] };
    }
    blocos.splice(-2, 2, ...melhor.blocos);
  }
  return blocos;
}
