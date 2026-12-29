import { aviso } from '../comum.mjs';
const LETRA = 'EU VOU CANTAR, EU VOU CANTAR\nA TUA GRAÇA ME ALCANÇOU\nEU VOU CANTAR, EU VOU CANTAR\nTEU AMOR ME TRANSFORMOU\n\nGRANDE É O SENHOR DEUS\nE DIGNO DE TODO LOUVOR';
export default {
  codigo: 'R02', titulo: 'Maiúsculas e minúsculas', linhaAbertura: 'TV em maiúsculas, live em minúsculas.', manual: 'Maiúsculas, minúsculas e nome da música',
  abertura: 'Neste vídeo, você vai deixar a letra em minúsculas na live, mesmo que na TV ela esteja em maiúsculas.',
  fechamento: 'Pronto! A TV continua como estava, e a live ficou mais leve de ler.',
  resultado: 'A TV fica em maiúsculas, e a live em minúsculas.',
  palco: 'lado', ligado: true, letra: LETRA,
  cenas: [
    { fala: 'Muitas igrejas usam a letra toda em maiúsculas no Holyrics. Na TV, funciona bem.', acao: async ({ g, p }) => { await g.espera(1500); await g.destacar(p.locator('#tv'), 2000); } },
    { fala: 'Mas no rodapé, ela ocupa mais espaço, e cansa a leitura.', acao: async ({ g, p }) => { await g.destacar(p.locator('#live'), 2400); } },
    { fala: 'Em Estilo do rodapé, marque Letra em minúsculas.', acao: async ({ g, d }) => { await g.espera(700); await g.tocar(d.locator('#minusculas')); await g.espera(1000); } },
    { fala: 'Só a live mudou. A TV e o Holyrics continuam iguais.', acao: async ({ g, p }) => { await g.destacar(p.locator('#live'), 1600); await g.destacar(p.locator('#tv'), 1400); } },
    { fala: 'Nomes como Deus, Jesus e Senhor continuam com a primeira letra maiúscula.', acao: async ({ g, d, p }) => { await g.tocar(d.locator('#slides .slide').nth(1)); await g.espera(600); await g.destacar(p.locator('#live'), 2400); } },
    { fala: 'Se quiser, marque também Mostrar nome da música. Ele aparece em cima da letra.', acao: async ({ g, d, p }) => { await d.locator('#titulo').evaluate((e) => { e.value = 'Manhã de esperança'; e.dispatchEvent(new Event('input')); }); await g.espera(500); await g.tocar(d.locator('#mostrarTitulo')); await g.espera(500); await g.destacar(p.locator('#live'), 1800); } },
    { fala: 'Para valer na live, copie o endereço de novo, e troque no OBS.', acao: async ({ g, d }) => { await g.espera(500); await g.tocar(d.locator('#copiarUrl')); await aviso(d, 'URL copiada'); await g.espera(700); } },
  ],
};
