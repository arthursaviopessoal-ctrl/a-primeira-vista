/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { alternarPublicacao, alternarSugestao, escolherCapa, escolherVideo, excluir, salvarDados, salvarSenha, sincronizar } from '../../acoes';
import CopiarLink from '@/components/painel/CopiarLink';
import Formulario from '@/components/painel/Formulario';
import Importador from '@/components/painel/Importador';
import Topo from '@/components/painel/Topo';
import { buscarAlbum, fotosDoAlbum, MAX_SUGESTOES } from '@/lib/albuns';
import { linkDaPasta, linkDoVideo, type VideoDoDrive } from '@/lib/drive';
import { exigirLogin } from '@/lib/seguranca';

export const maxDuration = 60;

function detalhes(v: VideoDoDrive) {
  const partes: string[] = [];
  if (v.duracao) {
    const s = Math.round(v.duracao / 1000);
    partes.push(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  }
  if (v.largura && v.altura) partes.push(v.largura > v.altura ? 'horizontal' : 'vertical');
  if (v.tamanho) partes.push(`${Math.max(1, Math.round(v.tamanho / 1048576))} MB`);
  // Sem duração, o Google ainda não terminou de processar: o player pode não tocar por alguns minutos.
  if (!v.duracao) partes.push('o Google ainda está processando, releia a pasta daqui a pouco');
  return partes.join(' · ');
}

export default async function Entrega({ params }: { params: Promise<{ id: string }> }) {
  await exigirLogin();
  const album = await buscarAlbum('id', (await params).id);
  if (!album) redirect('/painel');
  const fotos = await fotosDoAlbum(album.id);
  const prontas = fotos.filter((f) => f.status === 'pronta');
  const capa = prontas.find((f) => f.id === album.capa_id) ?? prontas[0];
  const ambientes = [...new Set(prontas.map((f) => f.secao))];
  const sugeridas = prontas.filter((f) => f.sugerida).length;
  const caminho = `/galeria/${album.slug}`;
  const id = <input type="hidden" name="id" value={album.id} />;

  return (
    <>
      <Topo />
      <main className="conteudo">
        <Link className="link" href="/painel">← Entregas</Link>
        <div className="cabecalho">
          <div>
            <h1>{album.titulo}</h1>
            <p className="sub"><span className={`selo ${album.publicado ? 'no-ar' : ''}`}>{album.publicado ? 'No ar' : 'Fora do ar'}</span> {prontas.length} de {fotos.length} fotos{album.senha_hash ? ' · com senha' : ''}</p>
          </div>
          <div className="acoes">
            <a className="botao claro" href={caminho} target="_blank">Ver álbum</a>
            {album.publicado && <CopiarLink caminho={caminho} />}
            <form action={alternarPublicacao}>{id}<button className={`botao ${album.publicado ? 'claro' : ''}`} disabled={!album.publicado && !prontas.length}>{album.publicado ? 'Tirar do ar' : 'Colocar no ar'}</button></form>
          </div>
        </div>
        {!album.publicado && prontas.length > 0 && <p className="nota">Só você consegue ver este álbum. Confira e clique em “Colocar no ar” para o link funcionar para o cliente.</p>}

        <Importador
          total={fotos.length}
          pendentes={fotos.filter((f) => f.status === 'pendente').map((f) => f.id)}
          comErro={fotos.filter((f) => f.status === 'erro').map((f) => ({ id: f.id, nome: f.nome, erro: f.erro || 'Erro desconhecido' }))}
        />

        <div className="colunas">
          <section className="cartao">
            <h2>Dados</h2>
            <Formulario acao={salvarDados} botao="Salvar" enviando="Salvando…">
              {id}
              <label>Nome do imóvel<input name="titulo" required maxLength={120} defaultValue={album.titulo} /></label>
              <div className="dupla">
                <label>Local<input name="local" maxLength={120} defaultValue={album.local} /></label>
                <label>Data<input name="data" maxLength={60} defaultValue={album.data} /></label>
              </div>
              <label>Cliente<input name="cliente" maxLength={120} defaultValue={album.cliente} /></label>
            </Formulario>
          </section>
          <div>
            <section className="cartao">
              <h2>Senha do álbum</h2>
              <Formulario key={album.senha_hash} acao={salvarSenha} botao={album.senha_hash ? 'Trocar senha' : 'Colocar senha'} enviando="Salvando…">
                {id}
                <label>{album.senha_hash ? 'Nova senha' : 'Senha'}<input name="senha" required minLength={4} maxLength={100} autoComplete="off" /></label>
              </Formulario>
              {album.senha_hash && <Formulario acao={salvarSenha} botao="Remover senha" enviando="Removendo…" classe="link">{id}<input type="hidden" name="remover" value="1" /></Formulario>}
            </section>
            <section className="cartao">
              <h2>Pasta do Drive</h2>
              <p>Mudou alguma foto no Drive? Releia a pasta para atualizar o álbum. <a href={linkDaPasta(album.drive_pasta)} target="_blank" rel="noopener noreferrer">Abrir pasta</a></p>
              <Formulario acao={sincronizar} botao="Reler pasta" enviando="Lendo…" classe="botao claro">{id}</Formulario>
            </section>
          </div>
        </div>

        <section className="cartao">
          <h2>Vídeo tour</h2>
          {album.videos.length === 0 ? (
            <p>Nenhum vídeo na pasta. Para entregar o vídeo tour, crie no Drive, dentro da pasta deste cliente, uma pasta chamada <strong>Vídeo Tour</strong>, coloque o vídeo nela e clique em “Reler pasta”.</p>
          ) : (
            <>
              <p>{album.video_id ? 'Este vídeo aparece no topo do álbum, numa moldura de celular.' : 'Escolha o vídeo que vai aparecer no topo do álbum. Sem escolha, a seção de vídeo não aparece para o cliente.'}</p>
              <ul className="videos">
                {album.videos.map((v) => {
                  const escolhido = v.driveId === album.video_id;
                  return (
                    <li key={v.driveId} className={escolhido ? 'escolhido' : ''}>
                      <div>
                        <strong>{v.nome}</strong>
                        <span>{detalhes(v)} · <a href={linkDoVideo(v.driveId)} target="_blank" rel="noopener noreferrer">Ver no Drive</a></span>
                      </div>
                      <form action={escolherVideo}>
                        {id}<input type="hidden" name="video" value={escolhido ? '' : v.driveId} />
                        <button className={`botao ${escolhido ? '' : 'claro'}`} aria-pressed={escolhido}>{escolhido ? '✓ No álbum' : 'Mostrar no álbum'}</button>
                      </form>
                    </li>
                  );
                })}
              </ul>
              {album.video_id && <p className="sub">Para tirar o vídeo do álbum, clique em “✓ No álbum”.</p>}
            </>
          )}
        </section>

        {prontas.length > 0 && (
          <section>
            <h2>Fotos</h2>
            <p className="sub">Clique numa foto para usar como capa do álbum.</p>
            <p className="sub">Para a seção de capa do Airbnb, escolha até duas em “Sugerir p/ Airbnb”. <strong>{sugeridas} de {MAX_SUGESTOES} escolhidas.</strong>{sugeridas === 0 && ' Sem escolha, a seção não aparece para o cliente.'}</p>
            {ambientes.map((nome) => (
              <div key={nome}>
                {nome && <h3>{nome}</h3>}
                <div className="fotos">
                  {prontas.filter((f) => f.secao === nome).map((f) => (
                    <form key={f.id}>
                      {id}<input type="hidden" name="foto" value={f.id} />
                      <button formAction={escolherCapa} className={`foto ${f.id === capa?.id ? 'capa' : ''}`} aria-label={`Usar ${f.nome} como capa do álbum`} title={f.nome}>
                        <img src={f.mini_url!} alt="" loading="lazy" />
                        {f.id === capa?.id && <span>Capa</span>}
                      </button>
                      <button formAction={alternarSugestao} className={`sugerir ${f.sugerida ? 'ativa' : ''}`} aria-pressed={f.sugerida} disabled={!f.sugerida && sugeridas >= MAX_SUGESTOES}>
                        {f.sugerida ? '✓ Capa do Airbnb' : 'Sugerir p/ Airbnb'}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        <section className="perigo">
          <Formulario acao={excluir} botao="Excluir entrega" enviando="Excluindo…" classe="link vermelho" confirmar={`Excluir "${album.titulo}"? O link do cliente para de funcionar. Os originais continuam no Drive.`}>{id}</Formulario>
        </section>
      </main>
    </>
  );
}
