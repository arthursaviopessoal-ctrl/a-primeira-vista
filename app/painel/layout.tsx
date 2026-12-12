import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './painel.css';

// Depende do login e do banco: nunca pode virar página fixa no build.
export const dynamic = 'force-dynamic';

const nunito = Nunito({ subsets: ['latin'], weight: ['400', '600', '700', '800'], variable: '--font-nunito', display: 'swap' });

export const metadata: Metadata = {
  title: 'Painel — à primeira vista',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.ico', apple: '/favicon-180.png' },
};

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={nunito.variable}>
      <body>{children}</body>
    </html>
  );
}
