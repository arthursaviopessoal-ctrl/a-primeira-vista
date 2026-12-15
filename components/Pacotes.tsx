'use client';

import { useState } from 'react';
import IconeWhatsApp from './IconeWhatsApp';
import { WHATSAPP_LINK } from '@/lib/contato';

const ABAS = [
  { id: 'airbnb', nome: 'Airbnb e temporada' },
  { id: 'corretor', nome: 'Corretor de imóveis' },
  { id: 'hotel', nome: 'Hotel, pousada e negócios' },
];

const ESPACOS = [
  'Hotéis', 'Pousadas', 'Resorts', 'Beach clubs', 'Restaurantes',
  'Coworkings', 'Clínicas', 'Salões', 'Espaços de eventos', 'Casas de festas',
];

function Botao({ texto }: { texto: string }) {
  return (
    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-azul">
      <IconeWhatsApp /> {texto}
    </a>
  );
}

export default function Pacotes() {
  const [aba, setAba] = useState('airbnb');

  return (
    <section className="secao" id="pacotes">
      <div className="container">
        <div className="cabecalho">
          <p className="etiqueta reveal">Pacotes</p>
          <h2 className="titulo reveal">
            Pacotes a partir{' '}
            <em>de R$ 700.</em>
          </h2>
          <p className="cabecalho-desc reveal">Cada espaço tem uma necessidade. Escolha o que faz sentido pro seu e a gente conversa sobre os detalhes.</p>
        </div>

        <div className="abas reveal" role="tablist">
          {ABAS.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={aba === a.id}
              className={`aba${aba === a.id ? ' ativa' : ''}`}
              onClick={() => setAba(a.id)}
            >
              {a.nome}
            </button>
          ))}
        </div>

        <div className="reveal">
        <div className="aba-conteudo" key={aba}>
          {aba === 'airbnb' && (
            <div className="pacote">
              <div className="pacote-topo">
                <p className="etiqueta">Pacote fotográfico</p>
                <p className="pacote-preco"><span>a partir de</span> R$ 700</p>
                <p className="pacote-desc">Pra sair das fotos de celular e ter um anúncio que se destaca de verdade na busca.</p>
              </div>
              <ul className="pacote-itens">
                <li>35 fotos editadas profissionalmente</li>
                <li>Vídeo tour de 60 segundos</li>
                <li>Edição profissional de cor e luz</li>
              </ul>
              <Botao texto="Pedir orçamento" />
            </div>
          )}

          {aba === 'corretor' && (
            <div className="pacote pacote-texto">
              <p>Vender imóvel de alto padrão é outro jogo. O comprador exigente decide por detalhes que só material profissional consegue mostrar, e a concorrência em Maceió e no litoral cresce a cada mês.</p>
              <p>Cada imóvel é único. Fale com a gente para um orçamento personalizado.</p>
              <Botao texto="Pedir orçamento" />
            </div>
          )}

          {aba === 'hotel' && (
            <div className="pacote pacote-texto">
              <p>Hotéis, pousadas, resorts, beach clubs, restaurantes, clínicas, espaços de eventos: a gente monta um pacote sob medida pro seu negócio.</p>
              <p>Também levamos modelo fotográfico e de vídeo pra mostrar a experiência real do hóspede ou cliente. Do café da manhã ao pôr do sol na sua pousada, ou a recepção no seu restaurante.</p>
              <Botao texto="Pedir proposta personalizada" />
              <div className="tags">
                {ESPACOS.map((e) => <span key={e} className="tag mono">{e}</span>)}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
