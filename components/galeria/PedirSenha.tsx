/* eslint-disable @next/next/no-img-element */
'use client';

import { useActionState } from 'react';
import { abrirComSenha } from '@/app/galeria/acoes';

export default function PedirSenha({ slug }: { slug: string }) {
  const [erro, enviar, pendente] = useActionState(abrirComSenha, '');
  return (
    <main className="tela-estado">
      <img src="/galeria/logo-azul.png" alt="à primeira vista" />
      <h1>Suas fotos estão prontas</h1>
      <p>Digite a senha que você recebeu para abrir o álbum.</p>
      <form className="senha" action={enviar}>
        <input type="hidden" name="slug" value={slug} />
        <input type="password" name="senha" aria-label="Senha do álbum" placeholder="Senha" required autoFocus />
        <button className="botao botao-azul" disabled={pendente}>{pendente ? 'Abrindo…' : 'Abrir álbum'}</button>
        <span className="erro" role="status">{!pendente && erro}</span>
      </form>
    </main>
  );
}
