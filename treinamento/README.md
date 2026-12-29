# Vídeos e manual do Rodapé de Letras

São 12 microvídeos, um por tarefa, com voz e legenda, e um manual com os mesmos capítulos.

- **No sistema:** botão **? Ajuda** do Estúdio, ou `http://localhost:8787/ajuda/`. Funciona sem internet, e também abrindo `ajuda/index.html` direto da pasta.

| Onde | O que tem |
|---|---|
| `ajuda/` | Página dos vídeos, manual, `.mp4` e capas |
| `treinamento/videos/` | Gravação: roteiros, motor e o sistema simulado |
| `treinamento/videos/lista.json` | Título, assunto, resumo e capítulo do manual de cada vídeo |

## Regravar um vídeo

Quando uma tela mudar, dentro de `treinamento/videos`:

1. `npm install` e `npx playwright install chromium` (só na primeira vez)
2. `node lote.mjs ensaio L02` confere o roteiro, sem voz nem vídeo, e `node folha.mjs L02` junta as fotos em uma folha
3. `node vozes.mjs` gera as narrações novas
4. `node lote.mjs gravar L02` grava em `ajuda/videos/L02.mp4`
5. `node conferir.mjs L02` confere se a imagem acompanha a voz
6. `node preparar.mjs` faz as capas, acerta as durações e atualiza as imagens do manual com o último ensaio

`node estilos.mjs` refaz as fotos dos três estilos do manual. `node figuras.mjs` redesenha os fundos fictícios.

A gravação usa as páginas reais (`studio.html`, `rodape.html`, `tv.html`), mas quem responde é um Holyrics simulado, em outra porta: não lê o `config.json`, não usa o servidor da porta 8787 e não mexe no Holyrics, no OBS nem na área de transferência. Só o texto da narração sai do computador, para o serviço de voz da Microsoft (acesso não oficial, pelo `msedge-tts`).

## Publicar na internet (opcional)

Depois do commit, `node publicar.mjs` envia a pasta `ajuda/` para o branch `gh-pages`. Na primeira vez, é preciso ligar o GitHub Pages nas configurações do repositório.
