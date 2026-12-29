import { CONSOLE, MUSICA, passar, rodape } from '../comum.mjs';
export default {
  codigo: 'V01', titulo: 'No dia do culto', linhaAbertura: 'O que conferir ao chegar, e o que fazer no louvor.', manual: 'No dia do culto',
  abertura: 'Neste vídeo, você vai ver o que conferir antes do culto, e como operar durante o louvor.',
  fechamento: 'Pronto! Teste antes, e depois é só passar os slides.',
  resultado: 'Teste antes do culto. Depois, é só passar os slides.',
  palco: 'cheio', esquema: '<div style="display:grid;gap:26px;font-size:36px;padding-top:60px"><div class="lin" id="c1"><span class="cx"></span>Holyrics aberto, projetando na TV</div><div class="lin" id="c2"><span class="cx"></span>Servidor do rodapé ligado</div><div class="lin" id="c3"><span class="cx"></span>OBS aberto, na cena do louvor</div><div class="lin" id="c4"><span class="cx"></span>Teste com um slide de letra</div></div>',
  item: MUSICA, slide: 1,
  cenas: [
    { fala: 'Ao chegar, ligue os computadores e abra o Holyrics. Veja se ele está projetando na TV, e não na tela do operador.', acao: async ({ g, e }) => { await g.espera(2600); await g.tocar(e.locator('#c1 .cx')); await e.locator('#c1 .cx').evaluate((x) => x.classList.add('on')); } },
    { fala: 'Confira se a janela do servidor está aberta. Com o serviço instalado, não há janela, e ele já está ligado.', acao: async ({ g, e, p }) => { await g.espera(500); await p.evaluate((h) => document.getElementById('esquema').insertAdjacentHTML('beforeend', h), CONSOLE('left:820px;top:60px;width:980px')); await g.espera(2200); await g.tocar(e.locator('#c2 .cx')); await e.locator('#c2 .cx').evaluate((x) => x.classList.add('on')); } },
    { fala: 'Abra o OBS, e faça o teste: passe para um slide de letra, e veja se o rodapé aparece.', acao: async (c) => { await c.g.tocar(c.e.locator('#c3 .cx')); await c.e.locator('#c3 .cx').evaluate((x) => x.classList.add('on')); await c.g.espera(600); await c.g.palco('culto'); await passar(c, MUSICA, 2); await rodape(c.p); await c.g.espera(1200); } },
    { fala: 'Funcionou? Deixe a tela em branco até o louvor começar.', acao: async (c) => { await c.g.espera(900); await c.g.tocar(c.h.locator('#hbranco')); await c.noAr(MUSICA, 2, true); await rodape(c.p, false); await c.g.espera(700); } },
    { fala: 'Na hora do louvor, trabalhe no Holyrics como sempre. O rodapé acompanha cada slide.', acao: async (c) => { await c.g.espera(400); await passar(c, MUSICA, 2); await c.g.espera(1200); await passar(c, MUSICA, 3); await c.g.espera(1000); } },
    { fala: 'Se o refrão tem um slide próprio, é só ir para ele. A live vai junto.', acao: async (c) => { await c.g.espera(500); await passar(c, MUSICA, 4); await c.g.espera(1500); } },
    { fala: 'No fim da música, o último slide fica vazio, e o rodapé sai sozinho.', acao: async (c) => { await c.g.espera(600); await passar(c, MUSICA, 5); await rodape(c.p, false); await c.g.espera(900); } },
    { fala: 'Só não feche a janela do servidor. Pode minimizar.', acao: async ({ g }) => { await g.palco('cheio', CONSOLE('left:300px;top:200px;width:1130px')); await g.espera(1500); } },
  ],
};
