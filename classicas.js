// Clássicas: temas famosos em domínio público, com a melodia numa voz só e os acordes para o órgão.
// Cada música é escrita em texto: notas como F#4q (fá sustenido da 4ª oitava, semínima), pausas como rq,
// "|" separa os compassos e [D], [A7], [Bm] marcam o acorde a partir daquele ponto.
// Durações: w semibreve, h mínima, q semínima, e colcheia, s semicolcheia; "." depois aumenta a metade.
// "ciclo" é uma sequência de acordes que se repete, um a cada "passo" ticks (para o Cânone).
// O jogo monta a partitura igual à que o leitor faz para os hinos (medidas, ordem e notas).

const CLASSICAS = [
  { id: 'k1', titulo: 'Ode à alegria', autor: 'Beethoven', obra: 'Sinfonia nº 9 (1824)', compasso: '4/4', figura: 'semínima', bpm: [96, 112],
    texto: `
      [D] F#4q F#4q G4q A4q | [A] A4q G4q F#4q E4q | [D] D4q D4q E4q F#4q | [A] F#4q. E4e E4h |
      [D] F#4q F#4q G4q A4q | [A] A4q G4q F#4q E4q | [D] D4q D4q E4q F#4q | [A] E4q. D4e [D] D4h |
      [A] E4q E4q F#4q D4q | E4q F#4e G4e F#4q D4q | E4q F#4e G4e F#4q E4q | [D] D4q E4q [A] A3h |
      [D] F#4q F#4q G4q A4q | [A] A4q G4q F#4q E4q | [D] D4q D4q E4q F#4q | [A] E4q. D4e [D] D4h |` },
  { id: 'k2', titulo: 'Minueto em Sol', autor: 'Petzold', obra: 'atribuído a Bach, Caderno de Anna Magdalena (1725)', compasso: '3/4', figura: 'semínima', bpm: [100, 120],
    texto: `
      [G] D5q G4e A4e B4e C5e | D5q G4q G4q | [C] E5q C5e D5e E5e F#5e | [G] G5q G4q G4q |
      [C] C5q D5e C5e B4e A4e | [G] B4q C5e B4e A4e G4e | [D] F#4q G4e A4e B4e G4e | A4h. |
      [G] D5q G4e A4e B4e C5e | D5q G4q G4q | [C] E5q C5e D5e E5e F#5e | [G] G5q G4q G4q |
      [C] C5q D5e C5e B4e A4e | [G] B4q C5e B4e A4e G4e | [D7] A4q B4e A4e G4e F#4e | [G] G4h. |
      [G] B5q G5e A5e B5e G5e | [D] A5q D5e E5e F#5e D5e | [Em] G5q E5e F#5e G5e D5e | [A] C#5q B4e C#5e A4q |
      [D] A4e B4e C#5e D5e E5e F#5e | [Em] G5q [A] F#5q E5q | [D] F#5q [A] A4q C#5q | [D] D5h. |
      [G] D5q G4e F#4e G4q | [C] E5q G4e F#4e G4q | [G] D5q C5q B4q | [D] A4e G4e F#4e G4e A4q |
      D4e E4e F#4e G4e A4e B4e | [Am] C5q B4q A4q | [G] B4e D5e G4q [D] F#4q | [G] G4h. |` },
  { id: 'k3', titulo: 'Cânone em Ré', autor: 'Pachelbel', obra: 'tema do Cânone (c. 1680)', compasso: '4/4', figura: 'semínima', bpm: [56, 66],
    ciclo: ['D', 'A', 'Bm', 'F#m', 'G', 'D', 'G', 'A'], passo: 480,
    texto: `
      F#5h E5h | D5h C#5h | B4h A4h | B4h C#5h |
      D5q C#5q B4q A4q | G4q F#4q G4q E4q |
      D4e F#4e A4e G4e F#4e D4e F#4e E4e | D4e B3e D4e A4e G4e B4e A4e G4e |
      F#5h E5h | D5h C#5h | B4h A4h | B4h C#5h | D5w |` },
  { id: 'k4', titulo: 'Für Elise', autor: 'Beethoven', obra: 'Bagatela em Lá menor (1810)', compasso: '3/8', figura: 'colcheia', bpm: [110, 130],
    texto: `
      [Am] E5s D#5s |
      E5s D#5s E5s B4s D5s C5s | [Am] A4e rs C4s E4s A4s | [E] B4e rs E4s G#4s B4s | [Am] C5e rs E4s E5s D#5s |
      E5s D#5s E5s B4s D5s C5s | [Am] A4e rs C4s E4s A4s | [E] B4e rs E4s C5s B4s | [Am] A4e re E5s D#5s |
      E5s D#5s E5s B4s D5s C5s | [Am] A4e rs C4s E4s A4s | [E] B4e rs E4s G#4s B4s | [Am] C5e rs E4s E5s D#5s |
      E5s D#5s E5s B4s D5s C5s | [Am] A4e rs C4s E4s A4s | [E] B4e rs E4s C5s B4s | [Am] A4e rs B4s C5s D5s |
      [C] E5e. G4s F5s E5s | [G] D5e. F4s E5s D5s | [Am] C5e. E4s D5s C5s | [E] B4e rs E4s E5s D#5s |
      E5s D#5s E5s B4s D5s C5s | [Am] A4e rs C4s E4s A4s | [E] B4e rs E4s C5s B4s | [Am] A4q. |` },
  { id: 'k5', titulo: 'Largo do Novo Mundo', autor: 'Dvořák', obra: 'Sinfonia nº 9, 2º movimento (1893)', compasso: '4/4', figura: 'semínima', bpm: [50, 60],
    texto: `
      [D] F#4q. A4e A4h | [G] F#4q. E4e [D] D4h | [G] E4q F#4q [D] A4q F#4q | [A] E4w |
      [D] F#4q. A4e A4h | [G] F#4q. E4e [D] D4h | [A] E4q F#4q E4q D4q | [D] D4w |` },
  { id: 'k6', titulo: 'O Lago dos Cisnes', autor: 'Tchaikovsky', obra: 'tema do cisne (1876)', compasso: '4/4', figura: 'semínima', bpm: [60, 72],
    texto: `
      [Bm] F#5h B4e C#5e D5e E5e | F#5q. D5e F#5q. D5e | [G] F#5q. B4e D5e B4e G4e D5e | [Bm] B4w |
      [Bm] F#5h B4e C#5e D5e E5e | F#5q. D5e F#5q. D5e | [G] F#5q. B4e D5e B4e G4e D5e | [Bm] B4w |` },
  { id: 'k7', titulo: 'Marcha turca', autor: 'Mozart', obra: 'Sonata K. 331, Rondó alla turca (1783)', compasso: '2/4', figura: 'semínima', bpm: [80, 100],
    texto: `
      [Am] B3s A3s G#3s A3s |
      C4e re D4s C4s B3s C4s | [E] E4e re F4s E4s D#4s E4s | [Am] B4s A4s G#4s A4s B4s A4s G#4s A4s | C5q A4e C5e |
      [Em] B4e A4e G4e A4e | B4e A4e G4e A4e | [B7] B4e A4e G4e F#4e | [Em] E4q [Am] B3s A3s G#3s A3s |
      C4e re D4s C4s B3s C4s | [E] E4e re F4s E4s D#4s E4s | [Am] B4s A4s G#4s A4s B4s A4s G#4s A4s | C5q A4e B4e |
      C5e B4e [E] A4e G#4e | [Am] A4e E4e [Dm] F4e D4e | [E] C4q B3e. A3s | [Am] A3q rq |` },
  { id: 'k8', titulo: 'Ah, vous dirai-je, maman', autor: 'Mozart', obra: 'tema das 12 variações K. 265 (1781)', compasso: '2/4', figura: 'semínima', bpm: [84, 100],
    texto: `
      [A] A4q A4q | E5q E5q | [D] F#5q F#5q | [A] E5h | [D] D5q D5q | [A] C#5q C#5q | [E] B4q B4q | [A] A4h |
      [A] E5q E5q | [D] D5q D5q | [A] C#5q C#5q | [E] B4h | [A] E5q E5q | [D] D5q D5q | [A] C#5q C#5q | [E] B4h |
      [A] A4q A4q | E5q E5q | [D] F#5q F#5q | [A] E5h | [D] D5q D5q | [A] C#5q C#5q | [E] B4q B4q | [A] A4h |` },
];

// ---------- Leitura do texto ----------
const DUR_CL = { w: 1920, h: 960, q: 480, e: 240, s: 120 };
const LETRA_SOM = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LETRA_TPC = { F: 13, C: 14, G: 15, D: 16, A: 17, E: 18, B: 19 };     // classe tonal do MuseScore
const TIPO_ACORDE = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10] };

function lerAcordeCl(nome) {
  const m = /^([A-G])([#b]?)(m|7)?$/.exec(nome);
  if (!m) throw new Error('Acorde desconhecido: ' + nome);
  const raiz = (LETRA_SOM[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return { raiz, tons: TIPO_ACORDE[m[3] || ''] };
}

// acorde do órgão: o baixo entre Mi1 e Ré♯2 (40 a 51) e as três notas perto do Sol3 ao Fá♯4 (55 a 66)
function notasDoAcorde(nome) {
  const { raiz, tons } = lerAcordeCl(nome);
  const baixo = 40 + ((raiz - 4 + 12) % 12);
  return [baixo, ...tons.slice(0, 3).map(i => 55 + ((raiz + i - 7 + 120) % 12))];
}

function montarClassica(c) {
  const [n, d] = c.compasso.split('/').map(Number), nom = n * 1920 / d;
  const medidas = [], notas = [], acordes = [];
  let t = 0;
  const barras = c.texto.split('|').map(b => b.trim()).filter(Boolean);
  barras.forEach((barra, i) => {
    const inicio = t;
    for (const tok of barra.split(/\s+/)) {
      const ac = /^\[(.+)\]$/.exec(tok);
      if (ac) { acordes.push({ t, nome: ac[1] }); continue; }
      const p = /^r([whqes])(\.?)$/.exec(tok);
      if (p) { t += DUR_CL[p[1]] * (p[2] ? 1.5 : 1); continue; }
      const m = /^([A-G])([#b]?)(\d)([whqes])(\.?)$/.exec(tok);
      if (!m) throw new Error(`${c.titulo}: não entendi "${tok}"`);
      const alt = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
      const dur = DUR_CL[m[4]] * (m[5] ? 1.5 : 1);
      notas.push({ t, dur, som: 12 * (Number(m[3]) + 1) + LETRA_SOM[m[1]] + alt, tpc: LETRA_TPC[m[1]] + 7 * alt, partes: [0, 1, 2, 3] });
      t += dur;
    }
    const len = t - inicio;
    if (len !== nom && !(i === 0 && len < nom) && !(i === barras.length - 1 && len < nom)) throw new Error(`${c.titulo}: o compasso ${i + 1} tem ${len} ticks, e não ${nom}`);
    medidas.push({ ts: [n, d], len, inicio, tom: 0 });
  });
  const total = t;
  // acordes do órgão: marcados no texto ou num ciclo que se repete
  const marcas = c.ciclo
    ? Array.from({ length: Math.ceil(total / c.passo) }, (_, k) => ({ t: k * c.passo, nome: c.ciclo[k % c.ciclo.length] }))
    : acordes;
  marcas.forEach((a, k) => {
    const fim = Math.min(total, marcas[k + 1]?.t ?? total);
    if (fim - a.t < 30) return;
    for (const som of notasDoAcorde(a.nome)) notas.push({ t: a.t, dur: fim - a.t, som, tpc: 14, partes: [] });
  });
  notas.sort((a, b) => a.t - b.t || b.som - a.som);
  const pos0 = medidas[0].len < nom ? nom - medidas[0].len : 0;
  const seq = medidas.map((M, i) => ({ m: i, inicio: M.inicio, estrofe: 1, pos0: i === 0 ? pos0 : 0 }));
  return { medidas, seq, total, estrofes: 1, fimIntro: 0, notas };
}
