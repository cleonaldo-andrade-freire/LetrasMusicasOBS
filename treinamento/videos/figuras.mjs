// node figuras.mjs — desenha o fundo da live (ministra de louvor fictícia no palco) e o fundo da TV
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
const PASTA = fileURLToPath(new URL('./figuras', import.meta.url));
const n = await chromium.launch();
const foto = async (nome, svg) => { const p = await n.newPage({ viewport: { width: 1920, height: 1080 } }); await p.setContent(`<body style="margin:0"><svg viewBox="0 0 1920 1080" width="1920" height="1080">${svg}</svg>`); await p.screenshot({ path: `${PASTA}/${nome}.png` }); };
const raio = (x, x2, cor, o) => `<path d="M${x} 0h40L${x2 + 330} 860H${x2}z" fill="${cor}" opacity="${o}"/>`;
const cabecas = Array.from({ length: 26 }, (_, i) => { const x = i * 78 - 10, y = 1030 + ((i * 37) % 40); return `<circle cx="${x}" cy="${y}" r="34"/><path d="M${x - 62} 1108q62-76 124 0z"/>${i % 5 === 2 ? `<path d="M${x + 40} 1090l22-130" stroke="#08070d" stroke-width="22" stroke-linecap="round"/>` : ''}`; }).join('');
await foto('louvor', `<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#16243c"/><stop offset=".72" stop-color="#2c4a63"/><stop offset="1" stop-color="#121c2a"/></linearGradient>
<radialGradient id="b" cx=".5" cy=".45" r=".5"><stop stop-color="#ffd28a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd28a" stop-opacity="0"/></radialGradient>
<linearGradient id="r" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m"><rect width="1920" height="860" fill="url(#r)"/></mask><filter id="d"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect width="1920" height="1080" fill="url(#a)"/><rect width="1920" height="1080" fill="url(#b)"/>
<g mask="url(#m)" filter="url(#d)">${raio(260, 40, '#6fd0ff', 0.4)}${raio(640, 560, '#ffcf7a', 0.4)}${raio(1240, 1040, '#ffcf7a', 0.4)}${raio(1620, 1500, '#6fd0ff', 0.4)}</g>
<rect y="58" width="1920" height="16" fill="#0a0c14"/><rect y="96" width="1920" height="8" fill="#0a0c14"/>${[260, 640, 1240, 1620].map((x) => `<path d="M${x - 16} 84h72l-12 58h-48z" fill="#0a0c14"/>`).join('')}
<path d="M0 880h1920v200H0z" fill="#0d141e"/><path d="M0 880h1920" stroke="#5d86a3" stroke-width="4"/>
<g fill="#0c1119"><rect x="300" y="690" width="260" height="190" rx="10"/><rect x="1360" y="640" width="330" height="26" rx="6"/><path d="M1400 660l250 220h-26l-250-220zM1650 660l-250 220h26l250-220z"/></g><circle cx="430" cy="785" r="62" fill="#1c2735"/>
<path d="M874 330c0-70 36-102 86-102s86 32 86 102v150H874z" fill="#3a2118"/>
<path d="M830 620c0-86 56-122 130-122s130 36 130 122v260H830z" fill="#c8553d"/><rect x="936" y="430" width="48" height="84" rx="18" fill="#a8714f"/>
<ellipse cx="960" cy="358" rx="60" ry="74" fill="#c08a64"/><path d="M898 352c-6-62 28-92 62-92s70 30 62 92c-20-14-38-32-48-52-16 26-42 44-76 52z" fill="#3a2118"/>
<path d="M944 398q16 18 32 0z" fill="#6d2b2a"/><path d="M1080 590l70 110-140-200" stroke="#c8553d" stroke-width="54" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="1012" cy="452" r="27" fill="#c08a64"/>
<path d="M1002 470l-22-46" stroke="#15161a" stroke-width="20" stroke-linecap="round"/><circle cx="978" cy="418" r="17" fill="#3b3f4a"/>
<path d="M842 590L720 470" stroke="#c8553d" stroke-width="54" stroke-linecap="round"/><path d="M716 466l-40-66" stroke="#c08a64" stroke-width="30" stroke-linecap="round"/>
<g fill="#08070d">${cabecas}</g>`);
await foto('fundo-tv', `<defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#1f3f77"/><stop offset=".55" stop-color="#d98254"/><stop offset="1" stop-color="#f4c070"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#c)"/><circle cx="1380" cy="640" r="110" fill="#ffe6b0"/><path d="M0 820l420-300 330 240 300-180 420 280 450-220v440H0z" fill="#41425f"/><path d="M0 960l520-210 520 190 480-150 400 130v160H0z" fill="#22283f"/>`);
await n.close();
