import { importarFoto } from '@/lib/albuns';
import { estaLogado } from '@/lib/seguranca';

// Cada foto é importada numa chamada própria, para nenhuma estourar o tempo.
export const maxDuration = 60;

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await estaLogado())) return Response.json({ ok: false, erro: 'Sua sessão terminou. Entre de novo.' }, { status: 401 });
  const r = await importarFoto((await params).id);
  if (!r) return Response.json({ ok: false, erro: 'Foto não encontrada.' }, { status: 404 });
  return Response.json(r);
}
