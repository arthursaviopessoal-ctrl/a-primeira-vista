// Fotos do portfólio. Os arquivos ficam em public/portfolio, em duas larguras
// (800 e 1600 px). Para trocar uma foto: gere as duas versões com o mesmo nome
// e ajuste a lista abaixo. A ordem aqui é a ordem do carrossel.
export type FotoPortfolio = { nome: string; legenda: string; alt: string };

export const PORTFOLIO: FotoPortfolio[] = [
  { nome: 'sala-rede', legenda: 'Sala de estar', alt: 'Sala clara com rede, sofá listrado e mesa de vidro' },
  { nome: 'piscina-espreguicadeiras', legenda: 'Área de lazer', alt: 'Piscina com espreguiçadeiras de madeira e rede' },
  { nome: 'rooftop', legenda: 'Rooftop', alt: 'Rooftop com guarda-sol, mesa e vista para o mar' },
  { nome: 'sala-estar', legenda: 'Sala de estar', alt: 'Sala com sofá, almofadas vermelhas e TV' },
  { nome: 'rooftop-hidro', legenda: 'Rooftop com hidro', alt: 'Hidromassagem no rooftop com céu azul e coqueiros' },
  { nome: 'sala-integrada', legenda: 'Sala integrada', alt: 'Sala integrada com cozinha e jantar' },
  { nome: 'piscina-coqueiros', legenda: 'Área de lazer', alt: 'Piscina com deck e coqueiros ao fundo' },
  { nome: 'sala-jantar', legenda: 'Sala e jantar', alt: 'Sala com mesa de jantar e cadeiras laranja' },
  { nome: 'cozinha', legenda: 'Cozinha', alt: 'Cozinha com ilha de granito e luminária' },
  { nome: 'varanda-rede', legenda: 'Varanda', alt: 'Rede de varanda em frente a portas de vidro' },
  { nome: 'suite', legenda: 'Suíte', alt: 'Suíte com forro de madeira e cama de casal' },
  { nome: 'drone', legenda: 'Drone', alt: 'Vista aérea do bairro com o mar ao fundo' },
  { nome: 'escada', legenda: 'Detalhe', alt: 'Escada caracol azul vista de cima' },
  { nome: 'detalhe-filtro', legenda: 'Detalhe', alt: 'Filtro de barro pintado à mão ao lado da janela' },
];

export const foto = (nome: string, largura: 800 | 1200 | 1600 | 2400) => `/portfolio/${nome}-${largura}.webp`;
export const fotoSrcSet = (nome: string) => `${foto(nome, 800)} 800w, ${foto(nome, 1600)} 1600w`;
