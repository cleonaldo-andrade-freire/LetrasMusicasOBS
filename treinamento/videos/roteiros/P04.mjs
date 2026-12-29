import { aviso, janela, MUSICA, nota, rodape } from '../comum.mjs';
const N = nota('OBS');
const fontes = (l) => janela('Fontes', l.map(([t, vis], i) => `<div class="lin ${i === 0 && l.length > 2 ? 'on' : ''}" id="f${i}"><span style="flex:1;${vis ? '' : 'opacity:.5'}">${t}</span><span id="v${i}">${vis ? '👁' : '—'}</span></div>`).join('') + '<div style="margin-top:14px"><span class="bot" id="mais">+</span></div>', 'left:0;top:0;width:700px');
const A = [['Captura do Holyrics', 1], ['Câmera', 1]], B = [['Rodapé de Letras', 1], ...A], C = [B[0], ['Captura do Holyrics', 0], A[1]];
const menu = `<div class="jan" style="left:130px;top:170px;width:470px"><div class="c" style="padding:10px">${['Captura de tela', 'Dispositivo de captura de vídeo', 'Imagem', 'Navegador', 'Texto'].map((t) => `<div class="lin" ${t === 'Navegador' ? 'id="nav"' : ''}>${t}</div>`).join('')}</div></div>`;
const props = janela('Propriedades de Rodapé de Letras', `<div class="cam"><label>URL</label><div class="v" id="url">http://localhost:8787/rodape.html?estilo=faixa&fonte=Mon…</div><label>Largura</label><div class="v" id="lar">1920</div><label>Altura</label><div class="v" id="alt">1080</div></div>
<div id="desl" style="margin:24px 0 8px;display:flex;gap:14px;align-items:center"><span class="cx on"></span>Desligar fonte quando não estiver visível</div><div style="text-align:right;margin-top:20px"><span class="bot az" id="ok">OK</span></div>`, 'left:0;top:0;width:1100px');
export default {
  codigo: 'P04', titulo: 'Colocar no OBS', linhaAbertura: 'O rodapé na cena do louvor, por cima da câmera.', manual: 'Colocar no OBS',
  abertura: 'Neste vídeo, você vai colocar o rodapé de letras na cena do louvor, dentro do OBS.',
  fechamento: 'Pronto! O rodapé está na live, e não precisa mais mexer no OBS durante o louvor.',
  resultado: 'O rodapé aparece na cena do louvor, por cima da câmera.',
  palco: 'estilo', item: MUSICA, slide: 2,
  preparar: async ({ p }) => { await p.evaluate(() => { document.getElementById('rod').src = 'about:blank'; }); },
  cenas: [
    { fala: 'Abra o Estúdio no navegador, em localhost:8787. Em Estilo do rodapé, clique em Copiar, ao lado do endereço.', acao: async ({ g, d }) => { await g.espera(2300); await g.destacar(d.locator('#urlObs'), 1600, true); await g.tocar(d.locator('#copiarUrl')); await aviso(d, 'URL copiada'); await g.espera(500); } },
    { fala: 'No OBS, escolha a cena do louvor. No quadro Fontes, clique no mais, e em Navegador.', acao: async ({ g, e }) => { await g.palco('duplo', fontes(A) + N); await g.espera(1700); await g.tocar(e.locator('#mais')); await g.esquema(fontes(A) + menu + N); await g.tocar(e.locator('#nav'), 600); } },
    { fala: 'Cole o endereço em URL. O tamanho é 1920 por 1080.', acao: async ({ g, e }) => { await g.palco('cheio', props + N); await g.destacar(e.locator('#url'), 1500, true); await g.destacar(e.locator('#lar'), 800, true); await g.destacar(e.locator('#alt'), 800, true); } },
    { fala: 'Marque a opção de desligar a fonte quando não estiver visível, e clique em OK.', acao: async ({ g, e }) => { await g.destacar(e.locator('#desl'), 2400, true); await g.tocar(e.locator('#ok')); } },
    { fala: 'O rodapé precisa ficar em cima da câmera na lista, e cobrir a tela inteira. O atalho é Ctrl+F.', acao: async ({ g, e, p }) => { await g.palco('duplo', fontes(B) + N); await p.evaluate(() => { document.getElementById('rod').src = '/rodape.html'; }); await g.destacar(e.locator('#f0'), 2400, true); await rodape(p); await g.espera(900); } },
    { fala: 'Se antes a cena capturava a tela do Holyrics, esconda essa fonte. O rodapé fica no lugar dela.', acao: async ({ g, e }) => { await g.espera(1300); await g.tocar(e.locator('#v1')); await g.esquema(fontes(C) + N); await g.espera(1200); } },
    { fala: 'Usa outra cena no louvor? Copie a fonte, e cole como referência na outra cena.', acao: async ({ g, e }) => { await g.destacar(e.locator('#f0'), 2600, true); } },
  ],
};
