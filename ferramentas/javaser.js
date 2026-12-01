/*
 * javaser.js — leitor/escritor mínimo do formato de serialização do Java,
 * que é o formato dos arquivos .mufl exportados pelo Holyrics.
 * Lê o arquivo numa árvore de itens e escreve de volta byte a byte.
 * O uso previsto é trocar apenas os textos (strings).
 */
'use strict';

const TC = {
  NULL: 0x70, REFERENCE: 0x71, CLASSDESC: 0x72, OBJECT: 0x73, STRING: 0x74, ARRAY: 0x75,
  CLASS: 0x76, BLOCKDATA: 0x77, ENDBLOCKDATA: 0x78, RESET: 0x79, BLOCKDATALONG: 0x7a,
  LONGSTRING: 0x7c, PROXYCLASSDESC: 0x7d, ENUM: 0x7e,
};
const BASE = 0x7e0000;
const SC_WRITE_METHOD = 0x01, SC_EXTERNALIZABLE = 0x04;
const PRIM = { B: 1, C: 2, D: 8, F: 4, I: 4, J: 8, S: 2, Z: 1 };

// ---------- "Modified UTF-8" do Java ----------
function decMUTF8(buf) {
  let s = '', i = 0;
  while (i < buf.length) {
    const a = buf[i++];
    if (a < 0x80) s += String.fromCharCode(a);
    else if ((a & 0xe0) === 0xc0) s += String.fromCharCode(((a & 0x1f) << 6) | (buf[i++] & 0x3f));
    else { const b = buf[i++], c = buf[i++]; s += String.fromCharCode(((a & 0x0f) << 12) | ((b & 0x3f) << 6) | (c & 0x3f)); }
  }
  return s;
}
function encMUTF8(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c >= 1 && c <= 0x7f) out.push(c);
    else if (c <= 0x7ff) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
  }
  return Buffer.from(out);
}

const ehReferencia = (t) => t === 'L' || t === '[';
function hierarquia(d) { const l = []; for (let c = d; c; c = c.super) l.unshift(c); return l; }

// ---------- leitura ----------
function ler(buf) {
  let p = 0;
  const handles = [];
  const u8 = () => buf[p++];
  const u16 = () => { const v = buf.readUInt16BE(p); p += 2; return v; };
  const i32 = () => { const v = buf.readInt32BE(p); p += 4; return v; };
  const bytes = (n) => { const v = Buffer.from(buf.subarray(p, p + n)); p += n; return v; };
  const utf = () => decMUTF8(bytes(u16()));

  if (u16() !== 0xaced || u16() !== 5) throw new Error('Não é um arquivo de serialização Java');

  function classDesc() {
    const tc = u8();
    if (tc === TC.NULL) return null;
    if (tc === TC.REFERENCE) return handles[i32() - BASE];
    if (tc !== TC.CLASSDESC) throw new Error('Descrição de classe inesperada 0x' + tc.toString(16) + ' na posição ' + (p - 1));
    const d = { tipo: 'classdesc', nome: utf(), uid: bytes(8), campos: [] };
    handles.push(d);
    d.flags = u8();
    const n = u16();
    for (let i = 0; i < n; i++) {
      const tcode = String.fromCharCode(u8()), nome = utf();
      d.campos.push({ tcode, nome, classe: ehReferencia(tcode) ? conteudo() : null });
    }
    d.anotacao = anotacao();
    d.super = classDesc();
    return d;
  }
  function anotacao() {
    const itens = [];
    while (buf[p] !== TC.ENDBLOCKDATA) itens.push(conteudo());
    p++;
    return itens;
  }
  const valorPrim = (t) => ({ tipo: 'prim', t, bytes: bytes(PRIM[t]) });

  function conteudo() {
    const tc = u8();
    switch (tc) {
      case TC.NULL: return null;
      case TC.REFERENCE: return { tipo: 'ref', alvo: handles[i32() - BASE] };
      case TC.STRING: { const o = { tipo: 'string' }; handles.push(o); o.valor = utf(); return o; }
      case TC.LONGSTRING: {
        const o = { tipo: 'string' }; handles.push(o);
        const hi = i32(), lo = i32() >>> 0; o.valor = decMUTF8(bytes(hi * 2 ** 32 + lo)); return o;
      }
      case TC.CLASSDESC: p--; return classDesc();
      case TC.CLASS: { const o = { tipo: 'class' }; o.desc = classDesc(); handles.push(o); return o; }
      case TC.ARRAY: {
        const o = { tipo: 'array' }; o.desc = classDesc(); handles.push(o);
        const n = i32(), t = o.desc.nome[1]; o.itens = [];
        for (let i = 0; i < n; i++) o.itens.push(ehReferencia(t) ? conteudo() : valorPrim(t));
        return o;
      }
      case TC.ENUM: { const o = { tipo: 'enum' }; o.desc = classDesc(); handles.push(o); o.nome = conteudo(); return o; }
      case TC.OBJECT: {
        const o = { tipo: 'object' }; o.desc = classDesc(); handles.push(o); o.dados = [];
        for (const c of hierarquia(o.desc)) {
          if (c.flags & SC_EXTERNALIZABLE) throw new Error('Classe Externalizable não suportada: ' + c.nome);
          const valores = {};
          for (const f of c.campos) valores[f.nome] = ehReferencia(f.tcode) ? conteudo() : valorPrim(f.tcode);
          const parte = { classe: c, valores };
          if (c.flags & SC_WRITE_METHOD) parte.extra = anotacao();
          o.dados.push(parte);
        }
        return o;
      }
      case TC.BLOCKDATA: return { tipo: 'bloco', dados: bytes(u8()) };
      case TC.BLOCKDATALONG: return { tipo: 'bloco', dados: bytes(i32()) };
      case TC.RESET: return { tipo: 'reset' };
      default: throw new Error('Tipo desconhecido 0x' + tc.toString(16) + ' na posição ' + (p - 1));
    }
  }
  const raiz = [];
  while (p < buf.length) raiz.push(conteudo());
  return raiz;
}

// ---------- escrita ----------
function escrever(raiz) {
  const partes = [];
  const handles = new Map();
  let prox = BASE;
  const w = (b) => partes.push(b);
  const u8 = (v) => w(Buffer.from([v]));
  const u16 = (v) => { const b = Buffer.alloc(2); b.writeUInt16BE(v); w(b); };
  const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32BE(v); w(b); };
  const utf = (s) => { const b = encMUTF8(s); u16(b.length); w(b); };
  const novo = (o) => handles.set(o, prox++);

  function classDesc(d) {
    if (d === null) return u8(TC.NULL);
    if (handles.has(d)) { u8(TC.REFERENCE); return i32(handles.get(d)); }
    u8(TC.CLASSDESC); utf(d.nome); w(d.uid); novo(d); u8(d.flags); u16(d.campos.length);
    for (const f of d.campos) { u8(f.tcode.charCodeAt(0)); utf(f.nome); if (ehReferencia(f.tcode)) conteudo(f.classe); }
    anotacao(d.anotacao);
    classDesc(d.super);
  }
  function anotacao(itens) { for (const it of itens) conteudo(it); u8(TC.ENDBLOCKDATA); }
  function conteudo(o) {
    if (o === null) return u8(TC.NULL);
    switch (o.tipo) {
      case 'prim': return w(o.bytes);
      case 'ref': u8(TC.REFERENCE); return i32(handles.get(o.alvo));
      case 'string': {
        if (handles.has(o)) { u8(TC.REFERENCE); return i32(handles.get(o)); }
        const b = encMUTF8(o.valor);
        if (b.length <= 0xffff) { u8(TC.STRING); novo(o); u16(b.length); }
        else { u8(TC.LONGSTRING); novo(o); i32(0); i32(b.length); }
        return w(b);
      }
      case 'classdesc': return classDesc(o);
      case 'class': u8(TC.CLASS); classDesc(o.desc); return novo(o);
      case 'array': u8(TC.ARRAY); classDesc(o.desc); novo(o); i32(o.itens.length); o.itens.forEach(conteudo); return;
      case 'enum': u8(TC.ENUM); classDesc(o.desc); novo(o); return conteudo(o.nome);
      case 'object':
        u8(TC.OBJECT); classDesc(o.desc); novo(o);
        for (const parte of o.dados) {
          for (const f of parte.classe.campos) conteudo(parte.valores[f.nome]);
          if (parte.extra) anotacao(parte.extra);
        }
        return;
      case 'bloco':
        if (o.dados.length <= 0xff) { u8(TC.BLOCKDATA); u8(o.dados.length); } else { u8(TC.BLOCKDATALONG); i32(o.dados.length); }
        return w(o.dados);
      case 'reset': return u8(TC.RESET);
    }
    throw new Error('Não sei escrever o tipo ' + o.tipo);
  }
  w(Buffer.from([0xac, 0xed, 0x00, 0x05]));
  raiz.forEach(conteudo);
  return Buffer.concat(partes);
}

/** Converte um item da árvore num valor JS simples, para inspecionar. */
function simples(o, vistos = new Set()) {
  if (o === null || o === undefined) return null;
  if (o.tipo === 'ref') return simples(o.alvo, vistos);
  if (o.tipo === 'string') return o.valor;
  if (o.tipo === 'prim') {
    const b = o.bytes;
    switch (o.t) {
      case 'Z': return !!b[0]; case 'B': return b.readInt8(); case 'S': return b.readInt16BE();
      case 'C': return String.fromCharCode(b.readUInt16BE()); case 'I': return b.readInt32BE();
      case 'J': return b.readBigInt64BE().toString(); case 'F': return b.readFloatBE(); case 'D': return b.readDoubleBE();
    }
  }
  if (vistos.has(o)) return '[circular]';
  vistos.add(o);
  if (o.tipo === 'array') return o.itens.map((i) => simples(i, vistos));
  if (o.tipo === 'enum') return simples(o.nome, vistos);
  if (o.tipo === 'object') {
    const r = { _classe: o.desc.nome };
    for (const parte of o.dados) {
      for (const k in parte.valores) r[k] = simples(parte.valores[k], vistos);
      if (parte.extra) r['_extra_' + parte.classe.nome] = parte.extra.map((e) => (e && e.tipo === 'bloco') ? e.dados.toString('hex') : simples(e, vistos));
    }
    return r;
  }
  return '[' + o.tipo + ']';
}

/** Procura o objeto real por trás de uma referência. */
const resolver = (o) => (o && o.tipo === 'ref' ? o.alvo : o);

module.exports = { ler, escrever, simples, resolver };
