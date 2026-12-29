// node estilos.mjs — fotografa os três estilos no rodapé real, para o manual
import { chromium } from 'playwright';
import ffmpeg from 'ffmpeg-static';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MUSICA, subirApp } from './app.mjs';
const AQUI = fileURLToPath(new URL('.', import.meta.url)), dest = join(AQUI, '../../ajuda/img/estilos'), tmp = join(AQUI, 'saida-ensaio/estilos');
mkdirSync(dest, { recursive: true }); mkdirSync(tmp, { recursive: true });
const app = await subirApp(), n = await chromium.launch(), url = `http://127.0.0.1:${app.porta}`;
Object.assign(app.estado, { item: MUSICA, slide: 2 });
const p = await n.newPage({ viewport: { width: 1920, height: 1080 } });
await p.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ contentType: 'text/css', body: `@font-face{font-family:Montserrat;src:url(${url}/palco/fontes/montserrat.woff2);font-weight:100 900}` }));
for (const e of ['faixa', 'degrade', 'limpo']) {
  await p.goto(`${url}/rodape.html?estilo=${e}`);
  await p.addStyleTag({ content: 'html{background:url(/palco/figuras/louvor.png)!important}' });
  await p.locator('#palco.visivel').waitFor(); await p.waitForTimeout(700);
  await p.screenshot({ path: join(tmp, `${e}.png`) });
  const r = spawnSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', join(tmp, `${e}.png`), '-vf', 'scale=640:-1', '-q:v', '3', '-update', '1', join(dest, `${e}.jpg`)], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
}
await n.close(); await app.desligar(); console.log('estilos prontos');
