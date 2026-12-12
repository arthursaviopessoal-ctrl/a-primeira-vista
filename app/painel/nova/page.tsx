import Link from 'next/link';
import { criarEntrega } from '../acoes';
import Formulario from '@/components/painel/Formulario';
import Topo from '@/components/painel/Topo';
import { exigirLogin } from '@/lib/seguranca';

export const maxDuration = 60;

export default async function NovaEntrega() {
  await exigirLogin();
  const hoje = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Maceio' });
  return (
    <>
      <Topo />
      <main className="conteudo estreito">
        <Link className="link" href="/painel">← Entregas</Link>
        <h1>Nova entrega</h1>
        <div className="cartao">
          <Formulario acao={criarEntrega} botao="Criar e importar fotos" enviando="Lendo a pasta do Drive…">
            <label>Link da pasta do Google Drive
              <input name="drive" required placeholder="https://drive.google.com/drive/folders/…" />
              <small>Compartilhe a pasta como “Qualquer pessoa com o link”. Cada subpasta vira um ambiente: 01 Fachada, 02 Sala…</small>
            </label>
            <label>Nome do imóvel<input name="titulo" maxLength={120} placeholder="Se deixar vazio, usa o nome da pasta" /></label>
            <div className="dupla">
              <label>Local<input name="local" maxLength={120} placeholder="Ponta Verde, Maceió" /></label>
              <label>Data<input name="data" maxLength={60} defaultValue={hoje} /></label>
            </div>
            <label>Cliente<input name="cliente" maxLength={120} /><small>Só aparece aqui no painel.</small></label>
            <label>Senha do álbum (opcional)<input name="senha" maxLength={100} autoComplete="off" /><small>O cliente digita essa senha para abrir o álbum.</small></label>
          </Formulario>
        </div>
      </main>
    </>
  );
}
