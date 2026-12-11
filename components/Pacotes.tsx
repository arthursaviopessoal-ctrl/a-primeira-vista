'use client';

import { useState } from 'react';
import IconeWhatsApp from './IconeWhatsApp';
import { WHATSAPP_LINK } from '@/lib/contato';

const ABAS = [
  { id: 'tab-airbnb', nome: 'Airbnb e Temporada' },
  { id: 'tab-corretor', nome: 'Corretor de Imóveis' },
  { id: 'tab-hotel', nome: 'Hotel, Pousada e Negócios' },
];

const ESPACOS = [
  'Hotéis', 'Pousadas', 'Resorts', 'Beach clubs', 'Restaurantes',
  'Espaços de coworking', 'Clínicas', 'Salões', 'Espaços de eventos', 'Casas de festas',
];

export default function Pacotes() {
  const [aba, setAba] = useState('tab-airbnb');
  // As três abas ficam sempre na página (só a ativa aparece), igual ao site
  // original, para a animação de "aparecer" funcionar ao trocar de aba.
  const classe = (id: string) => `tab-content${aba === id ? ' active' : ''}`;

  return (
    <section className="secao-pacotes" id="pacotes">
      <div className="container">
        <div className="secao-titulo reveal"><h2>Pacotes a partir de R$ 700.</h2></div>
        <p className="secao-subtitulo reveal">Cada espaço tem uma necessidade. Escolha o pacote que faz sentido pro seu e a gente conversa sobre os detalhes.</p>

        <div className="tabs-container reveal">
          {ABAS.map((a) => (
            <button key={a.id} className={`tab-btn${aba === a.id ? ' active' : ''}`} onClick={() => setAba(a.id)}>
              {a.nome}
            </button>
          ))}
        </div>

        <div className={classe('tab-airbnb')} id="tab-airbnb">
          <div className="pacote-unico">
            <div className="pacote-card destaque reveal">
              <h3>Pacote Fotográfico</h3>
              <p className="pacote-preco"><span>a partir de</span> R$ 700</p>
              <p className="pacote-desc">Pra quem quer sair das fotos de celular e ter um anúncio que se destaca de verdade na busca.</p>
              <ul className="pacote-itens">
                <li>35 fotos editadas profissionalmente</li>
                <li>Vídeo tour de 60 segundos</li>
                <li>Edição profissional de cor e luz</li>
              </ul>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="pacote-btn">
                <IconeWhatsApp /> Pedir orçamento no WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className={classe('tab-corretor')} id="tab-corretor">
          <div className="tab-personalizado reveal">
            <p>Vender imóvel de alto padrão é um jogo diferente. O comprador exigente decide com base em detalhes que só material profissional consegue transmitir. E o mercado de Maceió e litoral de Alagoas tá em plena expansão de condomínios e casas de luxo, com concorrência crescendo a cada mês.</p>
            <p>Cada imóvel é único. Entre em contato para um orçamento personalizado.</p>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <IconeWhatsApp /> Pedir orçamento no WhatsApp
            </a>
          </div>
        </div>

        <div className={classe('tab-hotel')} id="tab-hotel">
          <div className="tab-personalizado reveal">
            <p>Cada negócio tem uma necessidade diferente. Hotéis, pousadas, resorts, beach clubs, restaurantes, clínicas, espaços de eventos. A gente monta um pacote sob medida pro seu espaço.</p>
            <p>Quer mostrar como é a experiência real do seu hóspede ou cliente? A gente também leva modelo fotográfico e de vídeo pra criar conteúdo com pessoas interagindo com o espaço. Imagina mostrar um dia inteiro de hospedagem na sua pousada, do café da manhã ao pôr do sol. Ou um cliente sendo recebido no seu restaurante. Esse tipo de material transforma o marketing do seu negócio.</p>
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <IconeWhatsApp /> Solicitar proposta personalizada no WhatsApp
            </a>
            <div className="espacos-atendidos">
              {ESPACOS.map((e) => <span key={e} className="espaco-tag">{e}</span>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
