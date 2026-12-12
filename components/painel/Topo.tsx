/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { sair } from '@/app/painel/acoes';

export default function Topo() {
  return (
    <header className="topo">
      <Link href="/painel"><img src="/galeria/logo-azul.png" alt="à primeira vista, painel" /></Link>
      <form action={sair}><button className="link">Sair</button></form>
    </header>
  );
}
