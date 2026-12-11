'use client';

import { useState } from 'react';

const PERGUNTAS = [
  {
    pergunta: 'Quanto tempo dura a sessão de fotos?',
    resposta: 'Depende do pacote e do tamanho do imóvel. Airbnb padrão fica entre 1 e 2 horas. Casa de alto padrão pode levar meio período ou dia inteiro. A gente combina tudo antes.',
  },
  {
    pergunta: 'Preciso preparar o imóvel antes?',
    resposta: 'Sim. O ideal é que o imóvel esteja limpo, organizado e com a decoração como você quer que apareça nas fotos. A gente envia um checklist antes da sessão pra te ajudar.',
  },
  {
    pergunta: 'Vocês atendem fora de Maceió?',
    resposta: 'Sim. Atendemos todo o litoral de Alagoas. Pra locais fora da região metropolitana de Maceió, pode ter um custo de deslocamento adicional.',
  },
  {
    pergunta: 'Em quanto tempo recebo o material?',
    resposta: 'Entre 3 e 5 dias úteis dependendo do pacote. Se precisar de urgência, fala com a gente que a gente vê a melhor forma de encaixar.',
  },
  {
    pergunta: 'Posso usar as fotos em qualquer plataforma?',
    resposta: 'Sim. As fotos são suas. Pode usar no Airbnb, Booking, OLX, Viva Real, Zap Imóveis, Instagram, site pessoal, material impresso, onde quiser.',
  },
  {
    pergunta: 'Como funciona o pacote mensal pra corretor?',
    resposta: 'Você fecha um valor fixo mensal com quantidade de sessões inclusas. Cada vez que capta um imóvel novo, aciona a gente e a gente agenda em até 5 dias. Você paga menos por sessão do que na versão avulsa e tem prioridade no atendimento.',
  },
  {
    pergunta: 'Vocês fazem nota fiscal?',
    resposta: 'Sim.',
  },
];

export default function Faq() {
  const [aberta, setAberta] = useState<number | null>(null);

  return (
    <section className="secao-faq" id="faq">
      <div className="container">
        <div className="secao-titulo reveal"><h2>Dúvidas frequentes</h2></div>
        <div className="faq-lista">
          {PERGUNTAS.map((p, i) => (
            <div key={p.pergunta} className={`faq-item reveal${aberta === i ? ' aberto' : ''}`}>
              <button className="faq-pergunta" onClick={() => setAberta(aberta === i ? null : i)} aria-expanded={aberta === i}>
                {p.pergunta}
                <span className="faq-icone">
                  <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                </span>
              </button>
              <div className="faq-resposta">
                <div className="faq-resposta-inner">{p.resposta}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
