import { barra, janela, marcar, nota } from '../comum.mjs';
const N = nota('Holyrics');
const menu = (aberto) => `<div class="jan" style="left:0;top:0;width:900px"><div class="c" style="padding:12px 20px;display:flex;gap:34px;align-items:center"><span id="arq">Arquivo</span>${barra(80)}${barra(110)}${barra(70)}</div></div>${aberto ? '<div class="jan" style="left:0;top:64px;width:420px"><div class="c" style="padding:10px"><div class="lin">${barra(150)}</div><div class="lin">${barra(200)}</div><div class="lin" id="conf">Configurações</div><div class="lin">${barra(110)}</div></div></div>' : ''}`;
const api = (on) => janela('Configurações', `<div style="display:grid;grid-template-columns:260px 1fr;gap:26px"><div><div class="lin">${barra(120)}</div><div class="lin">${barra(170)}</div><div class="lin on" id="sec">API Server</div></div><div><div class="lin" id="lig"><span class="cx ${on ? 'on' : ''}"></span>Ativar servidor local</div><div class="cam" style="margin:18px 14px;grid-template-columns:auto 160px;justify-content:start"><label>Porta</label><div class="v" id="porta">8091</div></div><div style="margin:26px 14px 6px"><span class="bot" id="ger">Gerenciar permissões</span></div></div></div>`, 'left:240px;top:120px;width:980px');
const perm = (marcado) => janela('Gerenciar permissões', `<div class="cam"><label>Nome</label><div class="v" id="nome">Rodape OBS</div><label>Token</label><div class="v" id="tok">a1b2c3d4e5 (exemplo)</div></div><div style="margin-top:18px"><div class="lin"><span class="cx"></span>${barra(190)}</div><div class="lin" id="gcp"><span class="cx ${marcado ? 'on' : ''}"></span>GetCurrentPresentation</div><div class="lin"><span class="cx"></span>${barra(240)}</div></div><div style="text-align:right;margin-top:16px"><span class="bot az" id="ok">Salvar</span></div>`, 'left:860px;top:210px;width:860px');
export default {
  codigo: 'P02', titulo: 'Liberar o Holyrics', linhaAbertura: 'O API Server, o token e a única permissão que precisa.', manual: 'Liberar o Holyrics',
  abertura: 'Neste vídeo, você vai liberar o Holyrics para o rodapé saber qual slide está no ar. É uma vez só.',
  fechamento: 'Pronto! Você já tem a porta e o token. No próximo vídeo, eles entram no config.json.',
  resultado: 'O Holyrics está liberado, e você tem a porta e o token.',
  palco: 'cheio', esquema: menu(false) + N,
  cenas: [
    { fala: 'No computador do Holyrics, abra o menu Arquivo, e depois Configurações.', acao: async ({ g, e }) => { await g.espera(1300); await g.tocar(e.locator('#arq')); await g.esquema(menu(true) + N); await g.tocar(e.locator('#conf'), 700); } },
    { fala: 'Procure a parte do API Server, e ative o servidor local.', acao: async ({ g, e }) => { await g.esquema(menu(false) + api(false) + N); await g.destacar(e.locator('#sec'), 900); await g.tocar(e.locator('#lig .cx')); await g.esquema(menu(false) + api(true) + N); await g.espera(500); } },
    { fala: 'Anote a porta. No nosso teste, foi 8091.', acao: async ({ g, e }) => { await g.destacar(e.locator('#porta'), 2200, true); } },
    { fala: 'Agora clique em Gerenciar permissões, e crie um token novo. Dê um nome fácil, como Rodapé OBS.', acao: async ({ g, e }) => { await g.espera(500); await g.tocar(e.locator('#ger')); await g.esquema(menu(false) + api(true) + perm(false) + N); await g.espera(700); await g.destacar(e.locator('#nome'), 1800, true); } },
    { fala: 'Na lista de ações, marque só GetCurrentPresentation. O rodapé não precisa de mais nada.', acao: async ({ g, e }) => { await g.espera(1200); await g.tocar(e.locator('#gcp .cx')); await g.esquema(menu(false) + api(true) + perm(true) + N); await g.destacar(e.locator('#gcp'), 2000); } },
    { fala: 'Copie o token e guarde. Ele funciona como uma senha: não mostre na live, nem mande em grupo.', acao: async ({ g, e }) => { await g.destacar(e.locator('#tok'), 2600, true); } },
    { fala: 'Clique em Salvar aqui, e salve também a janela de configurações.', acao: async ({ g, e }) => { await g.espera(500); await g.tocar(e.locator('#ok')); await g.esquema(menu(false) + api(true) + N); await g.espera(900); await marcar(e.locator('#sec')); } },
  ],
};
