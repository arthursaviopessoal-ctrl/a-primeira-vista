/* eslint-disable @next/next/no-img-element */
import { redirect } from 'next/navigation';
import { entrar } from '../acoes';
import Formulario from '@/components/painel/Formulario';
import { enderecoDoBanco } from '@/lib/db';
import { estaLogado } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';

export default async function Entrar() {
  const faltando = [
    !process.env.PAINEL_SENHA && 'PAINEL_SENHA',
    !enderecoDoBanco() && 'DATABASE_URL',
  ].filter(Boolean);
  if (!faltando.length && (await estaLogado())) redirect('/painel');

  return (
    <main className="entrar">
      <img src="/galeria/logo-azul.png" alt="à primeira vista" />
      {faltando.length ? (
        <div className="cartao alerta">
          <h1>Falta configurar</h1>
          <p>Estas variáveis não chegaram neste deploy: <strong>{faltando.join(', ')}</strong>. Confira na Vercel e faça um novo deploy.</p>
        </div>
      ) : (
        <div className="cartao">
          <h1>Painel de entregas</h1>
          <Formulario acao={entrar} botao="Entrar" enviando="Entrando…">
            <label>Senha<input type="password" name="senha" autoComplete="current-password" required autoFocus /></label>
          </Formulario>
        </div>
      )}
    </main>
  );
}
