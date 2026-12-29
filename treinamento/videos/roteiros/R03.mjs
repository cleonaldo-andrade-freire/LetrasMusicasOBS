import { deslizar, figura, PADRAO } from '../comum.mjs';
export default {
  codigo: 'R03', titulo: 'Conferir a TV do salão', linhaAbertura: 'Dá para ler da última fileira?', manual: 'Conferir a TV do salão',
  abertura: 'Neste vídeo, você vai descobrir se dá para ler a letra lá da última fileira.',
  fechamento: 'Pronto! Agora faça o teste final: projete na TV, e vá até o fundo do salão.',
  resultado: 'Você sabe até que distância a letra é confortável de ler.',
  palco: 'salao', ligado: true, letra: `${PADRAO}\n\nSanto, santo\nDigno de louvor`,
  cenas: [
    { fala: 'Em Cenários, escolha a imagem de fundo que você usa no Holyrics.', acao: async (c) => { await c.g.enviar(c.d.locator('#imgTv'), figura('fundo-tv')); } },
    { fala: 'O Estúdio escurece um pouco o fundo, para a letra se destacar. Faça o mesmo no tema do Holyrics.', acao: async (c) => { await c.g.destacar(c.p.locator('#tv'), 2600); } },
    { fala: 'Em distância, coloque quantos metros há da última fileira até a TV.', acao: async (c) => { await deslizar(c, 'distancia', 6); } },
    { fala: 'Embaixo da prévia da TV, ele calcula o tamanho real da letra, numa TV de 49 polegadas, e diz até onde a leitura é confortável.', acao: async (c) => { await c.g.destacar(c.d.locator('#infoTv'), 4200, true); } },
    { fala: 'Ficou pequena? Use menos linhas no slide, ou linhas mais curtas. Veja como a letra cresce.', acao: async (c) => { await c.g.escolher(c.d.locator('#maxTv'), '130'); await c.g.tocar(c.d.locator('#slides .slide').nth(3)); await c.g.destacar(c.d.locator('#infoTv'), 1200); } },
    { fala: 'Marque a área segura para ver a margem. A letra não pode encostar na borda da TV.', acao: async (c) => { await c.g.tocar(c.d.locator('#guiaTv')); await c.g.espera(300); await c.g.destacar(c.p.locator('#tv'), 2000); } },
    { fala: 'O Estúdio só simula. O tamanho e a cor de verdade, você ajusta no tema do Holyrics.', acao: async (c) => { await c.g.espera(2600); } },
  ],
};
