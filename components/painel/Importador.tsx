'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

const SIMULTANEAS = 3;

// Importa as fotos que faltam, algumas por vez, enquanto a página está aberta.
export default function Importador({ pendentes, comErro, total }: { pendentes: string[]; comErro: { id: string; nome: string; erro: string }[]; total: number }) {
  const router = useRouter();
  const [rodando, setRodando] = useState(false);
  const [feitas, setFeitas] = useState(0);
  const [lote, setLote] = useState(0);
  const [falha, setFalha] = useState('');
  const ocupado = useRef(false);

  const importar = useCallback(async (ids: string[]) => {
    if (ocupado.current || !ids.length) return;
    ocupado.current = true;
    setRodando(true);
    setFeitas(0);
    setLote(ids.length);
    setFalha('');
    const fila = [...ids];
    let parou = '';
    const trabalhar = async () => {
      while (fila.length && !parou) {
        const id = fila.shift()!;
        try {
          const r = await fetch(`/api/painel/fotos/${id}`, { method: 'POST' });
          if (r.status === 401) parou = 'Sua sessão terminou. Entre de novo para continuar.';
        } catch {
          parou = 'A conexão caiu. As fotos que já entraram estão salvas.';
        }
        if (!parou) setFeitas((n) => n + 1);
      }
    };
    await Promise.all(Array.from({ length: SIMULTANEAS }, trabalhar));
    ocupado.current = false;
    setFalha(parou);
    setRodando(false);
    router.refresh();
  }, [router]);

  // Começa sozinho quando há fotos novas.
  const assinatura = pendentes.join();
  const iniciada = useRef('');
  useEffect(() => {
    if (!assinatura || iniciada.current === assinatura) return;
    iniciada.current = assinatura;
    void importar(assinatura.split(','));
  }, [assinatura, importar]);

  useEffect(() => {
    if (!rodando) return;
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [rodando]);

  if (rodando) {
    return (
      <section className="cartao" aria-live="polite">
        <h2>Importando do Drive</h2>
        <progress value={feitas} max={lote} />
        <p>{feitas} de {lote} fotos. Deixe esta página aberta até terminar.</p>
      </section>
    );
  }
  const faltam = [...pendentes, ...comErro.map((f) => f.id)];
  if (!faltam.length) return null;
  return (
    <section className="cartao alerta">
      <h2>{faltam.length} de {total} fotos não entraram</h2>
      {falha && <p>{falha}</p>}
      {comErro.length > 0 && <ul>{comErro.slice(0, 8).map((f) => <li key={f.id}><strong>{f.nome}</strong>: {f.erro}</li>)}</ul>}
      <button className="botao" onClick={() => importar(faltam)}>Tentar de novo</button>
    </section>
  );
}
