import { CONSOLE, DIAG, diagnostico, janela, marcar, MUSICA, PASTA } from '../comum.mjs';
const BLOCO = janela('config.json - Bloco de Notas', `<pre>{
  "holyricsUrl": <span id="u">"http://127.0.0.1:8091"</span>,
  "token": <span id="t">"cole o token aqui"</span>,
  "porta": <span id="p">8787</span>
}</pre>`, 'left:700px;top:240px;width:1000px');
export default {
  codigo: 'P03', titulo: 'Ligar o servidor', linhaAbertura: 'Preencher o config.json, ligar e testar.', manual: 'Ligar o servidor',
  abertura: 'Neste vídeo, você vai ligar o servidor do rodapé, no computador do OBS, e testar a conexão.',
  fechamento: 'Pronto! O servidor está ligado e já conversa com o Holyrics.',
  resultado: 'O servidor está ligado e conversa com o Holyrics.',
  palco: 'cheio', esquema: PASTA, item: MUSICA, slide: 3,
  cenas: [
    { fala: 'Na pasta do sistema, abra o config.json com o Bloco de Notas. Se ele não existir, faça uma cópia do config.exemplo.json.', acao: async ({ g, e }) => { await g.espera(900); await g.tocar(e.locator('#cfg')); await marcar(e.locator('#cfg')); await g.espera(1200); await g.esquema(PASTA + BLOCO); } },
    { fala: 'Confira o endereço e a porta do Holyrics. Se ele estiver em outro computador, use o IP desse computador.', acao: async ({ g, e }) => { await g.destacar(e.locator('#u'), 3000, true); } },
    { fala: 'Cole o token entre as aspas, e salve. A última porta, 8787, fica como está.', acao: async ({ g, e }) => { await g.destacar(e.locator('#t'), 1500, true); await e.locator('#t').evaluate((x) => { x.textContent = '"a1b2c3d4e5"'; }); await g.espera(700); await g.destacar(e.locator('#p'), 1400, true); } },
    { fala: 'Agora, dois cliques em Iniciar-Rodape.bat. Quando esta janela aparece, está ligado. Deixe ela aberta durante o culto.', acao: async ({ g, e }) => { await g.esquema(PASTA); await g.tocar(e.locator('#ini')); await marcar(e.locator('#ini')); await g.espera(300); await g.esquema(PASTA + CONSOLE('left:640px;top:330px;width:1130px')); await g.destacar(e.locator('.jan').last(), 2600); } },
    { fala: 'Para testar, projete uma letra no Holyrics, e abra o endereço de teste no navegador.', acao: async ({ g, e }) => { await g.destacar(e.locator('#ends'), 1500); await g.esquema(DIAG); await g.destacar(e.locator('#end'), 1800, true); } },
    { fala: 'Se aparecer o nome da música e a letra do slide, está tudo conectado.', acao: async ({ g, p }) => { await diagnostico(p).filter({ hasText: 'Manhã de esperança' }).waitFor(); await g.destacar(diagnostico(p), 2800); } },
    { fala: 'Para não depender da janela, feche ela e abra o Instalar-Servico.bat. O servidor passa a ligar sozinho, junto com o Windows.', acao: async ({ g, e }) => { await g.esquema(PASTA); await g.espera(1200); await g.tocar(e.locator('#srv')); await marcar(e.locator('#srv')); await g.espera(1500); } },
    { fala: 'Mudou o config.json? Feche e abra a janela de novo. Com o serviço, rode o instalador outra vez.', acao: async ({ g, e }) => { await g.destacar(e.locator('#cfg'), 1600, true); await g.destacar(e.locator('#srv'), 1600, true); } },
  ],
};
