/* eslint-disable @next/next/no-img-element */
import { WHATSAPP_NUMERO } from '@/lib/contato';

export default function NaoEncontrado() {
  return (
    <main className="tela-estado">
      <img src="/galeria/logo-azul.png" alt="à primeira vista" />
      <h1>Álbum não encontrado</h1>
      <p>Confira se o link está completo. Se continuar assim, chama a gente no WhatsApp que a gente reenvia.</p>
      <a className="botao botao-azul" href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener">Falar com a gente</a>
    </main>
  );
}
