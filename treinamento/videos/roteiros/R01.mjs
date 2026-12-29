import { aviso, deslizar, figura, janela, nota, PADRAO } from '../comum.mjs';
export default {
  codigo: 'R01', titulo: 'Escolher o visual', linhaAbertura: 'Estilo, tamanho, cor e altura do rodapé.', manual: 'Escolher o visual',
  abertura: 'Neste vídeo, você vai escolher como o rodapé aparece na live.',
  fechamento: 'Pronto! O rodapé está com a cara da sua igreja. Guarde o endereço: ele é que lembra das suas escolhas.',
  resultado: 'O rodapé está com o visual escolhido, também no OBS.',
  palco: 'estilo', ligado: true, letra: PADRAO,
  cenas: [
    { fala: 'No Estúdio, em Cenários, escolha uma foto da sua transmissão. Assim você vê o rodapé sobre a câmera de verdade.', acao: async (c) => { await c.g.enviar(c.d.locator('#imgCena'), figura('louvor')); await c.g.destacar(c.d.locator('.yt'), 1800); } },
    { fala: 'Em Estilo, experimente os três: a faixa, o degradê na base, e só o texto com sombra.', acao: async (c) => { await c.g.espera(500); await c.g.escolher(c.d.locator('#estilo'), 'degrade'); await c.g.espera(300); await c.g.escolher(c.d.locator('#estilo'), 'limpo'); await c.g.espera(300); await c.g.escolher(c.d.locator('#estilo'), 'faixa'); } },
    { fala: 'O tamanho do texto precisa ser legível no celular. Muita gente assiste por ele.', acao: async (c) => { await deslizar(c, 'tamanho', 62); await c.g.espera(600); } },
    { fala: 'A opacidade controla quanto a faixa escura esconde a imagem.', acao: async (c) => { await deslizar(c, 'opacidade', 45); } },
    { fala: 'E a distância da base sobe o rodapé, se houver um logo embaixo.', acao: async (c) => { await deslizar(c, 'margem', 130); } },
    { fala: 'A primeira cor é a do destaque. Use a cor da sua igreja.', acao: async (c) => { await c.g.irPara(c.d.locator('#destaque')); await c.g.espera(500); await c.d.locator('#destaque').fill('#3ccf8e'); await c.g.destacar(c.d.locator('#destaque'), 1500); } },
    { fala: 'Gostou? Clique em Copiar. O endereço leva todas as escolhas dentro dele.', acao: async (c) => { await c.g.espera(800); await c.g.tocar(c.d.locator('#copiarUrl')); await aviso(c.d, 'URL copiada'); await c.g.destacar(c.d.locator('#urlObs'), 1600); } },
    { fala: 'No OBS, abra as propriedades do Rodapé de Letras, troque o endereço antigo por este, e clique em OK.', acao: async ({ g, e, p }) => { const u = await p.evaluate(() => window.__copiado); await g.palco('duplo', janela('Propriedades de Rodapé de Letras', `<div class="cam"><label>URL</label><div class="v" id="url">${u.replace(/&/g, '&amp;')}</div><label>Largura</label><div class="v">1920</div><label>Altura</label><div class="v">1080</div></div><div style="text-align:right;margin-top:26px"><span class="bot az" id="ok">OK</span></div>`, 'left:0;top:0;width:800px') + nota('OBS')); await g.destacar(e.locator('#url'), 2600, true); await g.tocar(e.locator('#ok')); } },
  ],
};
