import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      // Álbuns de clientes: /galeria/nome-do-album abre a página da galeria.
      // (Provisório: quando o sistema de entregas existir, vira uma página do Next.)
      { source: '/galeria/:slug', destination: '/galeria/index.html' },
    ];
  },
};

export default nextConfig;
