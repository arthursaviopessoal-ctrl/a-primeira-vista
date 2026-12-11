# Galeria de fotos para clientes

Cada álbum vira uma página estilo revista em
`fotoaprimeiravista.com.br/galeria/nome-do-album-x7k2p9`, com mosaico,
visualização em tela cheia e download das fotos (uma por uma ou todas num ZIP).

As fotos ficam no **Vercel Blob**. Nada do álbum vai para o GitHub.

---

## Configuração (só uma vez)

### 1. Criar o Blob na Vercel

1. Entre em vercel.com e abra o projeto do site.
2. Vá na aba **Storage** → **Create Database** → **Blob** → dê um nome
   (ex: `galeria`) e conecte ao projeto.
3. Dentro do Blob criado, abra **.env.local** (ou **Settings**) e copie o valor
   de `BLOB_READ_WRITE_TOKEN`. Ele começa com `vercel_blob_rw_`.

### 2. Colar o token no computador

Nesta pasta (`ferramentas/galeria`), duplique o arquivo `.env.example`,
renomeie a cópia para `.env.local` e cole o token depois do `=`:

```
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_xxxxxxxxxxxx
```

Esse arquivo nunca vai para o GitHub (está no `.gitignore`).
**Não mande esse token para ninguém**: com ele, qualquer pessoa consegue
apagar ou trocar as fotos.

### 3. Instalar (se a pasta `node_modules` não existir)

```bash
cd ~/Documents/a-primeira-vista/ferramentas/galeria
npm install
```

---

## Criar um álbum

1. Coloque as fotos editadas de uma sessão numa pasta, com **uma subpasta
   para cada ambiente**. O nome da subpasta vira o título da seção na página:

   ```
   Casa Ponta Verde/
   ├── 01 Fachada/
   ├── 02 Sala/
   ├── 03 Cozinha/
   ├── 04 Banheiro/
   └── 05 Área externa/
   ```

   - O número na frente só define a ordem e não aparece na página
     ("02 Sala" vira "Sala").
   - Dentro de cada ambiente, a ordem segue o nome dos arquivos.
   - Fotos soltas na pasta principal, fora das subpastas, aparecem primeiro,
     sem título de seção.
   - Se não tiver subpasta nenhuma, o álbum sai numa seção só.
   - A primeira foto vira a capa (dá para trocar com `--capa`).
   - No ZIP para download, as fotos também vêm separadas em pastas por ambiente.
2. No Terminal:

```bash
cd ~/Documents/a-primeira-vista/ferramentas/galeria
npm run album
```

3. Arraste a pasta das fotos para a janela do Terminal e aperte Enter.
4. Responda o nome do álbum, o local e a data.
5. No fim aparece o link. É só mandar para o cliente.

> **Só no primeiro álbum:** o script avisa que atualizou o arquivo
> `public/galeria/config.js`. Faça commit + push dele no GitHub Desktop e espere
> o site atualizar antes de mandar o primeiro link. Depois disso, os álbuns
> novos funcionam na hora, sem precisar de push.

### Opções

Tudo numa linha só, sem perguntas:

```bash
npm run album -- "/caminho/da/pasta" --titulo "Casa Ponta Verde" --local "Ponta Verde, Maceió" --data "dezembro de 2026"
```

- `--capa 5`: usa a 5ª foto como capa em vez da primeira.
- `--slug casa-ponta-verde-x7k2p9`: refaz um álbum que já existe, mantendo o
  mesmo link (por exemplo, para trocar uma foto).
- `--saida-local ../../public/galeria/demo`: só testa, salvando tudo no computador
  sem subir nada.

Aceita JPG, PNG, WEBP, TIFF e HEIC (do iPhone).

---

## Ver o exemplo

O álbum de exemplo fica em `public/galeria/demo` e só existe no seu computador.
Para recriar com outras fotos:

```bash
npm run album -- "/caminho/da/pasta" --titulo "Teste" --saida-local ../../public/galeria/demo
```

## Apagar um álbum

No painel da Vercel → **Storage** → seu Blob → **Browser**, apague a pasta
`galerias/nome-do-album-…`. O link para de funcionar na hora.

## Espaço ocupado

Cada álbum guarda as fotos originais, versões menores para a tela e um ZIP com
os originais. Ou seja, ocupa um pouco mais que o dobro do tamanho da pasta
original. Acompanhe o uso e a cota no painel da Vercel (Storage → Blob) e
apague álbuns antigos quando o cliente já tiver baixado as fotos.
