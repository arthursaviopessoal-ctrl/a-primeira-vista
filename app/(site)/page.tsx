/* eslint-disable @next/next/no-img-element -- fotos já otimizadas em public */
import AntesDepois from '@/components/AntesDepois';
import Carrossel from '@/components/Carrossel';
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
import { foto } from '@/lib/portfolio';

const DADOS = [
  {
    numero: 40,
    titulo: 'mais cliques',
    texto: 'Anúncios com fotos profissionais recebem 40% mais cliques do que anúncios com fotos amadoras.',
    fonte: 'Estudo interno da maior plataforma de aluguel por temporada do mundo',
  },
  {
    numero: 24,
    titulo: 'mais reservas',
    texto: 'Imóveis com fotos profissionais convertem 24% mais reservas do que imóveis com fotos comuns.',
    fonte: 'Dados de performance de anúncios com fotografia profissional verificada',
  },
  {
    numero: 98,
    titulo: 'mais diária',
    texto: 'Um anfitrião em Bombinhas (SC) trocou as fotos amadoras por profissionais e a diária média foi de R$ 166 para R$ 329.',
    fonte: 'Caso real documentado em Bombinhas, Santa Catarina',
  },
];

const COMPARACOES = [
  { antes: '/antes-1.jpg', depois: '/depois-1.jpg', local: 'Fachada' },
  { antes: '/antes-2.jpg', depois: '/depois-2.jpg', local: 'Piscina' },
];

const PASSOS = [
  {
    titulo: 'Você fala com a gente',
    texto: 'Conta sobre o seu espaço e o que precisa. A gente sugere o melhor pacote.',
  },
  {
    titulo: 'A gente vai até o imóvel',
    texto: 'Equipe com equipamento profissional de cinema. A sessão dura de 1 a 5 horas, conforme o pacote.',
  },
  {
    titulo: 'Você recebe tudo pronto',
    texto: 'Fotos editadas e vídeo finalizado, prontos pro Airbnb, portais imobiliários e Instagram.',
  },
];

const MOTIVOS = [
  {
    titulo: 'Especialistas em espaços',
    texto: 'Não fazemos casamento, aniversário nem book. Só imóvel. Cada ângulo, luz e enquadramento é pensado pra destacar o seu espaço.',
  },
  {
    titulo: 'Equipamento de cinema',
    texto: 'Câmera Sony de cinema, lentes profissionais, iluminação portátil e drone. O nível das grandes produtoras, no seu imóvel.',
  },
  {
    titulo: 'Padrão de arquitetura',
    texto: 'Perspectiva corrigida, verticais retas e composição pensada. O visual de revista de arquitetura no seu anúncio.',
  },
  {
    titulo: 'Entrega rápida',
    texto: 'Sem reunião desnecessária nem processo longo. Em poucos dias o material está pronto.',
  },
  {
    titulo: 'Maceió e litoral de Alagoas',
    texto: 'Maceió, litoral norte (Ipioca, Riacho Doce, Pratagy), litoral sul (Marechal Deodoro, Barra de São Miguel, Maragogi, São Miguel dos Milagres) e condomínios de alto padrão.',
  },
];

const dois = (n: number) => String(n).padStart(2, '0');

function BotaoWhatsApp({ texto = 'Fale com a gente' }: { texto?: string }) {
  return (
    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-azul">
      <IconeWhatsApp /> {texto}
    </a>
  );
}

export default function Home() {
  return (
    <>
      {/* ══════════ TOPO ══════════ */}
      <header className="topo" id="topo">
        <div className="container topo-inner">
          <a href="#" className="topo-logo" aria-label="à primeira vista, voltar ao início">
            <img src="/logo-branca.png" alt="à primeira vista" />
          </a>
          <nav className="topo-links" aria-label="Seções">
            <a href="#portfolio">Portfólio</a>
            <a href="#como-funciona">Como funciona</a>
            <a href="#pacotes">Pacotes</a>
            <a href="#faq">Dúvidas</a>
          </nav>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-azul btn-pequeno">
            Orçamento →
          </a>
        </div>
      </header>

      <main>
        {/* ══════════ ABERTURA ══════════ */}
        <section className="hero">
          <img
            src={foto('abertura-piscina', 2400)}
            srcSet={`${foto('abertura-piscina', 1200)} 1200w, ${foto('abertura-piscina', 2400)} 2400w`}
            sizes="100vw"
            alt="Piscina entre coqueiros, fotografada pela À Primeira Vista"
            className="hero-foto"
            fetchPriority="high"
          />
          <div className="hero-sombra" />
          <div className="container hero-texto">
            <p className="etiqueta">Fotografia e vídeo de imóveis · Maceió e Alagoas</p>
            <h1 className="titulo titulo-hero">
              Seu imóvel, apaixonante,{' '}
              <em>à primeira vista.</em>
            </h1>
            <p className="hero-desc">Fotografia e vídeo profissional pra imóveis de alto padrão, Airbnbs e negócios em Maceió e Alagoas.</p>
            <div className="botoes">
              <BotaoWhatsApp />
              <a href="#portfolio" className="btn btn-contorno">Ver portfólio</a>
            </div>
          </div>
        </section>

        {/* ══════════ PORTFÓLIO ══════════ */}
        <section className="secao secao-portfolio" id="portfolio">
          <div className="container cabecalho cabecalho-linha">
            <div>
              <p className="etiqueta reveal">Portfólio</p>
              <h2 className="titulo reveal">
                Salas, áreas de lazer{' '}
                <em>e cada detalhe.</em>
              </h2>
            </div>
            <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-contorno btn-pequeno reveal">
              Mais no Instagram →
            </a>
          </div>
          <div className="reveal">
            <Carrossel />
          </div>
        </section>

        {/* ══════════ DADOS ══════════ */}
        <section className="secao secao-escura" id="dados">
          <div className="container">
            <div className="cabecalho">
              <p className="etiqueta reveal">Resultado</p>
              <h2 className="titulo reveal">
                Não é achismo.{' '}
                <em>É dado.</em>
              </h2>
            </div>
            <div className="dados-grid" id="dados-section">
              {DADOS.map((d) => (
                <div key={d.titulo} className="dado reveal">
                  <div className="dado-numero">
                    +<span className="contador" data-target={d.numero}>0</span>%
                  </div>
                  <div className="dado-titulo">{d.titulo}</div>
                  <p>{d.texto}</p>
                  <span className="dado-fonte mono">{d.fonte}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ FAIXA COM FOTO ══════════ */}
        <section className="faixa">
          <img
            src={foto('deck', 2400)}
            srcSet={`${foto('deck', 1600)} 1600w, ${foto('deck', 2400)} 2400w`}
            sizes="100vw"
            alt="Deck de madeira com espreguiçadeiras ao lado da piscina"
            loading="lazy"
          />
          <div className="faixa-sombra" />
          <div className="container faixa-texto reveal">
            <p className="titulo titulo-medio">
              A primeira foto decide{' '}
              <em>se a pessoa clica ou passa.</em>
            </p>
            <p>Seja um imóvel de temporada ou de alto padrão à venda. Simples assim.</p>
          </div>
        </section>

        {/* ══════════ ANTES E DEPOIS ══════════ */}
        <section className="secao">
          <div className="container">
            <div className="cabecalho">
              <p className="etiqueta reveal">Antes e depois</p>
              <h2 className="titulo reveal">
                O mesmo espaço.{' '}
                <em>Duas realidades.</em>
              </h2>
              <p className="cabecalho-desc reveal">Arraste a linha e veja a diferença. Seu imóvel já é bom: a foto é que precisa mostrar isso.</p>
            </div>
            <div className="comparacoes">
              {COMPARACOES.map((c) => (
                <div key={c.local} className="reveal">
                  <AntesDepois {...c} />
                  <p className="comparacao-legenda mono">{c.local}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ COMO FUNCIONA ══════════ */}
        <section className="secao secao-escura" id="como-funciona">
          <div className="container">
            <div className="cabecalho">
              <p className="etiqueta reveal">Como funciona</p>
              <h2 className="titulo reveal">
                Simples, rápido{' '}
                <em>e sem burocracia.</em>
              </h2>
            </div>
            <div className="passos">
              {PASSOS.map((p, i) => (
                <div key={p.titulo} className="passo reveal">
                  <span className="mono passo-numero">{dois(i + 1)}</span>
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
        <section className="secao secao-escura" id="por-que">
          <div className="container porque">
            <div className="cabecalho porque-cabecalho">
              <p className="etiqueta reveal">Por que a gente</p>
              <h2 className="titulo reveal">
                Por que escolher a{' '}
                <em>à primeira vista?</em>
              </h2>
              <img
                src={foto('sala-integrada', 1600)}
                alt="Sala integrada com cozinha fotografada pela À Primeira Vista"
                className="porque-foto reveal"
                loading="lazy"
              />
            </div>
            <ol className="porque-lista">
              {MOTIVOS.map((m, i) => (
                <li key={m.titulo} className="reveal">
                  <span className="mono">{dois(i + 1)}</span>
                  <div>
                    <h3>{m.titulo}</h3>
                    <p>{m.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ══════════ FAQ ══════════ */}
        <Faq />

        {/* ══════════ CHAMADA FINAL ══════════ */}
        <section className="cta">
          <img
            src={foto('rooftop-hidro', 2400)}
            srcSet={`${foto('rooftop-hidro', 1600)} 1600w, ${foto('rooftop-hidro', 2400)} 2400w`}
            sizes="100vw"
            alt="Rooftop com hidromassagem e vista para o céu"
            loading="lazy"
          />
          <div className="cta-sombra" />
          <div className="container cta-texto">
            <p className="etiqueta reveal">Vamos conversar</p>
            <h2 className="titulo reveal">
              Seu imóvel merece ser visto{' '}
              <em>do jeito certo.</em>
            </h2>
            <p className="reveal">Conta sobre o seu imóvel e a gente monta a melhor solução pra você. Sem compromisso.</p>
            <div className="botoes reveal">
              <BotaoWhatsApp texto="Fale com a gente no WhatsApp" />
              <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer" className="btn btn-contorno">Siga no Instagram</a>
            </div>
          </div>
        </section>
      </main>

      {/* ══════════ RODAPÉ ══════════ */}
      <footer className="rodape">
        <div className="container rodape-inner">
          <div>
            <img src="/logo-branca.png" alt="à primeira vista" className="rodape-logo" />
            <p>Fotografia e vídeo profissional pra imóveis, Airbnbs e negócios.</p>
            <p>Maceió e litoral de Alagoas.</p>
          </div>
          <div className="rodape-contato">
            <a href={INSTAGRAM_LINK} target="_blank" rel="noopener noreferrer">Instagram · {INSTAGRAM_USUARIO}</a>
            <a href={`https://wa.me/${WHATSAPP_NUMERO}`} target="_blank" rel="noopener noreferrer">WhatsApp · {WHATSAPP_EXIBICAO}</a>
          </div>
        </div>
        <div className="container">
          <p className="rodape-copy mono">© 2026 à primeira vista. Todos os direitos reservados.</p>
        </div>
      </footer>

      <Efeitos />
    </>
  );
}
