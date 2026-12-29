// Sistema simulado para a gravação: serve as páginas reais do projeto (só leitura) e finge ser o Holyrics.
// Não liga o servidor.ps1, não lê o config.json e não fala com o Holyrics nem com o OBS de verdade.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = fileURLToPath(new URL('.', import.meta.url)), RAIZ = join(AQUI, '../..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

// Letra original, escrita só para os vídeos.
export const MUSICA = {
  id: 'treino-1', type: 'song', name: ' Manhã de esperança (Ministério Exemplo)',
  slides: [
    'Manhã de esperança\nMinistério Exemplo',
    'Quando a manhã desperta\nsobre a cidade\nEu lembro que a Tua bondade\nnunca falhou',
    'Tu és a rocha onde me firmo\nTu és a luz do meu caminho\nMesmo na tempestade eu sei\nque nunca estou sozinho',
    'Eu vou cantar, eu vou cantar\nA Tua graça me alcançou\nEu vou cantar, eu vou cantar\nTeu amor me transformou',
    '',
  ],
};
export const VERSICULO = { id: 'treino-2', type: 'verse', name: 'Salmos 23:1', slides: ['O Senhor é o meu pastor;\nnada me faltará.\nSalmos 23:1'] };

export async function subirApp() {
  // item: o que está no ar · slide: a partir de 1 · erro: '', 'invalid token', 'unauthorized action' ou 'fora' · servidor: janela preta aberta?
  const estado = { item: null, slide: 1, branco: false, erro: '', servidor: true };
  const responder = (r, cod, tipo, corpo) => { r.writeHead(cod, { 'Content-Type': tipo, 'Cache-Control': 'no-store' }); r.end(corpo); };
  const s = createServer(async (q, r) => {
    const caminho = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (caminho.startsWith('/api/')) {
      if (!estado.servidor) return q.socket.destroy();
      if (estado.erro === 'fora') return responder(r, 502, TIPOS['.js'], JSON.stringify({ status: 'error', error: 'Holyrics indisponivel em http://127.0.0.1:8091' }));
      if (estado.erro) return responder(r, 401, TIPOS['.js'], JSON.stringify({ status: 'error', error: estado.erro }));
      const i = estado.item;
      const data = i && { id: i.id, type: i.type, name: i.name, slide_number: estado.slide, total_slides: i.slides.length, slide_type: estado.branco ? 'blank' : 'default', ...(i.type === 'song' && { slides: i.slides.map((text, k) => ({ number: k + 1, text })) }) };
      return responder(r, 200, TIPOS['.js'], JSON.stringify({ status: 'ok', data }));
    }
    const [base, resto] = caminho.startsWith('/palco') ? [AQUI, caminho.replace(/^\/palco\//, '')] : [RAIZ, caminho.slice(1)];
    const arq = normalize(join(base, resto));
    if (!arq.startsWith(normalize(base)) || arq.endsWith(`${sep}config.json`)) return responder(r, 403, 'text/plain', '');
    try { responder(r, 200, TIPOS[extname(arq)] ?? 'application/octet-stream', await readFile(arq)); } catch { responder(r, 404, 'text/plain', ''); }
  });
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok));
  return { porta: s.address().port, estado, desligar: () => new Promise((ok) => { s.close(ok); s.closeAllConnections(); }) };
}
