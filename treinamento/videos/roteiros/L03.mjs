import { arquivo, janela, marcar, nota, PASTA } from '../comum.mjs';
const con = (extra = '') => janela('Converter musicas do Holyrics para o padrao', `<pre>Convertendo: musicas-originais\\louvores.mufl

<span id="perg">Passar as letras que estao em MAIUSCULAS para
minusculas (bom para o YouTube)? [S/N]</span> <b id="s">${extra ? 'S' : ''}</b>
${extra}</pre>`, 'left:560px;top:240px;width:1160px');
const SAIDA = '\n<span id="res">48 músicas lidas, 31 alteradas.\nArquivo para importar no Holyrics:\n  musicas-convertidas\\louvores_padrao.mufl\nRelatório:\n  musicas-convertidas\\louvores_relatorio.md</span>';
const orig = janela('musicas-originais', arquivo('louvores.mufl', 'Arquivo do Holyrics', 'mufl'), 'left:960px;top:0;width:800px');
const conv = janela('musicas-convertidas', arquivo('louvores_padrao.mufl', 'Arquivo do Holyrics', 'pad') + arquivo('louvores_relatorio.md', 'Texto', 'rel'), 'left:0;top:0;width:900px');
const REL = janela('louvores_relatorio.md', '<div style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div><b>Antes</b><pre style="font-size:21px">Quando a manhã desperta sobre a cidade\nEu lembro que a Tua bondade nunca falhou</pre></div><div><b>Depois</b><pre style="font-size:21px">Quando a manhã desperta\nsobre a cidade\nEu lembro que a Tua bondade\nnunca falhou</pre></div></div>', 'left:300px;top:300px;width:1300px');
export default {
  codigo: 'L03', titulo: 'Várias músicas de uma vez', linhaAbertura: 'O conversor ajusta o acervo inteiro do Holyrics.', manual: 'Várias músicas de uma vez',
  abertura: 'Neste vídeo, você vai ajustar muitas músicas de uma vez, sem abrir uma por uma.',
  fechamento: 'Pronto! O acervo está no padrão, e o arquivo original continua guardado.',
  resultado: 'As músicas foram ajustadas de uma vez só.',
  palco: 'cheio', esquema: PASTA + nota('Holyrics e do Windows'),
  cenas: [
    { fala: 'Antes de tudo, faça um backup do Holyrics. E confira se o computador tem o Node.js instalado.', acao: async ({ g }) => { await g.espera(3000); } },
    { fala: 'No Holyrics, exporte as músicas para um arquivo .mufl, e coloque na pasta musicas-originais.', acao: async ({ g, e }) => { await g.espera(1200); await g.esquema(PASTA + orig); await g.destacar(e.locator('#mufl'), 2400, true); } },
    { fala: 'Dê dois cliques em Converter-Musicas.bat. Ele pega o arquivo mais recente da pasta.', acao: async ({ g, e }) => { await g.tocar(e.locator('#conv')); await marcar(e.locator('#conv')); await g.espera(500); await g.esquema(PASTA + con()); } },
    { fala: 'Ele pergunta se as letras em maiúsculas devem passar para minúsculas. Tecle S para sim, ou N para não.', acao: async ({ g, e }) => { await g.destacar(e.locator('#perg'), 3000); await g.esquema(PASTA + con(SAIDA)); await g.espera(600); } },
    { fala: 'Quando termina, ele diz quantas músicas mudou, e onde salvou.', acao: async ({ g, e }) => { await g.destacar(e.locator('#res'), 2600, true); } },
    { fala: 'Leia o relatório. Ele mostra o antes e o depois de cada slide que mudou.', acao: async ({ g, e }) => { await g.esquema(conv); await g.tocar(e.locator('#rel')); await g.esquema(conv + REL); await g.espera(2200); } },
    { fala: 'Depois, importe no Holyrics o arquivo que termina em padrão. Confira se as músicas foram substituídas, e não duplicadas.', acao: async ({ g, e }) => { await g.esquema(conv + nota('Holyrics e do Windows')); await g.destacar(e.locator('#pad'), 3200, true); } },
  ],
};
