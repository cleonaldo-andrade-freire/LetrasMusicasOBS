/**
 * Motor dos microvídeos: sistema simulado + navegador + narração neural + legenda + ffmpeg.
 * Adaptado do treinamento do Lower Thirds ENT, com o Holyrics em esquema, a TV e a live ao lado do Estúdio.
 *
 * Um roteiro é { codigo, titulo, linhaAbertura, abertura, fechamento, resultado, manual, palco?, esquema?, ligado?, item?, slide?, cenas: [{ fala, acao?, pausa? }] }.
 * A narração e a ação de cada cena começam juntas; a cena termina quando as duas acabam.
 */
import { chromium } from 'playwright';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { subirApp } from './app.mjs';

const AQUI = fileURLToPath(new URL('.', import.meta.url));
const PRONTOS = join(AQUI, '../../ajuda/videos');
const VOZ = 'pt-BR-FranciscaNeural';
const RITMO = '+5%';

// ---------- narração (guardada por texto: regravar a tela não gera a voz de novo) ----------
// Só a voz usa estas trocas; a legenda mostra o texto original.
const LEITURA = [
  [/localhost:8787\/studio\.html/g, 'localhost, dois pontos, oitenta e sete, oitenta e sete, barra studio ponto agá tê ême éle'], [/localhost:8787/g, 'localhost, dois pontos, oitenta e sete, oitenta e sete'],
  [/Iniciar-Rodape\.bat/g, 'Iniciar Rodapé ponto bat'], [/Instalar-Servico\.bat/g, 'Instalar Serviço ponto bat'], [/Converter-Musicas\.bat/g, 'Converter Músicas ponto bat'],
  [/config\.exemplo\.json/g, 'config ponto exemplo ponto jêisson'], [/config\.json/g, 'config ponto jêisson'], [/\.mufl/g, 'ponto mufle'], [/Node\.js/g, 'Node jê ésse'],
  [/GetCurrentPresentation/g, 'Guét Cârrent Presentêichon'], [/invalid token/g, 'inválid tôken'], [/unauthorized action/g, 'unótorized équichon'], [/API Server/g, 'êi pi ái sérver'], [/\btoken\b/g, 'tôken'],
  [/Holyrics/g, 'Rólirics'], [/\bOBS\b/g, 'ó bê ésse'], [/\bURL\b/g, 'u érre éle'], [/\blive\b/g, 'laive'], [/Ctrl/g, 'Control'], [/Control\+/g, 'Control mais '], [/1920 por 1080/g, 'mil novecentos e vinte por mil e oitenta'],
];
const lerComo = (t) => LEITURA.reduce((s, [de, para]) => s.replace(de, para), t);
function duracaoSeg(arquivo) {
  const m = spawnSync(ffmpeg, ['-hide_banner', '-i', arquivo], { encoding: 'utf8' }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`sem duração: ${arquivo}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}
/** Uma fala em MP3. O erro da conexão chega pelo fluxo de áudio, então é ouvido aqui para poder tentar de novo. */
async function sintetizar(lida, destino) {
  const t = new MsEdgeTTS();
  await t.setMetadata(VOZ, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = t.toStream(lida, { rate: RITMO });
  const partes = [];
  await new Promise((ok, erro) => { audioStream.on('data', (d) => partes.push(d)).on('end', ok).on('error', erro).on('close', ok); setTimeout(() => erro(new Error('voz demorou demais')), 40000).unref(); });
  if (!partes.length) throw new Error('voz vazia');
  const tmp = `${destino}.${process.pid}.tmp`;
  writeFileSync(tmp, Buffer.concat(partes));
  renameSync(tmp, destino);
}
export async function narrar(falas, pastaSaida) {
  const cache = join(pastaSaida, 'vozes');
  mkdirSync(cache, { recursive: true });
  const saida = [], fila = falas.map((f, i) => [f, i]);
  await Promise.all([1, 2, 3].map(async () => {   // 3 por vez: com mais, o serviço derruba a conexão
    while (fila.length) {
      const [fala, i] = fila.shift(), lida = lerComo(fala);
      const destino = join(cache, `${createHash('sha1').update(`${VOZ}|${RITMO}|${lida}`).digest('hex').slice(0, 16)}.mp3`);
      for (let tentativa = 1; !existsSync(destino); tentativa++) {
        try { await sintetizar(lida, destino); } catch (e) { if (tentativa >= 5) throw new Error(`voz de "${lida}": ${e.message}`); await new Promise((r) => setTimeout(r, 1500 * tentativa)); }
      }
      saida[i] = { arquivo: destino, dur: duracaoSeg(destino) };
    }
  }));
  return saida;
}

// ---------- mouse e gestos ----------
function gestos(p) {
  let x = 1500, y = 1040;
  const espera = (ms) => p.waitForTimeout(ms);
  const caixa = async (alvo) => {
    await alvo.waitFor({ state: 'visible', timeout: 8000 });
    // rola só a página do Estúdio (scrollIntoView moveria também o palco); o cabeçalho dela é fixo e cobre o alto
    const rolou = await alvo.evaluate((el) => {
      const w = el.ownerDocument.defaultView; if (w === w.top) return false;
      const topo = (el.ownerDocument.querySelector('header')?.offsetHeight ?? 0) + 4, r = el.getBoundingClientRect(), livre = w.innerHeight - topo;
      if (el.closest('header') || (r.top >= topo && r.bottom <= w.innerHeight - 4)) return false;
      const y = Math.round(Math.min(Math.max(0, w.scrollY + r.top - topo - Math.max(8, (livre - r.height) / 2)), el.ownerDocument.documentElement.scrollHeight - w.innerHeight));
      if (Math.abs(y - w.scrollY) < 2) return false;
      w.scrollTo({ top: y, behavior: 'smooth' }); return { y };
    });
    // a rolagem suave demora a começar quando o computador está ocupado: espera chegar ao destino
    for (let i = 0; rolou && i < 80 && await alvo.evaluate((el, y) => Math.abs(el.ownerDocument.defaultView.scrollY - y) > 1.5, rolou.y); i++) await espera(60);
    let antes = null;
    for (let i = 0; i < 30; i++) {
      const c = await alvo.boundingBox();
      if (c && antes && Math.abs(c.x - antes.x) + Math.abs(c.y - antes.y) + Math.abs(c.width - antes.width) < 0.5) return c;
      antes = c; await espera(70);
    }
    if (!antes) throw new Error('elemento sem posição na tela');
    return antes;
  };
  const mover = async (nx, ny, ms) => {
    const dist = Math.hypot(nx - x, ny - y), dur = ms ?? Math.min(900, 260 + dist * 0.55);
    await p.evaluate(([a, b, d]) => window.cursor(a, b, d), [nx, ny, dur]);
    // pelo relógio, não por número de passos: com a página pesada, dá menos passos em vez de demorar mais
    for (let t0 = Date.now(), t = 0; t < 1;) {
      t = Math.min(1, (Date.now() - t0) / dur); const s = t * t * (3 - 2 * t);
      await p.mouse.move(x + (nx - x) * s, y + (ny - y) * s);
      if (t < 1) await espera(30);
    }
    x = nx; y = ny;
  };
  const irPara = async (alvo) => { const c = await caixa(alvo); await mover(c.x + c.width / 2, c.y + c.height / 2); };
  const clicar = async () => { await p.evaluate(([a, b]) => window.onda(a, b), [x, y]); await p.mouse.down(); await espera(60); await p.mouse.up(); await espera(280); };
  const tocar = async (alvo, pausa = 300) => { await irPara(alvo); await espera(pausa); await clicar(); };
  return {
    espera, irPara, tocar, clicar,
    palco: async (nome, html) => { await p.evaluate(([n, h]) => window.palco(n, h ?? undefined), [nome, html]); await espera(650); },
    esquema: (html) => p.evaluate((h) => { document.getElementById('esquema').innerHTML = h; }, html),
    destacar: async (alvo, ms = 1600, comMouse = false) => {
      const c = await caixa(alvo);
      if (comMouse) await mover(c.x + c.width / 2, c.y + c.height / 2);
      await p.evaluate((r) => window.realce(r), c); await espera(ms); await p.evaluate(() => window.realce(null)); await espera(200);
    },
    enviar: async (alvo, arquivo) => { const [f] = await Promise.all([p.waitForEvent('filechooser', { timeout: 20000 }), (async () => { const c = await caixa(alvo); await mover(c.x + 70, c.y + c.height / 2); await espera(300); await clicar(); })()]); await espera(500); await f.setFiles(arquivo); await espera(400); },
    /** Aproxima o Estúdio em volta de um elemento; sem elemento, volta ao normal. */
    ampliar: async (alvo, z = 1.7) => { if (alvo) { await caixa(alvo); await alvo.evaluate((el, z) => window.top.ampliar(el.getBoundingClientRect(), z), z); } else await p.evaluate(() => window.ampliar(null)); await espera(650); },
    digitar: async (alvo, texto, ms = 65) => { await tocar(alvo, 150); await p.keyboard.type(texto, { delay: ms }); },
    trocar: async (alvo, texto, ms = 65) => { await tocar(alvo, 150); await p.keyboard.press('Control+A'); await p.keyboard.type(texto, { delay: ms }); },
    // o menu nativo não aparece na captura: a troca é feita direto, com o campo em realce
    escolher: async (alvo, valor) => { await irPara(alvo); await espera(250); const c = await alvo.boundingBox(); await p.evaluate((r) => window.realce(r), c); await alvo.selectOption(valor); await espera(700); await p.evaluate(() => window.realce(null)); },
    arrastar: async (alvo, dx, dy, ms = 1200, ponto) => {
      const c = await caixa(alvo); await mover(c.x + (ponto?.x ?? c.width / 2), c.y + (ponto?.y ?? c.height / 2)); await espera(300);
      await p.evaluate(([a, b]) => window.onda(a, b), [x, y]); await p.mouse.down(); await espera(150); await mover(x + dx, y + dy, ms); await espera(200); await p.mouse.up(); await espera(350);
    },
  };
}

export async function gravar(roteiro, { modo = 'gravar', pastaSaida }) {
  const pasta = join(pastaSaida, roteiro.codigo);
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(join(pasta, 'quadros'), { recursive: true });
  const falas = [roteiro.abertura, ...roteiro.cenas.map((c) => c.fala), roteiro.fechamento];
  const audios = modo === 'gravar' ? await narrar(falas, pastaSaida) : falas.map(() => null);

  const app = await subirApp();
  if (roteiro.item) Object.assign(app.estado, { item: roteiro.item, slide: roteiro.slide ?? 1 });
  // nenhuma chamada sai do computador durante a gravação; localhost:8787 é o endereço que o operador vê, mas quem responde é o sistema simulado
  const navegador = await chromium.launch({ channel: 'chromium', args: ['--lang=pt-BR', `--host-resolver-rules=MAP localhost:8787 127.0.0.1:${app.porta} , MAP * ~NOTFOUND`] });
  const quadros = [], marcas = [], problemas = [];
  let t0, total;
  try {
    const contexto = await navegador.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
    await contexto.addInitScript(() => {
      window.open = (u, nome) => (nome === 'tv1080' ? window.top.frames.ftv : window.top.frames.rod);
      // área de transferência só do vídeo: não mexe na do computador
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.top.__copiado = t; } } });
    });
    await contexto.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ contentType: 'text/css', body: ['Montserrat', 'Inter'].map((f) => `@font-face{font-family:${f};src:url(http://localhost:8787/palco/fontes/${f.toLowerCase()}.woff2) format('woff2');font-weight:100 900}`).join('') }));
    const p = await contexto.newPage();
    p.on('pageerror', (e) => problemas.push(`erro na página: ${e.message}`));
    await p.goto('http://localhost:8787/palco/palco.html', { waitUntil: 'load' });
    const g = gestos(p), d = p.frameLocator('#estudio');
    /** Põe um item no ar no Holyrics simulado: muda a lista, a TV e o que o rodapé real vai consultar. */
    const noAr = async (item, slide = 1, branco = false) => { Object.assign(app.estado, { item, slide, branco }); await p.evaluate(([m, n, b]) => window.holy(m, n, b), [item, slide, branco]); };
    const ctx = { p, g, d, app, noAr, e: p.locator('#esquema'), h: p.locator('#holy') };
    await d.locator('#slides .slide').first().waitFor({ timeout: 10000 });
    if (roteiro.letra) await d.locator('#letra').fill(roteiro.letra);
    if (roteiro.ligado) await p.evaluate(() => window.seguirEstudio());
    else await noAr(app.estado.item, app.estado.slide);
    await d.locator('body').evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); });
    if (roteiro.preparar) await roteiro.preparar(ctx);
    await p.evaluate((t) => { document.getElementById('titulo').textContent = t; }, roteiro.titulo);
    await g.palco(roteiro.palco ?? 'culto', roteiro.esquema);
    await p.evaluate((c) => window.cartela(c), { titulo: roteiro.titulo, linha: roteiro.linhaAbertura, selo: 'Treinamento', rodape: 'Um vídeo para cada tarefa' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(700);
    // a gravação só começa com a cartela já pintada por inteiro
    await p.waitForFunction(() => getComputedStyle(document.getElementById('cartela')).opacity === '1');
    await p.screenshot();

    let cdp;
    if (modo === 'gravar') {
      cdp = await contexto.newCDPSession(p);
      cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
        const arquivo = join(pasta, 'quadros', `${String(quadros.length).padStart(6, '0')}.jpg`);
        writeFileSync(arquivo, Buffer.from(data, 'base64'));
        quadros.push({ arquivo, t: metadata.timestamp });
        void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => undefined);
      });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 82, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    }
    t0 = Date.now();
    /** Mostra a legenda frase a frase, no tempo proporcional ao tamanho de cada uma. */
    const legendar = async (fala, dur) => {
      const frases = fala.split(/(?<=[.!?:])\s+(?=[A-ZÀ-Ú0-9])/).filter(Boolean), soma = frases.reduce((a, f) => a + f.length, 0);
      for (const f of frases) { await p.evaluate((t) => window.legenda(t), f); if (dur) await p.waitForTimeout((dur * 1000 * f.length) / soma); }
    };
    const cena = async (i, acao, minimo = 0) => {
      marcas.push({ i, inicio: (Date.now() - t0) / 1000 });
      const cartela = i === 0 || i === falas.length - 1;
      await Promise.all([acao ? acao(ctx) : null, cartela ? null : legendar(falas[i], audios[i]?.dur), p.waitForTimeout(modo === 'gravar' ? Math.max((audios[i]?.dur ?? 0) * 1000 + 450, minimo) : 300)]);
      if (modo === 'ensaio') {
        const n = String(i).padStart(2, '0');
        await p.screenshot({ path: join(pasta, `cena-${n}.png`) });
        // a mesma tela sem legenda nem mouse, para as figuras do manual
        await p.screenshot({ path: join(pasta, `limpa-${n}.png`), style: '#legenda,#cursor,#realce{visibility:hidden!important}' });
      }
    };
    await cena(0, null, 3500);
    await p.evaluate(() => window.cartela(null));
    for (const [k, c] of roteiro.cenas.entries()) {
      try { await cena(k + 1, c.acao, c.pausa); }
      catch (e) { await p.screenshot({ path: join(pasta, 'erro.png') }); throw new Error(`cena ${k + 1}: ${e.message}`); }
    }
    await p.evaluate((c) => window.cartela(c), { fim: true, titulo: 'Pronto!', linha: roteiro.resultado, selo: 'Passo a passo escrito', rodape: `Botão Ajuda do Estúdio › Manual › ${roteiro.manual}` });
    await cena(falas.length - 1, null, 3800);
    total = (Date.now() - t0) / 1000;
    if (cdp) await cdp.send('Page.stopScreencast').catch(() => undefined);
  } finally { await navegador.close(); await app.desligar(); }
  if (modo !== 'gravar') return { pasta, problemas };

  // ---------- montagem ----------
  if (!quadros.length) throw new Error('nenhum quadro capturado');
  // Um quadro a cada 1/25 s, sempre o último que já existia. Com durações variáveis o ffmpeg arredonda cada uma e a imagem atrasa em relação à voz.
  const zero = t0 / 1000, linhas = [];
  for (let n = 0, k = 0; n < Math.ceil(total * 25); n++) {
    while (k + 1 < quadros.length && quadros[k + 1].t <= zero + n / 25) k++;
    linhas.push(`file '${quadros[k].arquivo.replace(/\\/g, '/')}'`, 'duration 0.04');
  }
  writeFileSync(join(pasta, 'quadros.txt'), linhas.join('\n'));
  const entradas = ['-f', 'concat', '-safe', '0', '-i', 'quadros.txt'], sons = [];
  for (const m of marcas) {
    entradas.push('-i', audios[m.i].arquivo);
    const ms = Math.round(m.inicio * 1000);
    sons.push(`[${sons.length + 1}:a]adelay=${ms}|${ms}[a${sons.length + 1}]`);
  }
  const n = sons.length;
  const filtro = `[0:v]fps=25,scale=1920:1080,setsar=1,format=yuv420p[v];${sons.join(';')};${sons.map((_, k) => `[a${k + 1}]`).join('')}amix=inputs=${n}:normalize=0[voz]`;
  const nome = `${roteiro.codigo}.mp4`;
  const r = spawnSync(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...entradas, '-filter_complex', filtro, '-map', '[v]', '-map', '[voz]', '-t', total.toFixed(2),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '24', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '96k', nome], { cwd: pasta, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
  rmSync(join(pasta, 'quadros'), { recursive: true, force: true });
  mkdirSync(PRONTOS, { recursive: true });
  copyFileSync(join(pasta, nome), join(PRONTOS, nome));
  return { mp4: join(PRONTOS, nome), duracao: total, quadros: quadros.length, problemas };
}
