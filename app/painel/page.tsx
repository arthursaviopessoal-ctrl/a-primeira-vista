/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import Topo from '@/components/painel/Topo';
import { espacoUsado, listarAlbuns } from '@/lib/albuns';
import { exigirLogin } from '@/lib/seguranca';

export default async function Painel() {
  await exigirLogin();
  const [albuns, bytes] = await Promise.all([listarAlbuns(), espacoUsado()]);
  const faltando = [
    !process.env.GOOGLE_DRIVE_API_KEY && 'GOOGLE_DRIVE_API_KEY',
    !process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID && 'o Blob (Storage → Blob)',
  ].filter(Boolean);

  return (
    <>
      <Topo />
      <main className="conteudo">
        <div className="cabecalho">
          <h1>Entregas</h1>
          <Link className="botao" href="/painel/nova">Nova entrega</Link>
        </div>
        {faltando.length > 0 && (
          <div className="cartao alerta"><h2>Falta configurar</h2><p>Não encontrei neste deploy: <strong>{faltando.join(' e ')}</strong>. Sem isso as fotos não são importadas.</p></div>
        )}
        {albuns.length === 0 ? (
          <div className="cartao vazio"><h2>Nenhuma entrega ainda</h2><p>Crie a primeira com o link da pasta do Google Drive.</p></div>
        ) : (
          <ul className="lista">
            {albuns.map((a) => (
              <li key={a.id}>
                <Link href={`/painel/albuns/${a.id}`}>
                  {a.capa_url ? <img src={a.capa_url} alt="" loading="lazy" /> : <span className="sem-capa" />}
                  <span className="lista-texto">
                    <strong>{a.titulo}</strong>
                    <span>{[a.cliente, a.local, a.data].filter(Boolean).join(' · ') || 'Sem detalhes'}</span>
                  </span>
                  <span className="lista-fotos">{a.prontas === a.total ? `${a.total} fotos` : `${a.prontas} de ${a.total} fotos`}</span>
                  <span className={`selo ${a.publicado ? 'no-ar' : ''}`}>{a.publicado ? 'No ar' : 'Fora do ar'}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="rodape">Espaço usado pelas versões leves: {(bytes / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB</p>
      </main>
    </>
  );
}
