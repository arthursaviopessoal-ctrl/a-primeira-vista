# à primeira vista — site

Site em [Next.js](https://nextjs.org), hospedado na Vercel.

## Onde fica cada coisa

| Pasta / arquivo | O que é |
|---|---|
| `app/page.tsx` | A página inicial (textos de todas as seções) |
| `app/globals.css` | O visual do site (cores, tamanhos, espaçamentos) |
| `app/layout.tsx` | Título da aba, favicon e fontes |
| `components/` | Partes interativas: abas de pacotes, perguntas frequentes e animações |
| `lib/contato.ts` | **Número do WhatsApp, mensagem e Instagram.** Troque aqui e muda no site inteiro |
| `public/` | Imagens, logos e favicons |
| `public/galeria/` | Página dos álbuns de clientes (provisória, até o sistema de entregas) |
| `ferramentas/galeria/` | Script que cria álbuns (veja o LEIA-ME de lá) |

## Rodar no computador

```bash
npm install
npm run dev
```

Depois abra http://localhost:3000.

## Publicar

Commit + push pelo GitHub Desktop. A Vercel publica sozinha:
- push numa branch qualquer gera um **link de prévia**, sem mexer no site no ar;
- push na `main` atualiza o **site no ar**.
