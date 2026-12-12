'use client';

import { useState } from 'react';

export default function CopiarLink({ caminho }: { caminho: string }) {
  const [texto, setTexto] = useState('Copiar link');
  async function copiar() {
    const link = location.origin + caminho;
    try {
      await navigator.clipboard.writeText(link);
      setTexto('Link copiado');
      setTimeout(() => setTexto('Copiar link'), 2000);
    } catch {
      window.prompt('Copie o link:', link);
    }
  }
  return <button type="button" className="botao" onClick={copiar}>{texto}</button>;
}
