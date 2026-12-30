# Rodapé de Letras — Espaço Novo Tempo Aracaju

O Holyrics continua sendo a **única fonte das letras**. A TV de 49" mostra o slide completo e o OBS mostra o mesmo slide como um **rodapé de no máximo 2 linhas**, que é montado automaticamente.

```
Holyrics (API Server) ──► servidor.ps1 (localhost:8787) ──► OBS: Fonte de Navegador "rodape.html"
                                                         └──► Estúdio: studio.html (simulação TV + YouTube)
```

## Vídeos e manual

Botão **? Ajuda** do Estúdio, ou `http://localhost:8787/ajuda/`: 12 vídeos curtos e o manual do operador, sem precisar de internet. Para regravar, veja [treinamento/README.md](treinamento/README.md).

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `Iniciar-Rodape.bat` | Liga o servidor local. **Deixe aberto durante o culto.** |
| `Instalar-Servico.bat` | Instala o servidor como serviço do Windows, que liga sozinho com o PC (sem janela preta). |
| `Remover-Servico.bat` | Para e remove o serviço do Windows. |
| `Simular-Holyrics.bat` | Liga o servidor fingindo ser o Holyrics, para testar sem o Holyrics aberto. |
| `Converter-Musicas.bat` | Padroniza em lote as músicas de um `.mufl` exportado do Holyrics. Precisa do Node.js. |
| `ferramentas/` | O conversor (`converter-mufl.js`) e o leitor do formato `.mufl` (`javaser.js`). |
| `config.json` | Endereço, porta e token do Holyrics. Não vem no repositório: crie a partir do `config.exemplo.json`. |
| `config.exemplo.json` | Modelo do `config.json`, sem token. |
| `rodape.html` | O rodapé (overlay) usado no OBS. |
| `studio.html` | Estúdio: simula a TV 49" e a live em 1080p, formata letras e gera a URL do OBS. |
| `tv.html` | Simulação da tela da TV (usada pelo estúdio). |
| `ajuda/` | Vídeos tutoriais e manual do operador em HTML. |
| `treinamento/` | Roteiros e gravação dos vídeos. Não é preciso copiar para a igreja. |

---

## 1. Ativar o API Server no Holyrics (uma vez só)

1. No Holyrics, abra **Arquivo → Configurações → API Server**.
2. Ative o servidor **local**.
3. Anote a **porta** que aparece ali.
4. Em **Gerenciar permissões**, crie um token e dê a ele a permissão **GetCurrentPresentation**. Só essa permissão já basta.
5. Se ainda não existir um `config.json` na pasta (por exemplo, ao baixar o projeto do GitHub), copie o `config.exemplo.json` e renomeie a cópia para `config.json`.
6. Abra `config.json` no Bloco de Notas e preencha:

```json
{
  "holyricsUrl": "http://127.0.0.1:PORTA_DO_HOLYRICS",
  "token": "TOKEN_CRIADO",
  "porta": 8787
}
```

> Se o Holyrics estiver em **outro computador** da rede, troque `127.0.0.1` pelo IP dele (ex.: `http://192.168.0.20:8091`).

## 2. Ligar o servidor

Dê dois cliques em **`Iniciar-Rodape.bat`**. Vai abrir uma janela preta com os endereços. Deixe essa janela aberta.

Para conferir se a conexão está funcionando, abra no navegador:
`http://localhost:8787/rodape.html?debug=1`
Um painel verde mostra o que o Holyrics está enviando, ou o erro, se houver.

> Se o Windows perguntar sobre o firewall, pode permitir em **rede privada**.

### Serviço do Windows (ligar sozinho com o PC)

Para o servidor rodar em segundo plano sempre que o Windows ligar, sem precisar abrir o `Iniciar-Rodape.bat`:

- **Instalar / atualizar:** dê dois cliques em `Instalar-Servico.bat` e aceite o aviso de Administrador. Ele instala o [NSSM](https://nssm.io/) via `winget` caso ainda não exista, registra o serviço `RodapeLetras` (roda o `servidor.ps1` na porta do `config.json`) e salva os logs em `logs/`.
- **Mudou o `config.json`?** Rode o `Instalar-Servico.bat` de novo ou reinicie o serviço **Rodape de Letras** em `services.msc`.
- **Desinstalar:** dê dois cliques em `Remover-Servico.bat`.

> Com o serviço instalado, **não abra** o `Iniciar-Rodape.bat`: a porta já estará em uso. Para testar com o `Simular-Holyrics.bat`, remova o serviço antes.

## 3. Configurar o OBS

1. Abra o **Estúdio**: `http://localhost:8787/studio.html`, ajuste o estilo do rodapé e clique em **Copiar** na URL do OBS.
2. No OBS, na cena da transmissão: **Fontes → + → Navegador**.
   - **URL:** cole a URL copiada.
   - **Largura:** `1920` · **Altura:** `1080`
   - Marque **"Desligar fonte quando não estiver visível"**.
   - Deixe desmarcados **"Arquivo local"**, **"Controlar áudio via OBS"** e **"Atualizar navegador quando a cena se tornar ativa"**.
   - Deixe o campo **CSS personalizado** como está.
3. Posicione a fonte cobrindo a tela inteira, com o atalho **Ctrl+F** ("ajustar à tela").
4. **Remova a antiga captura da tela do Holyrics** dessa cena.

O rodapé **some sozinho** quando o Holyrics fica em branco, mostra o papel de parede ou exibe algo que não é música, como avisos, versículos ou imagens.

### Opções da URL (o estúdio já gera tudo isso)

| Parâmetro | Valores | Padrão |
|---|---|---|
| `estilo` | `faixa`, `degrade`, `limpo` | `faixa` |
| `linhas` | `1` ou `2` | `2` |
| `tamanho` | tamanho da fonte em px (diminui sozinho se não couber) | `54` |
| `fonte` | `Montserrat`, `Inter`, `Poppins`, `Segoe UI` | `Montserrat` |
| `destaque` / `cor` | cor em hexadecimal, sem `#` | `f2b705` / `ffffff` |
| `opacidade` | `0` a `1` | `0.72` |
| `margem` | distância da base em px (`0` encosta na borda) | `64` |
| `titulo=1` | mostra o nome da música | desligado |
| `capa=1` | mostra no rodapé o slide de capa (nome/artista) que o Holyrics coloca no início da música | desligado |
| `maiusculas=1` | texto em MAIÚSCULAS | desligado |
| `minusculas=1` | linhas que vêm do Holyrics TODAS EM MAIÚSCULAS aparecem em minúsculas, como frase (inicial maiúscula e nomes como Deus, Jesus, Senhor). A TV não muda | desligado |
| `tipos` | tipos do Holyrics que aparecem no rodapé | `song,text` |
| `debug=1` | painel de diagnóstico | desligado |

> Para exibir versículos também, inclua `verse` em `tipos`, por exemplo `tipos=song,text,verse`. Isso ainda **não foi testado**, porque a documentação do Holyrics diz que a lista de slides não vem para versículos.

## 4. Padronizar as letras no Holyrics

Padrão recomendado para a TV de 49": **no máximo 4 linhas por slide e no máximo 32 caracteres por linha**, com uma linha em branco entre os slides.

1. No **Estúdio** (modo *Letra local*), cole a letra da música.
2. Clique em **Formatar no padrão**. Ele quebra linhas longas, preferindo cortar depois de vírgula e sem deixar palavra curta pendurada. Também divide slides grandes, sem nunca separar uma frase entre dois slides.
3. Revise. Os avisos ⚠ mostram o que ainda está fora do padrão.
4. Clique em **Copiar para o Holyrics** e cole na letra da música dentro do Holyrics.

Um slide de 4 linhas na TV vira **2 linhas** no rodapé: as linhas 1+2 e as linhas 3+4.

Uma linha que só tem um contador de repetição (`1`, `2x`, `- 3 -`) não conta no limite de linhas e não aparece no rodapé.

### Em lote

```
node ferramentas/converter-mufl.js musicas-originais/ARQUIVO.mufl musicas-convertidas
```

Ou dê dois cliques em `Converter-Musicas.bat`. Ele lê o `.mufl` exportado do Holyrics, que é uma serialização Java, e altera só a letra (`lyrics`), a formatação por slide (`formatting`, 4 linhas por slide) e a data de modificação de cada música alterada. O resto do arquivo é regravado byte a byte. Ao lado do novo `.mufl` sai um relatório com o antes e o depois de cada slide. Erros de digitação conhecidos ficam na lista `CORRECOES` do conversor.

Com `--minusculas` no fim do comando (o `.bat` pergunta), as linhas que estão inteiramente em maiúsculas passam para minúsculas por `LyricsCore.minusculas`. A primeira letra da linha, a primeira depois de `.`, `!` ou `?` e os nomes da lista `NOMES_PROPRIOS` em `js/lyrics-core.js` continuam com maiúscula. Linhas que já têm minúsculas não são mexidas.

## 5. Estúdio de simulação

`http://localhost:8787/studio.html`

- **Letra local:** simula sem o Holyrics. Use <kbd>←</kbd> <kbd>→</kbd> para passar os slides e <kbd>B</kbd> para tela em branco.
- **Holyrics ao vivo:** espelha o que está no ar no Holyrics.
- **Abrir em 1080p:** abre a TV ou o rodapé em tamanho real (1920×1080).
- **Cenários:** carregue um print real da câmera e o fundo usado no Holyrics para ver exatamente como vai ficar.
- O painel da TV calcula a **altura real das letras** na TV de 49" e até que distância o texto é confortável de ler. Ajuste a distância da última fileira no controle *Distância*.

## Problemas comuns

| Sintoma | O que verificar |
|---|---|
| `?debug=1` mostra `invalid token` | O token em `config.json` está errado. |
| `?debug=1` mostra `unauthorized action` | O token está certo, mas falta marcar a permissão **GetCurrentPresentation** em Gerenciar permissões. Depois de marcar, salve. |
| `?debug=1` mostra "Holyrics indisponível" | API Server ativo? Porta certa no `config.json`? Holyrics aberto? |
| Rodapé não aparece no OBS | A janela do `Iniciar-Rodape.bat` está aberta? A fonte está com 1920×1080? |
| Texto com 3 ou mais linhas no rodapé | O slide está fora do padrão: formate a letra no Estúdio. |
| Fonte diferente do esperado | O computador do OBS precisa de internet para baixar as fontes do Google. Sem internet, ele usa Segoe UI. |
