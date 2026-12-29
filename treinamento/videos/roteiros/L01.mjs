import { FORA, rodape } from '../comum.mjs';
export default {
  codigo: 'L01', titulo: 'Conhecer o Estúdio', linhaAbertura: 'A tela para ver a TV e a live antes do culto.', manual: 'Conhecer o Estúdio',
  abertura: 'Neste vídeo, você vai conhecer o Estúdio, a tela onde você prepara as letras e o visual do rodapé.',
  fechamento: 'Pronto! No Estúdio você testa à vontade. Nada do que fizer em Letra local vai para o ar.',
  resultado: 'Você sabe onde fica cada parte do Estúdio.',
  palco: 'estudio', letra: FORA,
  cenas: [
    { fala: 'Com o servidor ligado, abra o navegador em localhost:8787/studio.html.', acao: async ({ g, d }) => { await g.espera(1200); await g.destacar(d.locator('header h1'), 1800); } },
    { fala: 'À esquerda fica a letra da música. Uma linha em branco separa um slide do outro.', acao: async ({ g, d }) => { await g.ampliar(d.locator('#cardLetra'), 1.6); await g.destacar(d.locator('#cardLetra'), 2800); await g.ampliar(null); } },
    { fala: 'No meio, a TV do salão. E ao lado, o rodapé, como vai aparecer na live.', acao: async ({ g, d }) => { await g.destacar(d.locator('.tv'), 2000); await g.destacar(d.locator('.yt'), 2000); } },
    { fala: 'Use as setas do teclado para passar os slides, e a letra B para a tela em branco.', acao: async ({ g, d }) => { const b = d.locator('body'); await b.press('ArrowRight'); await g.espera(700); await b.press('ArrowLeft'); await g.espera(500); await b.press('b'); await g.espera(700); await b.press('b'); } },
    { fala: 'Mais abaixo, ficam os slides, com aviso no que está fora do padrão.', acao: async ({ g, d }) => { await g.ampliar(d.locator('#slides'), 1.8); await g.destacar(d.locator('#slides .av').first(), 1200, true); await g.ampliar(null); } },
    { fala: 'Aqui ficam o estilo do rodapé, e os cenários, para simular com imagens da sua igreja.', acao: async ({ g, d }) => { await g.destacar(d.locator('.card', { has: d.locator('#estilo') }), 1200); await g.destacar(d.locator('.card', { has: d.locator('#imgCena') }), 1800); } },
    { fala: 'No alto, Holyrics ao vivo mostra aqui o que está no ar no Holyrics. E o botão Ajuda abre estes vídeos e o manual.', acao: async ({ g, d }) => { await g.destacar(d.locator('[data-fonte=holyrics]'), 2600, true); await g.espera(900); await g.destacar(d.locator('#btnAjuda'), 1800, true); } },
  ],
};
