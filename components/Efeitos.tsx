'use client';

import { useEffect } from 'react';

// Animações da página: elementos que aparecem ao rolar (.reveal)
// e os números da seção de dados contando até o valor final.
export default function Efeitos() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.setAttribute('data-visible', '');
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    const quadros: number[] = [];
    const contadorObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.querySelectorAll<HTMLElement>('.contador').forEach((contador) => {
            const alvo = parseInt(contador.dataset.target || '0', 10);
            const duracao = 1800;
            const inicio = performance.now();
            const animar = (agora: number) => {
              const progresso = Math.min((agora - inicio) / duracao, 1);
              const suave = progresso === 1 ? 1 : 1 - Math.pow(2, -10 * progresso); // easeOutExpo
              contador.textContent = String(Math.round(alvo * suave));
              if (progresso < 1) quadros.push(requestAnimationFrame(animar));
            };
            quadros.push(requestAnimationFrame(animar));
          });
          contadorObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );
    const dados = document.getElementById('dados-section');
    if (dados) contadorObserver.observe(dados);

    // Topo transparente sobre a foto de abertura; fica sólido ao rolar
    const topo = document.getElementById('topo');
    const aoRolar = () => topo?.classList.toggle('solido', window.scrollY > 40);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });

    return () => {
      window.removeEventListener('scroll', aoRolar);
      observer.disconnect();
      contadorObserver.disconnect();
      quadros.forEach(cancelAnimationFrame);
    };
  }, []);

  return null;
}
