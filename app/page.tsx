/* eslint-disable @next/next/no-img-element -- mantém as imagens iguais ao site original */
import { Fragment } from 'react';
import Efeitos from '@/components/Efeitos';
import Faq from '@/components/Faq';
import IconeWhatsApp from '@/components/IconeWhatsApp';
import Pacotes from '@/components/Pacotes';
import {
  INSTAGRAM_LINK,
  INSTAGRAM_USUARIO,
  WHATSAPP_EXIBICAO,
  WHATSAPP_LINK,
  WHATSAPP_NUMERO,
} from '@/lib/contato';

const DADOS = [
  {
    numero: 40,
    titulo: 'mais cliques',
    texto: 'A maior plataforma de aluguel por temporada do mundo comprovou: anúncios com fotos profissionais recebem 40% mais cliques do que anúncios com fotos amadoras.',
    fonte: 'Fonte: estudo interno da maior plataforma de aluguel por temporada do mundo',
  },
  {
    numero: 24,
    titulo: 'mais reservas',
    texto: 'Imóveis com fotos profissionais convertem 24% mais reservas do que imóveis com fotos comuns.',
    fonte: 'Fonte: dados de performance de anúncios com fotografia profissional verificada',
  },
  {
    numero: 98,
    titulo: 'mais diária',
    texto: 'Um anfitrião em Bombinhas (SC) trocou as fotos amadoras por profissionais e viu sua diária média saltar de R$ 166 para R$ 329.',
    fonte: 'Fonte: caso real documentado — Bombinhas, Santa Catarina',
  },
];

const COMPARACOES = [
  { antes: '/antes-1.jpg', depois: '/depois-1.jpg', local: 'Fachada' },
  { antes: '/antes-2.jpg', depois: '/depois-2.jpg', local: 'Piscina' },
];

const PASSOS = [
  {
    titulo: 'Você fala com a gente',
    texto: 'Conta sobre o seu espaço, onde fica e o que precisa. A gente entende o seu objetivo e sugere o melhor pacote.',
  },
  {
    titulo: 'A gente vai até o seu espaço',
    texto: 'Nossa equipe vai até o imóvel com equipamento profissional de cinema. A sessão dura entre 1 e 5 horas dependendo do pacote.',
  },
  {
    titulo: 'Você recebe o material pronto',
    texto: 'Fotos editadas e vídeo finalizado prontos pra subir no Airbnb, nos portais imobiliários, no seu Instagram ou onde você quiser.',
  },
];

const MOTIVOS = [
  {
    titulo: 'Especialistas em espaços',
    texto: 'A gente não faz casamento, não faz aniversário, não faz book. A gente faz imóvel. É o nosso foco inteiro. Isso significa que cada ângulo, cada luz e cada enquadramento é pensado pra destacar o seu espaço.',
  },
  {
    titulo: 'Equipamento profissional de cinema',
    texto: 'Câmera Sony de cinema, lentes profissionais, iluminação portátil e drone. O mesmo nível de equipamento que grandes produtoras usam, aplicado ao seu imóvel.',
  },
  {
    titulo: 'Fotografia com padrão de arquitetura',
    texto: 'Trabalhamos com perspectiva corrigida, linhas verticais retas e composição pensada. É o padrão visual de revistas de arquitetura aplicado ao seu anúncio, transmitindo sofisticação e valor.',
  },
  {
    titulo: 'Entrega rápida e sem complicação',
    texto: 'Sem reunião desnecessária, sem processo longo. Você fala com a gente, a gente vai até o espaço, e em poucos dias você tem o material pronto.',
  },
  {
    titulo: 'Maceió e todo o litoral de Alagoas',
    texto: 'Atendemos Maceió, litoral norte (Ipioca, Riacho Doce, Pratagy), litoral sul (Marechal Deodoro, Barra de São Miguel, Maragogi, São Miguel dos Milagres) e condomínios de alto padrão da região.',
  },
];

export default function Home() {
  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section className="hero">
        <div className="container">
          <div className="hero-text">
            <img src="/horizontal-logo-branca.png" alt="à primeira vista" className="logo-hero" />
            <h1 className="hero-slogan">
              Seu imóvel, apaixonante, <span style={{ color: 'var(--azul-principal)' }}>à primeira vista!</span>
            </h1>
            <p className="hero-desc">Fotografia e vídeo profissional pra imóveis de alto padrão, Airbnbs e negócios em Maceió e Alagoas. Material que valoriza, converte e faz seu imóvel se destacar da concorrência.</p>
            <div className="hero-buttons">
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <IconeWhatsApp /> Fale com a gente no WhatsApp
              </a>
              <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer" className="btn-secondary">Veja nosso portfólio no Instagram</a>
            </div>
          </div>
          <div className="hero-image">
            <img src="/hero-casa.jpg" alt="Casa de alto padrão fotografada pela À Primeira Vista" className="hero-foto" />
          </div>
        </div>
      </section>

      {/* ══════════ PROVA COM DADOS ══════════ */}
      <section className="secao-dados">
        <div className="container">
          <div className="secao-titulo reveal"><h2>Não é achismo. É dado.</h2></div>
          <p className="secao-subtitulo reveal">Fotos e vídeos profissionais mudam completamente o resultado do seu anúncio.</p>
          <div className="dados-lista" id="dados-section">
            {DADOS.map((d, i) => (
              <Fragment key={d.titulo}>
                {i > 0 && <div className="dado-separador" />}
                <div className="dado-item reveal">
                  <div className="dado-numero-wrap">
                    <div className="dado-numero">
                      <span className="contador" data-target={d.numero}>0</span><span className="percent">%</span>
                    </div>
                  </div>
                  <div className="dado-titulo">{d.titulo}</div>
                  <p>{d.texto}</p>
                  <span className="dado-fonte">{d.fonte}</span>
                </div>
              </Fragment>
            ))}
          </div>
          <p className="dados-fecho reveal">Seja um imóvel de temporada ou de alto padrão à venda, a primeira foto que a pessoa vê é o que decide se ela clica ou passa. Simples assim.</p>
        </div>
      </section>

      {/* ══════════ ANTES E DEPOIS ══════════ */}
      <section className="secao-antes-depois">
        <div className="container">
          <div className="secao-titulo reveal"><h2>O mesmo espaço. Duas realidades.</h2></div>
          <p className="secao-subtitulo reveal">Veja a diferença que uma foto profissional faz no seu anúncio.</p>
          {COMPARACOES.map((c) => (
            <div key={c.local} className="comparacao-container reveal">
              <div className="comparacao-lado">
                <div className="comparacao-real antes">
                  <span className="comparacao-tag">Antes</span>
                  <img src={c.antes} alt={`Foto amadora — ${c.local}`} />
                </div>
              </div>
              <div className="comparacao-lado">
                <div className="comparacao-real depois">
                  <span className="comparacao-tag">Depois</span>
                  <img src={c.depois} alt={`Foto profissional — ${c.local}`} />
                </div>
              </div>
            </div>
          ))}
          <p className="comparacao-texto reveal">Seu imóvel já é bom. A foto é que precisa mostrar isso. Com iluminação certa, ângulo pensado e edição profissional, o mesmo espaço vira outro anúncio.</p>
        </div>
      </section>

      {/* ══════════ COMO FUNCIONA ══════════ */}
      <section className="secao-como" id="como-funciona">
        <div className="container">
          <div className="secao-titulo reveal"><h2>Simples, rápido e sem burocracia.</h2></div>
          <div className="passos-grid">
            {PASSOS.map((p, i) => (
              <div key={p.titulo} className="passo-card reveal">
                <div className="passo-numero">{i + 1}</div>
                <h3>{p.titulo}</h3>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ PACOTES ══════════ */}
      <Pacotes />

      {/* ══════════ POR QUE A GENTE ══════════ */}
      <section className="secao-porque" id="por-que">
        <div className="container">
          <div className="secao-titulo reveal"><h2>Por que escolher a à primeira vista?</h2></div>
          <div className="porque-grid">
            {MOTIVOS.map((m) => (
              <div key={m.titulo} className="porque-card reveal">
                <h3>{m.titulo}</h3>
                <p>{m.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════ FAQ ══════════ */}
      <Faq />

      {/* ══════════ CTA FINAL ══════════ */}
      <section className="secao-cta">
        <div className="container">
          <h2 className="reveal">Seu imóvel merece ser visto do jeito certo.</h2>
          <p className="cta-texto reveal">Fala com a gente, conta sobre o seu imóvel e a gente monta a melhor solução pra você. Sem compromisso.</p>
          <div className="hero-buttons reveal">
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <IconeWhatsApp /> Fale com a gente no WhatsApp
            </a>
            <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer" className="btn-secondary">Siga a gente no Instagram</a>
          </div>
        </div>
      </section>

      {/* ══════════ RODAPÉ ══════════ */}
      <footer className="rodape">
        <div className="container">
          <div className="rodape-marca">
            <h4>à primeira vista</h4>
            <p>Fotografia e vídeo profissional pra imóveis, Airbnbs e negócios</p>
            <p>Maceió e litoral de Alagoas</p>
          </div>
          <div className="rodape-contato">
            <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer">Instagram: {INSTAGRAM_USUARIO}</a>
            <a href={`https://wa.me/${WHATSAPP_NUMERO}`}>WhatsApp: {WHATSAPP_EXIBICAO}</a>
          </div>
          <hr className="rodape-linha" />
          <p className="rodape-copy">&copy; 2026 à primeira vista. Todos os direitos reservados.</p>
        </div>
      </footer>

      <Efeitos />
    </>
  );
}
