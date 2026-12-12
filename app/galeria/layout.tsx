import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Nunito } from 'next/font/google';
import './galeria.css';

const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-nunito', display: 'swap' });
const serifa = Cormorant_Garamond({ subsets: ['latin'], weight: ['500'], style: ['normal', 'italic'], variable: '--font-serifa', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://www.fotoaprimeiravista.com.br'),
  title: 'Seu álbum — à primeira vista',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
  openGraph: {
    title: 'Suas fotos estão prontas!',
    description: 'Fotografia de imóveis · à primeira vista',
    siteName: 'à primeira vista',
  },
  icons: { icon: '/favicon.ico', apple: '/favicon-180.png' },
};

export const viewport: Viewport = { themeColor: '#0A1628', viewportFit: 'cover' };

export default function GaleriaLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${serifa.variable}`}>
      <body>{children}</body>
    </html>
  );
}
