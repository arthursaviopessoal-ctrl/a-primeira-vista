'use client';

import { startTransition, useActionState } from 'react';
import type { Resposta } from '@/app/painel/acoes';

// Formulário que mostra a resposta do servidor e trava o botão enquanto envia.
export default function Formulario({
  acao, botao, enviando, classe = 'botao', confirmar, children,
}: {
  acao: (anterior: Resposta, f: FormData) => Promise<Resposta>;
  botao: string;
  enviando: string;
  classe?: string;
  confirmar?: string;
  children?: React.ReactNode;
}) {
  const [resposta, enviar, pendente] = useActionState(acao, null);
  return (
    <form
      action={enviar}
      onSubmit={(e) => {
        // Envia por aqui para o React não limpar os campos quando dá erro.
        e.preventDefault();
        if (pendente || (confirmar && !window.confirm(confirmar))) return;
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
    >
      {children}
      <button className={classe} disabled={pendente}>{pendente ? enviando : botao}</button>
      <p className={`aviso ${resposta?.erro ? 'erro' : 'ok'}`} role="status">{!pendente && (resposta?.erro || resposta?.ok)}</p>
    </form>
  );
}
