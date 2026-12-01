/*
 * converter-mufl.js — padroniza em lote as músicas de um arquivo .mufl exportado pelo Holyrics.
 *
 * Uso:  node ferramentas/converter-mufl.js <arquivo.mufl> [pasta-de-saída]
 *
 * Usa as mesmas regras do botão "Formatar no padrão" do Estúdio (js/lyrics-core.js):
 * no máximo 4 linhas por slide e no máximo 32 caracteres por linha.
 * Slides que já estão no padrão ficam exatamente como estavam.
 * Gera um novo .mufl, para importar no Holyrics, e um relatório com o antes e o depois.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const J = require('./javaser');
require('../js/lyrics-core.js');
const LC = globalThis.LyricsCore;

const CAMPOS_POR_SLIDE = 4; // o campo "formatting" do Holyrics tem 4 linhas por slide

// Erros de digitação conhecidos nas letras originais (aplicados antes de formatar).
const CORRECOES = [
  { de: /Teu nom\ne\n/g, para: 'Teu nome\n', descricao: '"Teu nom" + "e" → "Teu nome"' },
];

function corrigir(letra) {
  const feitas = [];
  for (const c of CORRECOES) {
    const nova = letra.replace(c.de, c.para);
    if (nova !== letra) { feitas.push(c.descricao); letra = nova; }
  }
  return { letra, feitas };
}

function uso() {
  console.log('Uso: node ferramentas/converter-mufl.js <arquivo.mufl> [pasta-de-saída]');
  process.exit(1);
}

/** Padroniza uma música. Devolve null se nada mudou. */
function padronizar(letra, formatacao, forcar) {
  const blocos = letra.split('\n\n');
  const fmt = formatacao.split('\n');
  const alinhado = fmt.length === blocos.length * CAMPOS_POR_SLIDE;
  const novosBlocos = [], novaFmt = [], mudancas = [];

  blocos.forEach((bloco, i) => {
    const fmtSlide = alinhado ? fmt.slice(i * CAMPOS_POR_SLIDE, (i + 1) * CAMPOS_POR_SLIDE) : null;
    const linhas = LC.linhas(bloco);
    if (!linhas.length || !LC.avisos(linhas).length) {
      novosBlocos.push(bloco);
      if (fmtSlide) novaFmt.push(...fmtSlide);
      return;
    }
    const slides = LC.formatarLetra(bloco);
    slides.forEach((s) => {
      novosBlocos.push(s.join('\n'));
      if (fmtSlide) novaFmt.push(...fmtSlide); // cada slide novo herda a formatação do slide de origem
    });
    mudancas.push({ slide: i + 1, antes: linhas, depois: slides, restantes: slides.filter((s) => LC.avisos(s).length) });
  });

  if (!mudancas.length && !forcar) return null;
  return {
    letra: novosBlocos.join('\n\n'),
    formatacao: alinhado ? novaFmt.join('\n') : formatacao,
    alinhado,
    slidesAntes: blocos.length,
    slidesDepois: novosBlocos.length,
    mudancas,
  };
}

/** Linhas curtíssimas costumam ser erro de digitação na letra original (ex.: "Teu nom" / "e"). */
function suspeitas(letra) {
  return letra.split('\n').map((l) => l.trim()).filter((l) => l.length > 0 && l.length <= 2 && /^\p{Ll}/u.test(l));
}

function main() {
  const entrada = process.argv[2];
  if (!entrada) uso();
  const pastaSaida = process.argv[3] || path.join(path.dirname(path.resolve(entrada)), '..', 'musicas-convertidas');
  fs.mkdirSync(pastaSaida, { recursive: true });

  const original = fs.readFileSync(entrada);
  const raiz = J.ler(original);
  if (Buffer.compare(J.escrever(raiz), original) !== 0) throw new Error('O arquivo não pôde ser relido de forma idêntica; conversão cancelada por segurança.');

  const lista = raiz[0];
  const parteLista = lista.dados.find((d) => d.classe.nome === 'java.util.ArrayList');
  const musicas = parteLista.extra.map(J.resolver).filter((o) => o && o.tipo === 'object' && /\.Music$/.test(o.desc.nome));

  const agora = Buffer.alloc(8); agora.writeBigInt64BE(BigInt(Date.now()));
  const rel = [];
  let alteradas = 0, slidesNovos = 0;
  const nomeArq = path.basename(entrada);
  rel.push('# Conversão de ' + nomeArq, '', 'Padrão: até ' + LC.PADRAO.maxLinhasSlide + ' linhas por slide e até ' + LC.PADRAO.maxCaracteresLinha + ' caracteres por linha.', '');
  const resumo = [], detalhes = [];

  for (const m of musicas) {
    const v = m.dados[m.dados.length - 1].valores;
    const titulo = J.simples(v.title);
    const letraObj = J.resolver(v.lyrics), fmtObj = J.resolver(v.formatting);
    if (!letraObj || letraObj.tipo !== 'string') { resumo.push('| ' + titulo + ' | sem letra | — |'); continue; }
    const corr = corrigir(letraObj.valor);
    const r = padronizar(corr.letra, fmtObj && fmtObj.tipo === 'string' ? fmtObj.valor : '', corr.feitas.length > 0);
    const susp = suspeitas(corr.letra);
    if (!r) {
      resumo.push('| ' + titulo + ' | já estava no padrão | ' + (susp.length ? '⚠ linhas suspeitas: ' + susp.map((s) => '"' + s + '"').join(', ') : '') + ' |');
      continue;
    }
    alteradas++;
    slidesNovos += r.slidesDepois - r.slidesAntes;
    letraObj.valor = r.letra;
    if (fmtObj && fmtObj.tipo === 'string') fmtObj.valor = r.formatacao;
    if (v.modifiedTime && v.modifiedTime.tipo === 'prim') v.modifiedTime.bytes = Buffer.from(agora);

    const obs = corr.feitas.map((f) => 'corrigido: ' + f);
    if (!r.alinhado) obs.push('⚠ formatação do Holyrics não alinhada aos slides (mantida como estava)');
    const fora = r.mudancas.reduce((n, c) => n + c.restantes.length, 0);
    if (fora) obs.push('⚠ ' + fora + ' slide(s) ainda fora do padrão');
    if (susp.length) obs.push('⚠ linhas suspeitas: ' + susp.map((s) => '"' + s + '"').join(', '));
    resumo.push('| ' + titulo + ' | ' + r.mudancas.length + ' slide(s) ajustado(s), ' + r.slidesAntes + ' → ' + r.slidesDepois + ' slides | ' + obs.join('; ') + ' |');

    detalhes.push('## ' + titulo, '');
    for (const c of r.mudancas) {
      detalhes.push('**Slide ' + c.slide + '** — ' + LC.avisos(c.antes).join(', '), '', '```', ...c.antes, '```', 'virou', '```');
      c.depois.forEach((s, k) => { if (k) detalhes.push(''); detalhes.push(...s); });
      detalhes.push('```', '');
    }
  }

  rel.push('Músicas no arquivo: ' + musicas.length + ' · alteradas: ' + alteradas + ' · slides a mais no total: ' + slidesNovos, '');
  rel.push('| Música | Resultado | Observações |', '|---|---|---|', ...resumo, '', ...detalhes);

  const saida = J.escrever(raiz);
  // Confere se o arquivo gerado é lido de volta sem erro.
  J.ler(saida);
  const base = nomeArq.replace(/\.mufl$/i, '');
  const arqMufl = path.join(pastaSaida, base + '_padrao.mufl');
  const arqRel = path.join(pastaSaida, base + '_relatorio.md');
  fs.writeFileSync(arqMufl, saida);
  fs.writeFileSync(arqRel, rel.join('\n'), 'utf8');
  console.log(musicas.length + ' músicas lidas, ' + alteradas + ' alteradas.');
  console.log('Arquivo para importar no Holyrics: ' + arqMufl);
  console.log('Relatório: ' + arqRel);
}

main();
