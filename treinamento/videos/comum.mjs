// Atalhos e esquemas usados por vários roteiros.
import { fileURLToPath } from 'node:url';
export { MUSICA, VERSICULO } from './app.mjs';
export const figura = (n) => fileURLToPath(new URL(`./figuras/${n}.png`, import.meta.url));

export const nota = (quem) => `<div class="nota">Esquema. O visual do ${quem} pode mudar um pouco conforme a versão.</div>`;
export const janela = (titulo, corpo, estilo) => `<div class="jan" style="${estilo}"><header><span>${titulo}</span><span>✕</span></header><div class="c">${corpo}</div></div>`;
export const arquivo = (n, tipo, id = '') => `<div class="lin" ${id && `id="${id}"`}><span style="width:30px;height:36px;border-radius:4px;background:${tipo === 'Pasta de arquivos' ? '#e0b04a' : '#7f8aa8'}"></span><span style="flex:1">${n}</span><span style="color:#93a0b4;font-size:21px">${tipo}</span></div>`;
export const PASTA = janela('LetrasMusicasOBS', arquivo('js', 'Pasta de arquivos') + arquivo('config.json', 'Arquivo JSON', 'cfg') + arquivo('Converter-Musicas.bat', 'Arquivo em lotes', 'conv') + arquivo('Iniciar-Rodape.bat', 'Arquivo em lotes', 'ini') + arquivo('Instalar-Servico.bat', 'Arquivo em lotes', 'srv') + arquivo('studio.html', 'Página'), 'left:0;top:0;width:900px');
export const CONSOLE = (estilo) => janela('Rodape de Letras - Servidor', `<pre>  Rodapé de Letras — servidor local
<span id="ends">  Estúdio:  http://localhost:8787/studio.html
  OBS:      http://localhost:8787/rodape.html
  Teste:    http://localhost:8787/rodape.html?debug=1</span>
  Deixe esta janela aberta durante o culto.</pre>`, estilo);
/** Navegador com a página de diagnóstico real, que consulta o Holyrics simulado. */
export const DIAG = `<div class="jan" style="left:0;top:0;width:1500px;height:600px"><header><span id="end" style="background:#0e1116;border-radius:20px;padding:4px 22px;flex:1">http://localhost:8787/rodape.html?debug=1</span></header><div style="position:relative;height:540px;overflow:hidden;background:#10141c"><iframe id="diag" src="/rodape.html?debug=1" style="border:0;width:1920px;height:1080px;transform:scale(1.5);transform-origin:0 0"></iframe></div></div>`;
export const diagnostico = (p) => p.frameLocator('#diag').locator('#debug');
/** Item de tela que existe, mas não importa para o passo: barra neutra, para não inventar nomes. */
export const barra = (w) => `<i style="display:inline-block;width:${w}px;height:16px;border-radius:8px;background:#4a5161"></i>`;
export const marcar = (alvo, classe = 'on') => alvo.evaluate((x, c) => x.classList.add(c), classe);
export const slide = (h, n) => h.locator('.sl').nth(n - 1);
/** Clica no slide do Holyrics em esquema: a TV e o rodapé real acompanham. */
export const passar = async (c, item, n) => { await c.g.tocar(slide(c.h, n), 200); await c.noAr(item, n); };
export const rodape = (p, sim = true) => p.frameLocator('#rod').locator(sim ? '#palco.visivel' : '#palco:not(.visivel)').waitFor({ state: 'attached', timeout: 8000 });
export const aviso = (d, texto) => d.locator('#toast.on', { hasText: texto }).waitFor();
/** Arrasta um controle deslizante até o valor. */
export const deslizar = async (c, id, valor) => {
  const alvo = c.d.locator(`#${id}`); await c.g.irPara(alvo);
  const b = await alvo.boundingBox(), [min, max, v] = await alvo.evaluate((e) => [+e.min, +e.max, +e.value]);
  const x = (n) => b.width * 0.015 + b.width * 0.97 * ((n - min) / (max - min));
  await c.g.arrastar(alvo, x(valor) - x(v), 0, 800, { x: x(v), y: b.height / 2 });
  await alvo.evaluate((e, n) => { e.value = n; e.dispatchEvent(new Event('input', { bubbles: true })); }, valor);
};
export const FORA = 'Quando a manhã desperta sobre a cidade\nEu lembro que a Tua bondade nunca falhou\nTu és a rocha onde me firmo, és a luz do meu caminho\nMesmo na tempestade eu sei que nunca estou sozinho\n\nEu vou cantar, eu vou cantar\nA Tua graça me alcançou\nEu vou cantar, eu vou cantar\nTeu amor me transformou';
export const PADRAO = 'Quando a manhã desperta\nsobre a cidade\nEu lembro que a Tua bondade\nnunca falhou\n\nTu és a rocha onde me firmo\nTu és a luz do meu caminho\nMesmo na tempestade eu sei\nque nunca estou sozinho\n\nEu vou cantar, eu vou cantar\nA Tua graça me alcançou\nEu vou cantar, eu vou cantar\nTeu amor me transformou';
