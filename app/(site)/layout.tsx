import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-jakarta',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.fotoaprimeiravista.com.br'),
  title: 'à primeira vista — Fotografia e Vídeo de Imóveis',
  description: 'Fotografia e vídeo profissional pra imóveis de alto padrão, Airbnbs e negócios em Maceió e Alagoas.',
  icons: {
    icon: '/favicon.ico',
    apple: '/favicon-180.png',
  },
  openGraph: {
    title: 'à primeira vista — Fotografia e Vídeo de Imóveis',
    description: 'Fotografia e vídeo profissional pra imóveis de alto padrão, Airbnbs e negócios em Maceió e Alagoas.',
    images: ['/portfolio/compartilhar.jpg'],
    locale: 'pt_BR',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
