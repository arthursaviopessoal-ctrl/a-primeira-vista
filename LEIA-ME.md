# à primeira vista — site

Site em [Next.js](https://nextjs.org), hospedado na Vercel.

## Onde fica cada coisa

| Pasta / arquivo | O que é |
|---|---|
| `app/(site)/page.tsx` | A página inicial (textos de todas as seções) |
| `app/(site)/globals.css` | O visual do site (cores, tamanhos, espaçamentos) |
| `app/(site)/layout.tsx` | Título da aba, favicon e fontes |
| `components/` | Partes interativas: abas de pacotes, perguntas frequentes e animações |
| `lib/contato.ts` | **Número do WhatsApp, mensagem e Instagram.** Troque aqui e muda no site inteiro |
| `public/` | Imagens, logos e favicons |
| `app/painel/` | Painel de entregas (com senha) |
| `app/galeria/` + `components/galeria/` | Página do álbum que o cliente vê |
| `lib/albuns.ts` | Importação das fotos e regras dos álbuns |
| `lib/drive.ts` | Leitura das pastas do Google Drive |
| `lib/seguranca.ts` | Login, senhas e limite de tentativas |
| `lib/db.ts` | Conexão com o banco e criação das tabelas |

## Entregas de clientes

1. No Drive, separe as fotos em subpastas (`01 Fachada`, `02 Sala`…). Cada uma vira um ambiente.
2. Compartilhe a pasta como **Qualquer pessoa com o link**.
3. Em `/painel`, clique em **Nova entrega** e cole o link. Deixe a página aberta até as fotos entrarem.
4. Se for Airbnb, marque até duas fotos em **Sugerir p/ Airbnb** para o álbum mostrar as sugestões de capa.
5. Confira o álbum, clique em **Colocar no ar** e copie o link para o cliente.

Os originais ficam no Drive e os downloads vêm de lá: se a pasta for apagada ou deixar de ser
compartilhada, o álbum abre, mas o download para. A senha protege a página do álbum, não a pasta do Drive.

Variáveis necessárias na Vercel (mudou alguma? faça um novo deploy):

| Variável | De onde vem |
|---|---|
| `DATABASE_URL` | Neon, criada pela Vercel |
| `BLOB_READ_WRITE_TOKEN` | Blob com acesso **Public**, criada pela Vercel |
| `GOOGLE_DRIVE_API_KEY` | Chave de API do Google, restrita à Google Drive API |
| `PAINEL_SENHA` | Senha do painel. Trocar desconecta todo mundo |

## Rodar no computador

```bash
npm install
npm run dev
```

Depois abra http://localhost:3000. O painel precisa das variáveis acima num arquivo `.env.local` (nunca vai para o GitHub).

## Publicar

Commit + push pelo GitHub Desktop. A Vercel publica sozinha:
- push numa branch qualquer gera um **link de prévia**, sem mexer no site no ar;
- push na `main` atualiza o **site no ar**.
