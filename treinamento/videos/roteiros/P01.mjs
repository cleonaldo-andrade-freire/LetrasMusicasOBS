import { MUSICA, passar, rodape, slide, VERSICULO } from '../comum.mjs';
export default {
  codigo: 'P01', titulo: 'Como funciona', linhaAbertura: 'Uma letra só, na TV do salão e na live.', manual: 'Como funciona',
  abertura: 'Neste vídeo, você vai entender como a letra do Holyrics chega na TV e também na live.',
  fechamento: 'Pronto! Quem opera o Holyrics já opera o rodapé, sem perceber.',
  resultado: 'O operador passa o slide, e a live acompanha sozinha.',
  item: MUSICA, slide: 2,
  cenas: [
    { fala: 'À esquerda, o Holyrics. É só nele que você mexe durante o louvor.', acao: async ({ g, h }) => { await g.destacar(h, 2400); } },
    { fala: 'A TV do salão mostra o slide inteiro, com até quatro linhas.', acao: async ({ g, p }) => { await g.destacar(p.locator('#tv'), 2400); } },
    { fala: 'Na live, a mesma letra vira um rodapé de duas linhas, sem cobrir quem está cantando.', acao: async ({ g, p }) => { await rodape(p); await g.destacar(p.locator('#live'), 2800); } },
    { fala: 'Veja: ao passar o slide no Holyrics, a TV e a live trocam juntas.', acao: async (c) => { await c.g.espera(900); await passar(c, MUSICA, 3); await c.g.espera(1500); await passar(c, MUSICA, 4); await c.g.espera(900); } },
    { fala: 'Tela em branco? O rodapé some.', acao: async (c) => { await c.g.tocar(c.h.locator('#hbranco')); await c.noAr(MUSICA, 4, true); await rodape(c.p, false); await c.g.espera(900); } },
    { fala: 'A capa da música, com o nome e o artista, aparece só na TV.', acao: async (c) => { await passar(c, MUSICA, 1); await c.g.destacar(c.p.locator('#tv'), 1800); } },
    { fala: 'Um versículo também aparece só na TV. O rodapé é das músicas.', acao: async (c) => { await c.noAr(VERSICULO, 1); await c.g.destacar(slide(c.h, 1), 2000, true); } },
    { fala: 'E quando a letra volta, o rodapé volta sozinho.', acao: async (c) => { await c.noAr(MUSICA, 1); await c.g.espera(300); await passar(c, MUSICA, 2); await rodape(c.p); await c.g.espera(1200); } },
  ],
};
