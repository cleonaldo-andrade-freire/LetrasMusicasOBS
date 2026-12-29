import { aviso, FORA, janela, nota } from '../comum.mjs';
const N = nota('Holyrics');
const editor = (t, on) => janela('Editar música (Holyrics)', `<div style="color:#bac2d0;margin-bottom:8px">Letra</div><pre id="txt" style="background:${on ? '#22395f' : '#15181f'};border-radius:6px;padding:14px 18px;font-size:22px;height:500px;overflow:hidden">${t}</pre><div style="text-align:right;margin-top:16px"><span class="bot az" id="salvar">Salvar</span></div>`, 'left:0;top:0;width:1100px');
export default {
  codigo: 'L02', titulo: 'Formatar uma música', linhaAbertura: 'Slides de até 4 linhas, com até 32 caracteres por linha.', manual: 'Formatar uma música',
  abertura: 'Neste vídeo, você vai deixar a letra de uma música no tamanho certo para a TV e para a live.',
  fechamento: 'Pronto! A música está no padrão. Comece pelas músicas do próximo culto.',
  resultado: 'A música está no padrão da TV e da live.',
  palco: 'cheio', esquema: editor(FORA) + N, ligado: true,
  cenas: [
    { fala: 'No Holyrics, abra a música para editar. Selecione a letra toda, com Ctrl+A, e copie com Ctrl+C.', acao: async ({ g, e }) => { await g.espera(1500); await g.tocar(e.locator('#txt')); await g.espera(700); await g.esquema(editor(FORA, true) + N); } },
    { fala: 'No Estúdio, em Letra local, escreva o título.', acao: async ({ g, d }) => { await g.palco('lado'); await g.trocar(d.locator('#titulo'), 'Manhã de esperança', 30); } },
    { fala: 'E troque o texto pela letra que você copiou.', acao: async ({ g, d }) => { await g.tocar(d.locator('#letra')); await g.espera(400); await d.locator('#letra').fill(FORA); await g.espera(1400); } },
    { fala: 'Veja os avisos. As linhas estão longas demais: na TV, a letra fica pequena.', acao: async ({ g, d, p }) => { await g.destacar(d.locator('#slides .av').first(), 1700, true); await g.destacar(p.locator('#tv'), 1700); } },
    { fala: 'Clique em Formatar no padrão. Ele quebra as linhas longas, e divide os slides grandes.', acao: async ({ g, d }) => { await g.espera(300); await g.tocar(d.locator('#btnFormatar')); await aviso(d, 'Formatado'); await g.espera(600); } },
    { fala: 'Agora passe slide por slide, e leia. Cada um precisa fazer sentido sozinho.', acao: async ({ g, d }) => { await g.tocar(d.locator('#slides .slide').nth(1)); await g.espera(400); await g.tocar(d.locator('#slides .slide').nth(2)); await g.espera(300); } },
    { fala: 'Não gostou de um corte? Mude direto no texto. A prévia acompanha na hora.', acao: async ({ g, d }) => { await g.destacar(d.locator('#letra'), 2400, true); } },
    { fala: 'No fim, clique em Copiar para o Holyrics.', acao: async ({ g, d }) => { await g.espera(300); await g.tocar(d.locator('#btnCopiar')); await aviso(d, 'Letra copiada'); await g.espera(700); } },
    { fala: 'De volta ao Holyrics, cole por cima da letra antiga, e salve a música.', acao: async ({ g, e, p }) => { await g.palco('cheio', editor(FORA, true) + N); await g.espera(700); const t = await p.evaluate(() => window.__copiado); await g.esquema(editor(t) + N); await g.espera(900); await g.tocar(e.locator('#salvar')); } },
  ],
};
