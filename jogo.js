// Trilha das Cordas: as notas da sua voz descem por 4 pistas (as cordas do instrumento), com o dedo
// (0 a 4) e o nome da nota. O órgão faz a introdução e acompanha com as outras vozes.

const $ = id => document.getElementById(id);
const loja = {
  ler(k, padrao) { try { const v = localStorage.getItem('cordas-' + k); return v === null ? padrao : JSON.parse(v); } catch { return padrao; } },
  gravar(k, v) { try { localStorage.setItem('cordas-' + k, JSON.stringify(v)); } catch {} },
};

// ---------- Música ----------
const NOMES = ['Dó', 'Dó♯', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá♯', 'Sol', 'Sol♯', 'Lá', 'Si♭', 'Si'];
const LETRA_PT = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };
// nome pela "classe tonal" (tpc) do MuseScore, que diz a grafia certa (si♭ e não lá♯)
function nomePorTpc(tpc) {
  const letra = 'FCGDAEB'[((tpc + 1) % 7 + 7) % 7];
  const alt = Math.floor((tpc + 1) / 7) - 2;
  return LETRA_PT[letra] + (alt > 0 ? '♯'.repeat(alt) : '♭'.repeat(-alt));
}
const nomeMidi = m => NOMES[((Math.round(m) % 12) + 12) % 12] + (Math.floor(Math.round(m) / 12) - 1);
const VOZES = ['Soprano', 'Contralto', 'Tenor', 'Baixo'];
const VALOR = { 'colcheia': 1, 'semínima': 2, 'semínima pontuada': 3, 'mínima': 4, 'mínima pontuada': 6, 'semibreve': 8 };

// dedos: posição do dedo para cada distância (em semitons) da corda solta, na 1ª posição.
// Violino e viola (quintas): 1 em +1/+2, 2 em +3/+4, 3 em +5/+6, 4 em +7.
// Violoncelo: 1 em +1 (extensão)/+2, 2 em +3, 3 em +4, 4 em +5/+6 (extensão).
// Contrabaixo (quartas): 1 em +1/+2, 2 em +3, 4 em +4.
const INSTRUMENTOS = {
  violino:     { nome: 'Violino',     cordas: [55, 62, 69, 76], dedos: [0, 1, 1, 2, 2, 3, 3, 4], voz: 0, desloc: 0 },
  viola:       { nome: 'Viola',       cordas: [48, 55, 62, 69], dedos: [0, 1, 1, 2, 2, 3, 3, 4], voz: 1, desloc: 0 },
  violoncelo:  { nome: 'Violoncelo',  cordas: [36, 43, 50, 57], dedos: [0, 1, 1, 2, 3, 4, 4],    voz: 3, desloc: 0, oitavaLivre: true, invertido: true },
  contrabaixo: { nome: 'Contrabaixo', cordas: [28, 33, 38, 43], dedos: [0, 1, 1, 2, 4],          voz: 3, desloc: -12, oitavaLivre: true },
};
const CORES = ['#d9a441', '#93b98a', '#86a8cf', '#d17c86'];   // ocre, sálvia, azul-ardósia, rosa-vinho
const SERIF = '"Fraunces", Georgia, serif', SANS = '"Public Sans", system-ui, sans-serif';
const TECLAS = ['d', 'f', 'j', 'k'];
// pista na tela de cada corda: no violoncelo o músico vê as cordas ao contrário (Lá à esquerda, Dó à direita)
// a troca é a mesma nos dois sentidos: corda → pista e pista → corda
const pistaDe = (ins, c) => ins && ins.invertido ? 3 - c : c;
// modo vídeo (index.html?video=h12): o hino toca sozinho para gravar, ver video.js
const MODO_VIDEO = new URLSearchParams(location.search).has('video');
let relogio = () => performance.now();   // o vídeo troca por um relógio próprio

function dedilhar(m, inst) {
  const c = inst.cordas, max = inst.dedos.length - 1;
  for (let i = c.length - 1; i >= 0; i--) {
    const o = m - c[i];
    if (o >= 0 && o <= max) return { corda: i, dedo: inst.dedos[o], alto: false };
  }
  return { corda: c.length - 1, dedo: null, alto: true };   // acima da 1ª posição
}

// ---------- Hinos ----------
const hinos = HINARIO5.map(([t, numero, titulo, compassos, figura, min, max]) => ({
  key: `${t}${numero}`, numero, titulo, compassos, figura, min, max, arquivo: t === 'c' ? 'coro' : 'hino',
  num: t === 'c' ? `C${numero}` : String(numero), rotulo: t === 'c' ? `Coro ${numero}` : `Hino ${numero}`,
}));
const classicas = CLASSICAS.map((c, i) => ({
  ...c, key: c.id, num: String(i + 1), rotulo: c.autor, compassos: [c.compasso], min: c.bpm[0], max: c.bpm[1], classica: true,
}));
const abaClassicas = () => location.hash === '#classicas';
// clássicas: a melodia desce uma ou mais oitavas para caber na 1ª posição de cada instrumento
function oitavaDaClassica(part, ins) {
  const mel = part.notas.filter(n => n.partes.length).map(n => n.som + ins.desloc), topo = ins.cordas[3] + ins.dedos.length - 1;
  const fora = k => mel.filter(m => m + k < ins.cordas[0] || m + k > topo).length;
  return [0, -12, -24, -36].reduce((melhor, k) => fora(k) < fora(melhor) ? k : melhor, 0);
}
function figuraReal(h) {
  const [n, d] = h.compassos[0].split('/').map(Number);
  return d === 8 && n % 3 === 0 && n > 3 && h.figura === 'semínima' ? 'semínima pontuada' : h.figura;
}
const cachePartituras = new Map();
function urlPartitura(h) {
  return `https://raw.githubusercontent.com/eneiasramos/ccb-hinario-5-do/master/do/musescore/xml/${h.arquivo}-${h.numero}.mscx`;
}

// ---------- Opções ----------
const op = Object.assign({
  inst: 'violino', vozes: {}, modo: 'teclado', vel: 100, bpmHino: {}, estrofes: '1', pausaEstrofe: '2', mostrar: 'ambos',
  intro: true, acomp: true, melodia: false, volume: 0.8,
}, loja.ler('opcoes', {}));
const salvarOpcoes = () => loja.gravar('opcoes', op);
const inst = () => INSTRUMENTOS[op.inst];
const vozAtual = () => op.vozes[op.inst] ?? inst().voz;
mudarVolumeOrgao(op.volume);

function renderMenu() {
  $('instrumentos').innerHTML = Object.entries(INSTRUMENTOS).map(([k, i]) =>
    `<button class="inst${k === op.inst ? ' ativo' : ''}" data-inst="${k}"><b>${i.nome}</b><small>${i.cordas.map(m => NOMES[m % 12]).join(' ')}</small></button>`).join('');
  $('voz').innerHTML = VOZES.map((v, i) => `<option value="${i}">${v}${i === inst().voz ? ' (comum para ' + inst().nome.toLowerCase() + ')' : ''}</option>`).join('');
  $('voz').value = vozAtual();
  const i = inst();
  $('dicaCordas').textContent = `Pistas da esquerda para a direita: ${[0, 1, 2, 3].map(p => nomeMidi(i.cordas[pistaDe(i, p)])).join(', ')}.` +
    (i.invertido ? ' No violoncelo as cordas aparecem como você as vê tocando: a mais aguda à esquerda.' : '') +
    (i.desloc ? ' O contrabaixo soa uma oitava abaixo do que está escrito.' : '');
  document.querySelectorAll('.modo').forEach(b => b.classList.toggle('ativo', b.dataset.modo === op.modo));
  $('testeMic').hidden = op.modo !== 'mic';
  $('optMelodia').closest('label').style.opacity = op.modo === 'mic' ? .5 : 1;
  $('vel').value = op.vel; $('velTxt').textContent = op.vel + '%';
  $('estrofes').value = op.estrofes; $('pausaEstrofe').value = op.pausaEstrofe; $('mostrar').value = op.mostrar;
  $('optIntro').checked = op.intro; $('optAcomp').checked = op.acomp; $('optMelodia').checked = op.melodia;
  $('volume').value = op.volume;
  renderLista();
}

$('instrumentos').addEventListener('click', e => {
  const b = e.target.closest('[data-inst]'); if (!b) return;
  op.inst = b.dataset.inst; salvarOpcoes(); pararTesteMic(); renderMenu();
});
$('voz').addEventListener('change', () => { op.vozes[op.inst] = Number($('voz').value); salvarOpcoes(); renderLista(); });
document.querySelectorAll('.modo').forEach(b => b.addEventListener('click', () => {
  op.modo = b.dataset.modo; salvarOpcoes(); if (op.modo !== 'mic') pararTesteMic(); renderMenu();
}));
$('vel').addEventListener('input', () => { op.vel = Number($('vel').value); $('velTxt').textContent = op.vel + '%'; salvarOpcoes(); renderLista(); });

// ---------- Andamento de cada hino ----------
// cada hino começa no andamento do hinário (média do mínimo e do máximo, vezes a velocidade em %);
// o BPM ajustado na pausa ou no resultado fica guardado só para aquele hino
const BPM_MIN = 30, BPM_MAX = 200;
const bpmHinario = h => Math.round((h.min + h.max) / 2 * op.vel / 100);
const bpmDe = h => op.bpmHino[h.key] ?? bpmHinario(h);
// controles de BPM nos cartões de pausa e de resultado (prefixo p ou r)
function mostrarBpm() {
  if (!J) return;
  const h = J.h, atual = bpmDe(h), mudou = atual !== Math.round(J.tpm / J.tempo);
  for (const p of ['p', 'r']) {
    $(p + 'Bpm').value = atual;
    $(p + 'BpmNota').innerHTML = op.bpmHino[h.key] != null
      ? `${h.classica ? 'Sugerido' : 'Hinário'}: ${h.min === h.max ? h.min : h.min + ' a ' + h.max} bpm · <button type="button" class="link" data-bpm-hinario>usar o ${h.classica ? 'sugerido' : 'do hinário'}</button>`
      : `Andamento ${h.classica ? 'sugerido' : 'do hinário'} (${h.min === h.max ? h.min : h.min + ' a ' + h.max} bpm${op.vel !== 100 ? ', ' + op.vel + '%' : ''})`;
  }
  $('bContinuar').textContent = mudou ? `Recomeçar a ${atual} bpm` : 'Continuar';
  $('bRecomecar').hidden = mudou;
  $('bDeNovo').textContent = mudou ? `Jogar a ${atual} bpm` : 'Jogar de novo';
}
function mudarBpm(v) {
  if (!J || !Number.isFinite(v)) return;
  const b = Math.max(BPM_MIN, Math.min(BPM_MAX, Math.round(v)));
  if (b === bpmHinario(J.h)) delete op.bpmHino[J.h.key]; else op.bpmHino[J.h.key] = b;
  salvarOpcoes(); mostrarBpm(); renderLista();
}
for (const p of ['p', 'r']) {
  $(p + 'BpmMenos').addEventListener('click', () => mudarBpm(bpmDe(J.h) - 1));
  $(p + 'BpmMais').addEventListener('click', () => mudarBpm(bpmDe(J.h) + 1));
  $(p + 'Bpm').addEventListener('change', () => mudarBpm(Number($(p + 'Bpm').value)));
  $(p + 'BpmNota').addEventListener('click', e => {
    if (e.target.closest('[data-bpm-hinario]') && J) { delete op.bpmHino[J.h.key]; salvarOpcoes(); mostrarBpm(); renderLista(); }
  });
}
// o andamento mudou: monta o hino de novo (a partitura já está guardada)
const bpmMudou = () => J && bpmDe(J.h) !== Math.round(J.tpm / J.tempo);
$('estrofes').addEventListener('change', () => { op.estrofes = $('estrofes').value; salvarOpcoes(); });
$('pausaEstrofe').addEventListener('change', () => { op.pausaEstrofe = $('pausaEstrofe').value; salvarOpcoes(); });
$('mostrar').addEventListener('change', () => { op.mostrar = $('mostrar').value; salvarOpcoes(); });
for (const [id, k] of [['optIntro', 'intro'], ['optAcomp', 'acomp'], ['optMelodia', 'melodia']])
  $(id).addEventListener('change', () => { op[k] = $(id).checked; salvarOpcoes(); });
$('volume').addEventListener('input', () => { op.volume = Number($('volume').value); mudarVolumeOrgao(op.volume); salvarOpcoes(); });

// ---------- Lista de hinos ----------
const chaveRecorde = h => `${h.key}|${op.inst}|${vozAtual()}|${op.modo}`;
const estrelasTxt = n => '★'.repeat(n) + `<i>${'★'.repeat(3 - n)}</i>`;
const semAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function renderLista() {
  const q = semAcento($('busca').value.trim());
  const recordes = loja.ler('recordes', {});
  const cl = abaClassicas();
  $('notaClassicas').hidden = !cl;
  $('voz').closest('label').hidden = cl;
  $('busca').placeholder = cl ? 'Título ou compositor' : 'Número ou título';
  const achados = (cl ? classicas : hinos).filter(h => !q || semAcento(`${h.num} ${h.titulo} ${h.rotulo}`).includes(q) || h.num.toLowerCase() === q);
  $('lista').innerHTML = achados.length ? achados.map(h => {
    const r = recordes[chaveRecorde(h)];
    return `<li tabindex="0" data-key="${h.key}"><span class="num">${h.num}</span>
      <span class="tit">${h.titulo}</span><span class="pontilhado"></span>
      <span class="meta">${h.classica ? h.autor + ' · ' : ''}${h.compassos.join(' · ')} · ${op.bpmHino[h.key] != null ? '<b class="meu-bpm" title="BPM ajustado por você">' + bpmDe(h) + ' bpm</b>' : bpmDe(h) + ' bpm'}${r ? `<span class="est">${estrelasTxt(r.estrelas)}</span>` : ''}</span></li>`;
  }).join('') : `<li class="vazio">Nenhum${cl ? 'a música encontrada' : ' hino encontrado'}.</li>`;
}
$('busca').addEventListener('input', renderLista);
$('lista').addEventListener('click', e => { const li = e.target.closest('[data-key]'); if (li) jogar([...hinos, ...classicas].find(h => h.key === li.dataset.key)); });
$('lista').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.closest('[data-key]')?.click(); });

// ---------- Teste do microfone (no menu) ----------
// posição do volume numa escala em decibéis (de -70 dB a -10 dB), para a barra do medidor
const posNivel = v => Math.max(0, Math.min(100, (20 * Math.log10(Math.max(v, 1e-6)) + 70) / 60 * 100));
let testeMic = false;
$('bTesteMic').addEventListener('click', async () => {
  if (testeMic) { pararTesteMic(); return; }
  faixaMicrofone(inst().cordas);
  if (!await ligarMicrofone()) { $('micLeitura').textContent = 'Não foi possível usar o microfone. Verifique a permissão do navegador.'; return; }
  testeMic = true; $('bTesteMic').textContent = 'Parar teste'; $('micMedidor').hidden = false;
  const passo = () => {
    if (!testeMic) return;
    const d = lerMicrofone();
    $('micNivel').style.width = posNivel(mic.nivel) + '%';
    $('micNivel').classList.toggle('ok', mic.nivel >= mic.limiar);
    $('micLimiar').style.left = posNivel(mic.limiar) + '%';
    if (d) {
      const c = Math.round((d.midi - Math.round(d.midi)) * 100);
      $('micLeitura').innerHTML = `Ouvindo: <b>${nomeMidi(d.midi)}</b> ${Math.abs(c) <= 10 ? '✓ afinado' : c > 0 ? `${c}¢ alto` : `${-c}¢ baixo`}`;
    }
    requestAnimationFrame(passo);
  };
  $('micLeitura').textContent = 'Toque uma nota…';
  passo();
});
function pararTesteMic() {
  if (!testeMic) return;
  testeMic = false; desligarMicrofone(); $('micMedidor').hidden = true;
  $('bTesteMic').textContent = 'Testar microfone';
  $('micLeitura').textContent = 'Use fone de ouvido, para o microfone ouvir só você.';
}

// ---------- Telas ----------
function mostrarTela(qual) {
  $('menu').hidden = qual !== 'menu';
  $('jogo').hidden = qual === 'menu';
  if (qual === 'menu') { $('pausa').hidden = true; $('resultado').hidden = true; renderLista(); }
}

// ---------- Preparação ----------
let J = null;          // partida atual
let pedido = 0;

async function jogar(h) {
  obterAudio();        // precisa acontecer no clique, para o navegador liberar o som
  pararTesteMic();
  const meu = ++pedido;
  if (op.modo === 'mic') {
    faixaMicrofone(inst().cordas);
    if (!await ligarMicrofone()) {
      alert('Não foi possível usar o microfone. Permita o acesso no navegador ou jogue sem microfone.');
      return;
    }
  }
  J = null;
  mostrarTela('jogo');
  $('hTitulo').textContent = `${h.num} · ${h.titulo}`; $('hSub').textContent = '';
  $('hPontos').textContent = '0'; $('hCombo').textContent = '';
  avisar('Carregando partitura…', '');
  if (h.classica) { J = preparar(h, montarClassica(h)); comecar(); return; }
  try {
    let texto = cachePartituras.get(h.key);
    if (!texto) {
      const r = await fetch(urlPartitura(h));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      texto = await r.text();
      cachePartituras.set(h.key, texto);
    }
    if (meu !== pedido) return;
    J = preparar(h, lerPartitura(texto));
    comecar();
  } catch (err) {
    console.error(err);
    if (meu !== pedido) return;
    avisar('Não foi possível carregar este hino', 'Verifique a internet e tente de novo. Toque em ❚❚ para voltar.');
    J = null;
  }
}

function preparar(h, part) {
  const ins = inst(), voz = vozAtual();
  const fig = figuraReal(h), tempo = VALOR[fig] * 240;
  const tpm = bpmDe(h) * tempo;     // ticks por minuto
  const estrofe2 = part.seq.find(s => s.estrofe > 1);
  const tFim = op.estrofes === '1' && estrofe2 ? estrofe2.inicio : part.total;

  // pausa entre as estrofes: tudo o que vem depois de cada nova estrofe é empurrado no tempo do jogo
  const pausas = [];
  part.seq.forEach((s, k) => {
    if (!k || s.estrofe === part.seq[k - 1].estrofe || s.inicio >= tFim) return;
    const P = op.pausaEstrofe === 'compasso' ? nominal(part.medidas[s.m].ts) : Number(op.pausaEstrofe) * tempo;
    if (P > 0) pausas.push({ t: s.inicio, P, estrofe: s.estrofe });
  });
  const noJogo = t => { let d = 0; for (const p of pausas) { if (t >= p.t - 1) d += p.P; else break; } return t + d; };
  for (const p of pausas) { p.fim = noJogo(p.t); p.ini = p.fim - p.P; }

  // notas da voz escolhida (num acorde da mesma voz, a de cima para soprano/tenor e a de baixo para contralto/baixo)
  const porT = new Map();
  for (const n of part.notas) {
    if (!n.partes?.includes(voz) || n.t >= tFim) continue;
    const ant = porT.get(n.t);
    if (!ant || (voz % 2 === 0 ? n.som > ant.som : n.som < ant.som)) porT.set(n.t, n);
  }
  const brutas = [...porT.values()].sort((a, b) => a.t - b.t);
  const oitava = h.classica ? oitavaDaClassica(part, ins) : 0;
  const notas = brutas.map((n, i) => {
    let m = n.som + ins.desloc + oitava;
    while (m < ins.cordas[0]) m += 12;
    const prox = brutas[i + 1]?.t ?? Infinity;
    return { t: noJogo(n.t), dur: Math.max(60, Math.min(n.dur, prox - n.t, tFim - n.t)), m, nome: nomePorTpc(n.tpc), ...dedilhar(m, ins) };
  });

  // órgão: introdução (todas as vozes, até o sinal *) e acompanhamento
  const M0 = part.medidas[part.seq[0].m], s0 = part.seq[0];
  const intro = op.intro && part.fimIntro > 0;
  const L = intro ? part.fimIntro + tempo : nominal(M0.ts) + s0.pos0;
  const eventos = [];
  if (intro) for (const n of part.notas) {
    if (n.t >= part.fimIntro) continue;
    let dur = Math.min(n.dur, part.fimIntro - n.t);
    if (n.t + n.dur >= part.fimIntro) dur = Math.min(dur * 1.6, dur + tempo * 0.8);
    eventos.push({ g: n.t - L, dur, som: n.som, vol: 0.045 });
  } else {
    // sem introdução: um compasso de contagem
    for (let k = 0; -L + k * tempo < -1; k++) eventos.push({ g: -L + k * tempo, clique: true, forte: (k * tempo) % nominal(M0.ts) === 0 });
  }
  const melodiaNoOrgao = op.melodia && op.modo !== 'mic';
  if (op.acomp || melodiaNoOrgao) for (const n of part.notas) {
    if (n.t >= tFim) continue;
    const minha = n.partes?.includes(voz);
    if (minha ? !melodiaNoOrgao : !op.acomp) continue;
    eventos.push({ g: noJogo(n.t), dur: Math.min(n.dur, tFim - n.t), som: n.som, vol: minha ? 0.06 : 0.035 });
  }
  eventos.sort((a, b) => a.g - b.g);

  return { h, part, ins, voz, tpm, tempo, tFim: noJogo(tFim), tFimPart: tFim, noJogo, pausas, L, intro, notas, eventos, quadroId: 0 };
}

function comecar() {
  Object.assign(J, {
    gBase: -J.L, t0: audio.currentTime + 0.25, pausado: false, fim: false,
    pEvento: 0, iPend: 0, pontos: 0, combo: 0, maxCombo: 0, cont: { perfeito: 0, bom: 0, erro: 0 },
    efeitos: [], aceso: [0, 0, 0, 0], det: null, ultimoMic: null, afinacoes: [],
  });
  for (const n of J.notas) Object.assign(n, { estado: null, acerto: 0, primeiro: null, cents: [] });
  silenciar();
  $('pausa').hidden = true; $('resultado').hidden = true;
  const nEst = J.part.seq.filter(s => s.inicio < J.tFimPart).reduce((a, s) => Math.max(a, s.estrofe), 1);
  $('hSub').textContent = `${J.ins.nome} · ${J.h.classica ? 'melodia' : VOZES[J.voz]} · ${op.modo === 'mic' ? 'microfone' : 'teclado'} · ${bpmDe(J.h)} bpm` + (nEst > 1 ? ` · ${nEst} estrofes` : '');
  const id = ++J.quadroId;
  requestAnimationFrame(t => quadro(J, id));
}

// relógio do jogo, em ticks (480 = semínima), puxado pelo relógio do áudio
const tickAgora = () => J.gBase + (audio.currentTime - J.t0) * J.tpm / 60;
const seg = ticks => ticks * 60 / J.tpm;
const ticks = s => s * J.tpm / 60;

// ---------- Laço principal ----------
function quadro(partida, id) {
  if (J !== partida || J.fim || J.quadroId !== id) return;
  requestAnimationFrame(() => quadro(partida, id));
  if (J.pausado) { desenhar(J.gPausa); return; }
  const g = tickAgora();
  agendar(g);
  const gv = g - ticks(latenciaSaida());     // o que se ouve e se vê agora
  if (op.modo === 'mic') julgarMicrofone(gv);
  varrerPerdidas(gv);
  desenhar(gv);
  atualizarHud(gv);
  if (gv > J.tFim + J.tempo && J.iPend >= J.notas.length) terminar();
}

function agendar(g) {
  const adiante = g + ticks(0.35);
  while (J.pEvento < J.eventos.length && J.eventos[J.pEvento].g < adiante) {
    const e = J.eventos[J.pEvento++];
    if (e.g < g - ticks(0.05)) continue;
    const quando = J.t0 + seg(e.g - J.gBase);
    if (e.clique) somClique(e.forte, quando);
    else tocarOrgao(e.som, quando, seg(e.dur) * 0.97, e.vol);
  }
}

// ---------- Julgamento ----------
const JANELA_TECLA = 0.13, PERFEITO_TECLA = 0.06;
const MIC_ANTES = 0.15, MIC_DEPOIS = 0.14, PERFEITO_MIC = 0.16, ATRASO_MIC = 0.06;

function apertar(corda) {
  if (!J || J.pausado || J.fim || op.modo === 'mic') return;
  J.aceso[corda] = performance.now();
  const g = tickAgora() - ticks(latenciaSaida()), janela = ticks(JANELA_TECLA);
  let melhor = null, dist = Infinity;
  for (let i = J.iPend; i < J.notas.length; i++) {
    const n = J.notas[i];
    if (n.t > g + janela) break;
    if (n.estado || n.corda !== corda) continue;
    const d = Math.abs(n.t - g);
    if (d <= janela && d < dist) { dist = d; melhor = n; }
  }
  if (melhor) acertou(melhor, seg(dist), g);
  else if (g > -ticks(0.2)) efeito(corda, 'fora do tempo', '#8c8273');
}

function julgarMicrofone(gv) {
  const det = lerMicrofone(), agora = audio.currentTime;
  const dt = Math.min(0.1, agora - (J.ultimoMic ?? agora));
  J.ultimoMic = agora; J.det = det;
  if (det) { const c = dedilhar(Math.round(det.midi), J.ins); if (!c.alto) J.aceso[c.corda] = performance.now(); }
  if (!det) return;
  const gj = gv - ticks(ATRASO_MIC);
  for (let i = J.iPend; i < J.notas.length; i++) {
    const n = J.notas[i];
    if (n.t - ticks(MIC_ANTES) > gj) break;
    if (n.estado || gj > n.t + n.dur + ticks(MIC_DEPOIS)) continue;
    let dif = det.midi - n.m;
    if (J.ins.oitavaLivre) dif -= 12 * Math.round(dif / 12);   // graves: o microfone às vezes confunde a oitava
    if (Math.abs(dif) > 0.5) continue;
    if (n.primeiro === null) n.primeiro = gj;
    n.acerto += dt; n.cents.push(dif * 100);
    if (n.acerto >= Math.min(0.12, 0.4 * seg(n.dur))) acertou(n, Math.abs(seg(n.primeiro - n.t)), gv);
  }
}

function varrerPerdidas(gv) {
  const limite = op.modo === 'mic' ? null : ticks(JANELA_TECLA);
  for (let i = J.iPend; i < J.notas.length; i++) {
    const n = J.notas[i];
    if (n.t > gv) break;
    if (n.estado) continue;
    const fim = limite === null ? n.t + n.dur + ticks(MIC_DEPOIS + ATRASO_MIC) : n.t + limite;
    if (gv > fim) errou(n);
  }
  while (J.iPend < J.notas.length && J.notas[J.iPend].estado) J.iPend++;
}

function acertou(n, erroSeg, g) {
  const mic = op.modo === 'mic';
  const perfeito = erroSeg <= (mic ? PERFEITO_MIC : PERFEITO_TECLA);
  n.estado = perfeito ? 'perfeito' : 'bom';
  J.cont[n.estado]++;
  J.combo++; J.maxCombo = Math.max(J.maxCombo, J.combo);
  const mult = multiplicador();
  let pts = (perfeito ? 100 : 60) * mult, texto = perfeito ? 'Perfeito!' : 'Bom';
  if (mic && n.cents.length) {
    const c = n.cents.reduce((a, b) => a + b, 0) / n.cents.length;
    J.afinacoes.push(Math.abs(c));
    if (Math.abs(c) <= 12) { pts += 20 * mult; texto += ' · afinado'; }
    else texto += c > 0 ? ' · alto' : ' · baixo';
  }
  J.pontos += pts;
  efeito(n.corda, texto, perfeito ? '#f1d58a' : '#e8dfcc');
  if (!mic && !(op.melodia)) tocarCorda(n.m, null, Math.max(0.15, seg(n.t + n.dur - g)));
}

function errou(n) {
  n.estado = 'erro';
  J.cont.erro++; J.combo = 0;
  efeito(n.corda, 'errou', '#c96a5e');
}

const multiplicador = () => Math.min(4, 1 + Math.floor(J.combo / 10));
function efeito(corda, texto, cor) { J.efeitos.push({ corda, texto, cor, t: performance.now() }); }

// ---------- Entrada ----------
addEventListener('keydown', e => {
  if ($('jogo').hidden || e.repeat || MODO_VIDEO) return;
  const i = TECLAS.indexOf(e.key.toLowerCase());
  if (i >= 0) { e.preventDefault(); apertar(pistaDe(J && J.ins, i)); }
  else if (e.key === ' ' || e.key === 'Escape') { e.preventDefault(); if ($('resultado').hidden) alternarPausa(); }
});
$('tela').addEventListener('pointerdown', e => {
  if (!J) return;
  const r = $('tela').getBoundingClientRect(), x = e.clientX - r.left;
  const { x0, larg } = geometria(r.width, r.height);
  const corda = Math.floor((x - x0) / (larg / 4));
  if (corda >= 0 && corda < 4) apertar(pistaDe(J.ins, corda));
});

function alternarPausa() {
  if (!J || J.fim) { if (!J) sair(); return; }
  if (J.pausado) {
    J.pausado = false;
    J.gBase = J.gPausa; J.t0 = audio.currentTime + 0.4;
    J.pEvento = J.eventos.findIndex(e => e.g >= J.gBase); if (J.pEvento < 0) J.pEvento = J.eventos.length;
    J.ultimoMic = null;
    $('pausa').hidden = true;
  } else {
    J.gPausa = tickAgora() - ticks(1);       // ao continuar, volta 1 segundo
    J.pausado = true; silenciar();
    for (const n of J.notas) if (!n.estado) Object.assign(n, { acerto: 0, primeiro: null, cents: [] });
    mostrarBpm();
    $('pausa').hidden = false;
  }
}
$('bPausa').addEventListener('click', alternarPausa);
$('bContinuar').addEventListener('click', () => { if (bpmMudou()) jogar(J.h); else alternarPausa(); });
$('bRecomecar').addEventListener('click', () => { if (bpmMudou()) jogar(J.h); else if (J) comecar(); });
$('bDeNovo').addEventListener('click', () => { if (bpmMudou()) jogar(J.h); else if (J) comecar(); });
function sair() {
  pedido++;
  if (J) { J.fim = true; J = null; }
  silenciar(); desligarMicrofone();
  mostrarTela('menu');
}
$('bSair').addEventListener('click', sair);
$('bVoltar').addEventListener('click', sair);
document.addEventListener('visibilitychange', () => { if (document.hidden && !MODO_VIDEO && J && !J.pausado && !J.fim) alternarPausa(); });

// ---------- Fim ----------
function terminar() {
  J.fim = true;
  const total = J.notas.length || 1, { perfeito, bom, erro } = J.cont;
  const acertos = (perfeito + bom) / total;
  const estrelas = acertos >= 0.95 ? 3 : acertos >= 0.8 ? 2 : acertos >= 0.6 ? 1 : 0;
  const recordes = loja.ler('recordes', {}), k = chaveRecorde(J.h), ant = recordes[k];
  const novo = !ant || J.pontos > ant.pontos;
  if (novo) { recordes[k] = { pontos: J.pontos, estrelas: Math.max(estrelas, ant?.estrelas || 0) }; loja.gravar('recordes', recordes); }
  else if (estrelas > ant.estrelas) { ant.estrelas = estrelas; loja.gravar('recordes', recordes); }
  $('rEstrelas').innerHTML = [0, 1, 2].map(i => `<span class="${i < estrelas ? '' : 'apagada'}">★</span>`).join('');
  $('rTitulo').textContent = estrelas === 3 ? 'Excelente!' : estrelas === 2 ? 'Muito bem!' : estrelas === 1 ? 'Bom começo!' : 'Continue praticando!';
  $('rRecorde').textContent = novo && ant ? 'Novo recorde' : ant ? `Recorde: ${ant.pontos.toLocaleString('pt-BR')} pontos` : '';
  $('rPontos').textContent = J.pontos.toLocaleString('pt-BR');
  $('rAcertos').textContent = Math.round(acertos * 100) + '%';
  $('rCombo').textContent = J.maxCombo;
  let det = `${perfeito} perfeitas · ${bom} boas · ${erro} erradas`;
  if (J.afinacoes.length) det += ` · afinação média: ${Math.round(J.afinacoes.reduce((a, b) => a + b, 0) / J.afinacoes.length)} cents de diferença`;
  $('rDetalhe').textContent = det;
  mostrarBpm(); $('resultado').hidden = false;
}

// ---------- Desenho ----------
function geometria(W, H) {
  // pista larga: ocupa a maior parte da tela, sem passar de 1100 px
  let larg = Math.min(W - 16, Math.max(520, W * 0.64), 1100), x0 = (W - larg) / 2;
  const yToque = H - Math.max(88, Math.min(132, H * 0.15));
  // o braço do instrumento, ao lado: na margem direita, ou numa faixa estreita no celular
  const margem = (W - larg) / 2;
  let braco;
  if (margem >= 150) {
    const bw = MODO_VIDEO ? Math.min(320, margem - 60) : Math.min(230, margem - 44), topo = MODO_VIDEO ? H * 0.38 : Math.max(110, H * 0.17);
    braco = { x: x0 + larg + (margem - bw) / 2, y: topo, w: bw, h: Math.min(MODO_VIDEO ? H * 0.47 : yToque - topo - 10, bw * 2.4), mini: false };
  } else {
    const bw = Math.max(62, Math.min(84, W * 0.18));
    larg = W - 12 - bw - 8; x0 = 6;
    braco = { x: x0 + larg + 8, y: 96, w: bw, h: Math.min(yToque - 110, 300), mini: true };
  }
  return { larg, x0, faixa: larg / 4, yToque, pxSeg: (yToque - 20) / 1.8, braco };
}

// ---------- O braço ao lado: onde pôr o dedo na próxima nota a tocar (e a seguinte, só o contorno) ----------
// a nota "de agora" é a que está chegando na linha (ou acabou de chegar): o braço mostra antes onde o dedo vai
function notaDoBraco(g) {
  const N = J.notas, folga = J.tempo * 0.25;
  let i = J.iBraco || 0;
  const passou = n => n.t < g - Math.min(folga, n.dur * 0.5);
  while (i > 0 && !passou(N[i - 1])) i--;
  while (i < N.length && passou(N[i])) i++;
  J.iBraco = i;
  return [N[i], N[i + 1]];
}
function desenharBracoLado(ctx, area, g) {
  const ins = J.ins, { x, y, w, h, mini } = area;
  const [atual, prox] = notaDoBraco(g);
  const e = mini ? 1 : Math.min(1.6, Math.max(1, w / 200));      // escala das letras (maior no vídeo)
  const maxOff = ins.dedos.length - 0.4, titulo = mini ? 0 : 66 * e;
  const topo = y + titulo + (mini ? 30 : 44 * e), base = y + h - (mini ? 0 : 22 * e);
  const K = (base - topo) / (1 - 2 ** (-maxOff / 12));
  const Yo = o => topo + K * (1 - 2 ** (-o / 12));
  const posY = o => o <= 0.05 ? topo - (mini ? 13 : 17 * e) : Yo(o - 0.3);       // o dedo fica logo antes do ponto da nota
  const xs = c => x + w * (0.16 + pistaDe(ins, c) * 0.227);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // o que tocar agora
  if (!mini && atual) {
    ctx.fillStyle = '#8c8273'; ctx.font = `600 ${Math.round(11 * e)}px ${SANS}`;
    ctx.fillText('ONDE PÔR O DEDO', x + w / 2, y + 6 * e);
    ctx.fillStyle = '#e8dfcc'; ctx.font = `600 ${Math.round(20 * e)}px ${SERIF}`;
    const onde = atual.alto ? `corda ${NOMES[ins.cordas[atual.corda] % 12]}, fora da 1ª posição`
      : atual.dedo === 0 ? `corda ${NOMES[ins.cordas[atual.corda] % 12]} solta` : `${atual.dedo}º dedo na corda ${NOMES[ins.cordas[atual.corda] % 12]}`;
    ctx.fillText(atual.nome, x + w / 2, y + 30 * e);
    ctx.fillStyle = '#a89c89'; ctx.font = `500 ${Math.round(12 * e)}px ${SANS}`;
    ctx.fillText(onde, x + w / 2, y + 52 * e);
  }
  // espelho, pestana e meios-tons
  ctx.fillStyle = '#1f1b16';
  ctx.beginPath(); ctx.moveTo(x + w * 0.06, topo); ctx.lineTo(x + w * 0.94, topo); ctx.lineTo(x + w, base); ctx.lineTo(x, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dfcc'; ctx.fillRect(x + w * 0.04, topo - 5, w * 0.92, 5);
  ctx.strokeStyle = '#ffffff10'; ctx.lineWidth = 1;
  for (let o = 1; o < maxOff; o++) { const yy = Math.round(Yo(o)) + 0.5; ctx.beginPath(); ctx.moveTo(x + w * 0.05, yy); ctx.lineTo(x + w * 0.95, yy); ctx.stroke(); }
  for (let c = 0; c < 4; c++) {
    const ativa = atual && atual.corda === c;
    ctx.strokeStyle = ativa ? CORES[c] : '#8a8072'; ctx.globalAlpha = ativa ? 1 : 0.7;
    ctx.lineWidth = (mini ? 1.6 : 2.4) - c * 0.3;
    ctx.beginPath(); ctx.moveTo(xs(c), topo - 5); ctx.lineTo(xs(c), base); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = ativa ? CORES[c] : '#a99f8f'; ctx.font = `600 ${mini ? 9 : Math.round(13 * e)}px ${SERIF}`;
    ctx.fillText(NOMES[ins.cordas[c] % 12], xs(c), topo - (mini ? 28 : 38 * e));
  }
  const r = mini ? Math.min(10, w * 0.12) : Math.min(15 * e, w * 0.08);
  const ponto = (n, cheio) => {
    const off = n.m - ins.cordas[n.corda];
    if (n.alto || off > maxOff) {      // acima da 1ª posição: só a seta, no fim do braço
      ctx.fillStyle = cheio ? CORES[n.corda] : '#8a8072'; ctx.font = `700 ${Math.round(r * 1.5)}px ${SANS}`;
      ctx.fillText('↓', xs(n.corda), base - r); return;
    }
    const cx = xs(n.corda), cy = posY(off);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (cheio) {
      ctx.fillStyle = CORES[n.corda]; ctx.fill();
      ctx.fillStyle = '#1d1915'; ctx.font = `800 ${Math.round(r * 1.2)}px ${SERIF}`;
      ctx.fillText(String(n.dedo), cx, cy + 1);
    } else {
      ctx.setLineDash([3, 3]); ctx.strokeStyle = CORES[n.corda]; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    }
  };
  if (prox && atual && (prox.m !== atual.m || prox.corda !== atual.corda)) ponto(prox, false);
  if (atual) ponto(atual, true);
  if (!mini) {
    ctx.fillStyle = '#7d7365'; ctx.font = `500 ${Math.round(11 * e)}px ${SANS}`;
    ctx.fillText('pontilhado: a nota seguinte', x + w / 2, base + 14 * e);
  }
  ctx.restore();
}

function avisar(l1, l2, grande = '') {
  $('aviso').innerHTML = (grande ? `<div class="grande">${grande}</div>` : '') + (l1 ? `<div class="linha1">${l1}</div>` : '') + (l2 ? `<div class="linha2">${l2}</div>` : '');
}

function atualizarHud(g) {
  $('hPontos').textContent = J.pontos.toLocaleString('pt-BR');
  const m = multiplicador();
  $('hCombo').textContent = J.combo >= 3 ? `combo ${J.combo}${m > 1 ? ' · ×' + m : ''}` : '';
  $('barra').style.width = `${Math.max(0, Math.min(100, g / J.tFim * 100))}%`;
  if (g < 0) {
    const faltam = Math.ceil(-g / J.tempo);
    const conta = faltam <= 4 ? String(faltam) : '';
    if (J.intro) avisar('Introdução ao órgão', conta ? 'prepare o arco' : 'escute e prepare-se', conta);
    else avisar('Prepare-se', '', conta);
  } else {
    const p = J.pausas.find(p => g >= p.ini && g < p.fim);
    if (p) avisar(`${p.estrofe}ª estrofe`, 'prepare o arco', String(Math.ceil((p.fim - g) / J.tempo)));
    else $('aviso').innerHTML = '';
  }
}

function rRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}

// ♯ e ♭ desenhados à mão: grossos em qualquer fonte
function desenharAcidente(ctx, sustenido, x, y, s, cor) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = cor; ctx.strokeStyle = cor;
  if (sustenido) {
    const v = s * 0.14;
    ctx.fillRect(-s * 0.17 - v / 2, -s * 0.46, v, s * 0.96);
    ctx.fillRect(s * 0.17 - v / 2, -s * 0.5, v, s * 0.96);
    for (const dy of [-0.18, 0.18]) {
      const h = s * 0.18, w = s * 0.4, inc = s * 0.08, c = dy * s;
      ctx.beginPath();
      ctx.moveTo(-w, c + inc + h / 2); ctx.lineTo(w, c - inc + h / 2);
      ctx.lineTo(w, c - inc - h / 2); ctx.lineTo(-w, c + inc - h / 2);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const v = s * 0.15;
    ctx.fillRect(-s * 0.24, -s * 0.55, v, s * 1.02);
    ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, s * 0.4);
    ctx.bezierCurveTo(s * 0.5, s * 0.12, s * 0.42, -s * 0.24, -s * 0.16, -s * 0.02);
    ctx.stroke();
  }
  ctx.restore();
}

function desenhar(g) {
  const c = $('tela'), ctx = c.getContext('2d'), dpr = devicePixelRatio || 1;
  const W = c.clientWidth, H = c.clientHeight;
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const { larg, x0, faixa, yToque, pxSeg } = geometria(W, H);
  const pxTick = pxSeg * 60 / J.tpm;
  const Y = t => yToque - (t - g) * pxTick;
  const agora = relogio();
  const cab = Math.max(54, Math.min(116, faixa * 0.46)), largN = Math.min(faixa * 0.84, cab * 2.1);
  const acesa = i => agora - J.aceso[i] < 150;

  // fundo e espelho de ébano
  ctx.fillStyle = '#0d0b09'; ctx.fillRect(0, 0, W, H);
  const ebano = ctx.createLinearGradient(x0, 0, x0 + larg, 0);
  ebano.addColorStop(0, '#15120f'); ebano.addColorStop(0.5, '#211c17'); ebano.addColorStop(1, '#15120f');
  ctx.fillStyle = ebano; ctx.fillRect(x0, 0, larg, H);
  ctx.fillStyle = '#3a2e22'; ctx.fillRect(x0 - 2, 0, 2, H); ctx.fillRect(x0 + larg, 0, 2, H);

  // luz na pista da corda que está soando
  for (let i = 0; i < 4; i++) if (acesa(i)) {
    const luz = ctx.createLinearGradient(0, yToque, 0, yToque - H * 0.45);
    luz.addColorStop(0, CORES[i] + '40'); luz.addColorStop(1, CORES[i] + '00');
    ctx.fillStyle = luz; ctx.fillRect(x0 + faixa * pistaDe(J.ins, i), yToque - H * 0.45, faixa, H * 0.45);
  }

  // linhas de compasso
  ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 1;
  for (const s of J.part.seq) {
    if (s.inicio >= J.tFimPart) break;
    const y = Y(J.noJogo(s.inicio));
    if (y < 0 || y > yToque) continue;
    ctx.beginPath(); ctx.moveTo(x0, Math.round(y) + 0.5); ctx.lineTo(x0 + larg, Math.round(y) + 0.5); ctx.stroke();
  }

  // cordas: mais grossas no grave
  const esp = Math.max(0.8, Math.min(1.4, faixa / 180));
  for (let i = 0; i < 4; i++) {
    const cx = x0 + faixa * (pistaDe(J.ins, i) + 0.5);
    ctx.strokeStyle = acesa(i) ? CORES[i] : '#a99f8f';
    ctx.globalAlpha = acesa(i) ? 1 : 0.5;
    ctx.lineWidth = (3.6 - i * 0.7) * esp;
    ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, yToque); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // notas
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const n of J.notas) {
    const yC = Y(n.t), yF = Y(n.t + n.dur) + 6;   // pequeno espaço entre notas seguidas
    if (yC < -cab) break;
    if (yF > H) continue;
    const cx = x0 + faixa * (pistaDe(J.ins, n.corda) + 0.5);
    const errada = n.estado === 'erro', certa = n.estado && !errada;
    const cor = errada ? '#4a433b' : CORES[n.corda];
    const tocando = certa && g >= n.t && g <= n.t + n.dur;
    // haste: a duração da nota
    const base = certa ? Math.min(yC, yToque) : yC;
    if (base - yF > 4) {
      ctx.globalAlpha = errada ? 0.5 : tocando ? 0.9 : 0.38;
      ctx.fillStyle = cor;
      ctx.fillRect(cx - cab * 0.13, yF, cab * 0.26, base - yF);
      ctx.globalAlpha = 1;
    }
    if (certa) continue;
    // cabeça: dedo grande e nome da nota
    ctx.fillStyle = cor;
    rRect(ctx, cx - largN / 2, yC - cab / 2, largN, cab, 4); ctx.fill();
    ctx.fillStyle = '#00000030'; ctx.fillRect(cx - largN / 2, yC + cab / 2 - 3, largN, 3);
    const tinta = errada ? '#8c8273' : '#17130f';
    ctx.fillStyle = tinta;
    // o que mostrar na nota: dedo e nome, só o nome ou só o dedo (sustenido/bemol grosso sempre)
    const acid = n.nome.includes('♯') ? 1 : n.nome.includes('♭') ? -1 : 0;
    const ver = op.mostrar || 'ambos';
    // escreve um texto centrado em (x, y) com o ♯/♭ desenhado grosso antes ou depois dele
    const comAcidente = (txt, x, y, px, s, depois) => {
      if (!acid) { ctx.fillText(txt, x, y); return; }
      const wA = s * 0.62, wT = ctx.measureText(txt).width, gap = px * 0.08;
      const x1 = x - (wA + gap + wT) / 2;
      const xA = depois ? x1 + wT + gap + wA / 2 : x1 + wA / 2;
      desenharAcidente(ctx, acid > 0, xA, y + (acid > 0 ? 0 : -s * 0.05), s, tinta);
      ctx.textAlign = 'left'; ctx.fillText(txt, depois ? x1 : x1 + wA + gap, y); ctx.textAlign = 'center';
    };
    const dedo = n.alto ? '↑' : String(n.dedo), nm = n.nome.replace(/[♯♭]+/, '').toUpperCase();
    if (ver === 'nota') {
      // só o nome, grande, ocupando a cabeça toda
      let px = Math.round(cab * 0.5);
      ctx.font = `900 ${px}px ${SANS}`;
      const caber = largN * 0.88 - (acid ? px * 0.7 : 0), w = ctx.measureText(nm).width;
      if (w > caber) { px = Math.floor(px * caber / w); ctx.font = `900 ${px}px ${SANS}`; }
      comAcidente(nm, cx, yC + px * 0.04, px, px * 1.05, true);
    } else if (ver === 'dedo') {
      const px = Math.round(cab * 0.8);
      ctx.font = `900 ${px}px ${SERIF}`;
      comAcidente(dedo, cx, yC + cab * 0.02, px, cab * 0.66, false);
    } else {
      const px = Math.round(cab * 0.66);
      ctx.font = `900 ${px}px ${SERIF}`;
      comAcidente(dedo, cx, yC - cab * 0.12, px, cab * 0.56, false);
      const px2 = Math.max(13, Math.round(cab * 0.25));
      ctx.font = `800 ${px2}px ${SANS}`;
      comAcidente(nm, cx, yC + cab * 0.33, px2, cab * 0.24, true);
    }
  }

  // as notas surgem do escuro no alto da pista
  const nevoa = ctx.createLinearGradient(0, 0, 0, H * 0.2);
  nevoa.addColorStop(0, '#0d0b09'); nevoa.addColorStop(1, '#0d0b0900');
  ctx.fillStyle = nevoa; ctx.fillRect(x0 - 2, 0, larg + 4, H * 0.2);

  // cavalete: a linha de toque
  ctx.fillStyle = '#e8dfcc'; ctx.fillRect(x0 - 8, yToque - 3, larg + 16, 6);
  for (let i = 0; i < 4; i++) {
    const cx = x0 + faixa * (pistaDe(J.ins, i) + 0.5);
    if (acesa(i)) { ctx.fillStyle = CORES[i]; ctx.fillRect(cx - faixa * 0.4, yToque - 3, faixa * 0.8, 6); }
    ctx.fillStyle = acesa(i) ? CORES[i] : '#e8dfcc';
    ctx.font = `800 ${Math.round(Math.min(30, 16 + faixa / 25))}px ${SERIF}`;
    ctx.fillText(NOMES[J.ins.cordas[i] % 12], cx, yToque + 24);
    if (op.modo === 'teclado') {
      ctx.fillStyle = '#7d7365'; ctx.font = `600 11px ${SANS}`;
      ctx.fillText('TECLA ' + TECLAS[pistaDe(J.ins, i)].toUpperCase(), cx, yToque + 46);
    }
  }

  // nota ouvida pelo microfone
  if (op.modo === 'mic') {
    const d = J.det, y = Math.min(H - 14, yToque + 52);
    ctx.font = `500 13px ${SANS}`;
    if (d) {
      const cts = Math.round((d.midi - Math.round(d.midi)) * 100);
      ctx.fillStyle = Math.abs(cts) <= 12 ? '#93b98a' : '#e8dfcc';
      ctx.fillText(`ouvindo ${nomeMidi(d.midi)}  ${cts >= 0 ? '+' : '−'}${Math.abs(cts)} cents`, W / 2, y);
    } else { ctx.fillStyle = '#7d7365'; ctx.fillText('escutando…', W / 2, y); }
    // medidor de volume do microfone, com a marca do limiar
    const mw = Math.min(220, larg * 0.5), mx = W / 2 - mw / 2, my = y + 12;
    if (my < H - 4) {
      ctx.fillStyle = '#2a241e'; ctx.fillRect(mx, my, mw, 4);
      ctx.fillStyle = mic.nivel >= mic.limiar ? '#93b98a' : '#7d7365';
      ctx.fillRect(mx, my, mw * posNivel(mic.nivel) / 100, 4);
      ctx.fillStyle = '#e8dfcc'; ctx.fillRect(mx + mw * posNivel(mic.limiar) / 100, my - 2, 2, 8);
    }
  }

  // acerto e erro
  J.efeitos = J.efeitos.filter(e => agora - e.t < 700);
  for (const e of J.efeitos) {
    const k = (agora - e.t) / 700;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = e.cor;
    ctx.font = `italic 500 ${Math.round(Math.min(24, 15 + faixa / 30))}px ${SERIF}`;
    ctx.fillText(e.texto, x0 + faixa * (pistaDe(J.ins, e.corda) + 0.5), yToque - cab * 0.9 - k * 34);
  }
  ctx.globalAlpha = 1;

  desenharBracoLado(ctx, geometria(W, H).braco, g);

  // estrofe atual
  if (g >= 0 && J.part.estrofes > 1) {
    const est = [...J.pausas].reverse().find(p => g >= p.ini)?.estrofe ?? J.part.seq[0].estrofe;
    ctx.textAlign = 'left'; ctx.fillStyle = '#8c8273'; ctx.font = `600 11px ${SANS}`;
    ctx.fillText(`${est}ª ESTROFE`, x0 + 12, Math.max(84, H * 0.12));
  }
}

// segmento da sequência que contém um instante
function segmentoDoTick(part, tick) {
  const s = part.seq;
  let lo = 0, hi = s.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (s[mid].inicio <= tick) lo = mid; else hi = mid - 1; }
  return s[lo];
}

addEventListener('resize', () => { if (J && J.pausado) desenhar(J.gPausa); });
if (!MODO_VIDEO) renderMenu();
