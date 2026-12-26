// Treino de dedos: uma nota por vez, com o lugar do dedo desenhado no braço do instrumento.
// Para passar, é preciso segurar a nota afinada até a barra encher. O treino também mede onde o dedo
// cai na primeira tentativa (a "colocação"), antes de corrigir: é isso que mostra se a mão já sabe o lugar.

const RIGOR = {
  leve:     { nome: 'Leve',     tol: 25, segura: 0.4, desc: 'Aceita até 25 cents de diferença e pede 0,4 s de nota firme.' },
  normal:   { nome: 'Normal',   tol: 15, segura: 0.5, desc: 'Aceita até 15 cents de diferença e pede 0,5 s de nota firme.' },
  exigente: { nome: 'Exigente', tol: 8,  segura: 0.7, desc: 'Aceita só até 8 cents de diferença e pede 0,7 s de nota firme.' },
};
const NOMES_BEMOL = ['Dó', 'Ré♭', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Sol♭', 'Sol', 'Lá♭', 'Lá', 'Si♭', 'Si'];
const familia = k => k === 'violoncelo' || k === 'contrabaixo' ? k : 'quintas';
const ROTULOS = {
  quintas:     ['corda solta', '1º dedo baixo', '1º dedo', '2º dedo baixo', '2º dedo alto', '3º dedo', '3º dedo alto', '4º dedo'],
  violoncelo:  ['corda solta', '1º dedo recuado', '1º dedo', '2º dedo', '3º dedo', '4º dedo', '4º dedo estendido'],
  contrabaixo: ['corda solta', '1º dedo (meia posição)', '1º dedo', '2º dedo', '4º dedo'],
};
const maior = t => [0, 2, 4, 5, 7, 9, 11, 12].map(x => t + x);
const menor = t => [0, 2, 3, 5, 7, 8, 10, 12].map(x => t + x);
const exEscala = (nome, t, extra = {}) => ({ id: 'esc' + t, nome: 'Escala de ' + nome, desc: 'Uma oitava, na 1ª posição.', notas: maior(t), ...extra });
const exMenor = (nome, t, extra = {}) => ({ id: 'escm' + t, nome: `Escala de ${nome} menor`, desc: 'Menor natural, uma oitava. Sobe e desce.', notas: menor(t), ...extra });
const exArpejo = (nome, t, topo) => ({ id: 'arp' + t, nome: `Arpejo de ${nome} maior`, desc: 'Só as notas do acorde: 1ª, 3ª e 5ª da escala.', notas: [0, 4, 7, 12, 16, 19, 24].map(x => t + x).filter(m => m <= topo) });
// melodias para começar: a mesma música em cada instrumento, na oitava que cabe na 1ª posição
const MELODIAS = [
  { id: 'mel1', nome: 'Brilha, brilha, estrelinha', desc: 'A primeira música de muitos alunos de cordas: notas repetidas, sem pressa.',
    notas: [69, 69, 76, 76, 78, 78, 76, 74, 74, 73, 73, 71, 71, 69] },
  { id: 'mel2', nome: 'Ode à alegria', desc: 'Beethoven. Notas vizinhas, quase sem saltos.',
    notas: [66, 66, 67, 69, 69, 67, 66, 64, 62, 62, 64, 66, 66, 64, 64] },
  { id: 'mel3', nome: 'Parabéns a você', desc: 'Tem saltos maiores e troca de corda.',
    notas: [62, 62, 64, 62, 67, 66, 62, 62, 64, 62, 69, 67, 62, 62, 74, 71, 67, 66, 64, 72, 72, 71, 67, 69, 67] },
];
function melodiasDe(ins) {
  const topo = ins.cordas[3] + ins.dedos.length - 1;
  return MELODIAS.map(m => {
    const d = [0, -12, -24, -36].find(d => Math.min(...m.notas) + d >= ins.cordas[0] && Math.max(...m.notas) + d <= topo);
    return d === undefined ? null : { ...m, notas: m.notas.map(n => n + d), melodia: true };
  }).filter(Boolean);
}

function exerciciosDe(k) {
  const soltas = { id: 'soltas', nome: 'Cordas soltas', desc: 'Arco reto e corda afinada, antes de pôr os dedos.', offs: [0] };
  if (k === 'violino' || k === 'viola') {
    const escalas = k === 'violino'
      ? [exEscala('Sol maior', 55), exEscala('Ré maior', 62), exEscala('Lá maior', 69), exEscala('Dó maior', 60),
        exEscala('Fá maior', 65, { bemois: true }), exEscala('Si♭ maior', 58, { bemois: true }),
        { id: 'esc55x2', nome: 'Sol maior em duas oitavas', desc: 'Da corda Sol solta até o Sol da corda Mi, passando pelas quatro cordas.', notas: [...maior(55), ...maior(67).slice(1)] },
        exMenor('Lá', 69), exMenor('Mi', 64), exMenor('Ré', 62, { bemois: true }),
        exArpejo('Sol', 55, 83), exArpejo('Ré', 62, 83), exArpejo('Lá', 57, 83)]
      : [exEscala('Dó maior', 48), exEscala('Sol maior', 55), exEscala('Ré maior', 62),
        exEscala('Fá maior', 53, { bemois: true }), exEscala('Si♭ maior', 58, { bemois: true }),
        { id: 'esc48x2', nome: 'Dó maior em duas oitavas', desc: 'Da corda Dó solta até o Dó da corda Lá, passando pelas quatro cordas.', notas: [...maior(48), ...maior(60).slice(1)] },
        exMenor('Ré', 50, { bemois: true }), exMenor('Lá', 57), exMenor('Sol', 55, { bemois: true }),
        exArpejo('Dó', 48, 76), exArpejo('Sol', 55, 76), exArpejo('Ré', 50, 76)];
    return [
      soltas,
      { id: 'd1', nome: '1º dedo', desc: 'Corda solta e 1º dedo, um tom acima.', offs: [0, 2] },
      { id: 'd2alto', nome: '2º dedo alto', desc: 'Padrão de Ré maior: 2º dedo longe do 1º e colado no 3º.', offs: [0, 2, 4, 5] },
      { id: 'd2baixo', nome: '2º dedo baixo', desc: 'Padrão de Sol maior (Dó e Fá naturais): 2º dedo colado no 1º.', offs: [0, 2, 3, 5] },
      { id: 'd2ambos', nome: '2º dedo alto e baixo', desc: 'As duas posições do 2º dedo, sorteadas, nas cordas Ré e Lá.', offs: [2, 3, 4], cordas: [1, 2], aleatorio: true },
      { id: 'd1baixo', nome: '1º dedo baixo', desc: 'Padrão dos bemóis: 1º dedo colado na pestana.', offs: [0, 1, 3, 5], bemois: true },
      { id: 'd3alto', nome: '3º dedo alto', desc: '3º dedo meio tom acima, colado no lugar do 4º.', offs: [0, 2, 4, 6] },
      { id: 'd4', nome: '4º dedo', desc: 'O 4º dedo tem que soar igual à corda solta de cima.', offs: [0, 5, 7], cordas: [0, 1, 2] },
      ...escalas,
      ...melodiasDe(INSTRUMENTOS[k]),
      { id: 'tudo', nome: 'Tudo misturado', desc: 'Qualquer dedo, em qualquer corda, sorteado.', offs: [0, 1, 2, 3, 4, 5, 6, 7], aleatorio: true },
    ];
  }
  if (k === 'violoncelo') return [
    soltas,
    { id: 'fechada', nome: 'Posição fechada', desc: 'Dedos 1, 2, 3 e 4, cada um meio tom acima do outro.', offs: [0, 2, 3, 4, 5] },
    { id: 'recuo', nome: '1º dedo recuado', desc: 'Extensão para trás: o 1º dedo recua meio tom.', offs: [0, 1, 3, 5], bemois: true },
    { id: 'estendido', nome: '4º dedo estendido', desc: 'O 4º dedo abre meio tom além da posição.', offs: [0, 5, 6] },
    exEscala('Dó maior', 36), exEscala('Sol maior', 43), exEscala('Ré maior', 50),
    ...melodiasDe(INSTRUMENTOS.violoncelo),
    { id: 'tudo', nome: 'Tudo misturado', desc: 'Qualquer dedo, em qualquer corda, sorteado.', offs: [0, 1, 2, 3, 4, 5, 6], aleatorio: true },
  ];
  return [
    soltas,
    { id: 'pos1', nome: '1ª posição', desc: 'Dedos 1, 2 e 4, cada um meio tom acima do outro.', offs: [0, 2, 3, 4] },
    { id: 'meia', nome: 'Meia posição', desc: 'O 1º dedo colado na pestana.', offs: [0, 1], bemois: true },
    exEscala('Sol maior', 31), exEscala('Fá maior', 29, { bemois: true }),
    ...melodiasDe(INSTRUMENTOS.contrabaixo),
    { id: 'tudo', nome: 'Tudo misturado', desc: 'Qualquer dedo, em qualquer corda, sorteado.', offs: [0, 1, 2, 3, 4], aleatorio: true },
  ];
}

// ---------- Opções do treino ----------
const tOp = Object.assign({ ex: {}, ordem: 'sobe', rigor: 'normal' }, loja.ler('treino', {}));
const salvarTreino = () => loja.gravar('treino', tOp);
const exAtual = () => { const l = exerciciosDe(op.inst); return l.find(e => e.id === tOp.ex[op.inst]) || l[0]; };
const chaveTreino = ex => `dedos|${op.inst}|${ex.id}|${tOp.rigor}`;

function renderTreino() {
  $('tInstrumentos').innerHTML = Object.entries(INSTRUMENTOS).map(([k, i]) =>
    `<button class="inst${k === op.inst ? ' ativo' : ''}" data-inst="${k}"><b>${i.nome}</b><small>${i.cordas.map(m => NOMES[m % 12]).join(' ')}</small></button>`).join('');
  const recs = loja.ler('recordes', {}), atual = exAtual();
  $('tExercicios').innerHTML = exerciciosDe(op.inst).map(e => {
    const r = recs[chaveTreino(e)];
    return `<button class="modo${e.id === atual.id ? ' ativo' : ''}" data-ex="${e.id}"><b>${e.nome}${r ? ` <em class="est">${estrelasTxt(r.estrelas)}</em>` : ''}</b><span>${e.desc}</span></button>`;
  }).join('');
  document.querySelectorAll('#tOrdem .inst').forEach(b => b.classList.toggle('ativo', b.dataset.ordem === tOp.ordem));
  document.querySelectorAll('#tRigor .inst').forEach(b => b.classList.toggle('ativo', b.dataset.rigor === tOp.rigor));
  $('tRigorDesc').textContent = RIGOR[tOp.rigor].desc;
  $('tOrdemNota').hidden = !atual.aleatorio && !atual.melodia;
  $('tOrdemNota').textContent = atual.melodia ? 'Numa melodia, as notas vão na ordem da música.' : 'Este exercício é sempre sorteado.';
}

$('tInstrumentos').addEventListener('click', e => {
  const b = e.target.closest('[data-inst]'); if (!b) return;
  op.inst = b.dataset.inst; salvarOpcoes(); pararTreino(); renderTreino(); renderMenu();
});
$('tExercicios').addEventListener('click', e => {
  const b = e.target.closest('[data-ex]'); if (!b) return;
  tOp.ex[op.inst] = b.dataset.ex; salvarTreino(); pararTreino(); renderTreino();
});
$('tOrdem').addEventListener('click', e => {
  const b = e.target.closest('[data-ordem]'); if (!b) return;
  tOp.ordem = b.dataset.ordem; salvarTreino(); pararTreino(); renderTreino();
});
$('tRigor').addEventListener('click', e => {
  const b = e.target.closest('[data-rigor]'); if (!b) return;
  tOp.rigor = b.dataset.rigor; salvarTreino(); pararTreino(); renderTreino();
});

// ---------- Alvos ----------
function alvoDe(m, corda, ins, ex) {
  const off = m - ins.cordas[corda];
  const nomes = ex.bemois ? NOMES_BEMOL : NOMES;
  return { m, corda, off, nome: nomes[((m % 12) + 12) % 12], oitava: Math.floor(m / 12) - 1,
    rotulo: ROTULOS[familia(op.inst)][off] ?? 'fora da 1ª posição', dedo: off === 0 ? 0 : ins.dedos[off] ?? '↑' };
}

function montarAlvos(ex) {
  const ins = inst();
  const base = ex.notas
    ? ex.notas.map(m => alvoDe(m, dedilhar(m, ins).corda, ins, ex))
    : (ex.cordas || [0, 1, 2, 3]).flatMap(c => ex.offs.map(o => alvoDe(ins.cordas[c] + o, c, ins, ex)));
  if (ex.melodia) return base;
  if (tOp.ordem === 'sorteada' || ex.aleatorio) {
    const out = [];
    while (out.length < 16) {
      const a = base[Math.floor(Math.random() * base.length)];
      if (!out.length || out[out.length - 1].m !== a.m || base.length === 1) out.push(a);
    }
    return out;
  }
  return [...base, ...base.slice(0, -1).reverse()];      // sobe e desce
}

// ---------- Execução ----------
const T = { ativo: false, ex: null, alvos: [], i: 0, resultados: [], A: null, feito: false, silencioAte: 0, ultimo: 0, det: null, quadro: 0 };

$('tComecar').addEventListener('click', comecarTreino);
async function comecarTreino() {
  obterAudio();
  pararTesteMic();
  faixaMicrofone(inst().cordas);
  if (!await ligarMicrofone()) {
    $('tAviso').textContent = 'Não foi possível usar o microfone. Permita o acesso no navegador e tente de novo.';
    return;
  }
  const ex = exAtual();
  Object.assign(T, { ativo: true, ex, alvos: montarAlvos(ex), i: -1, resultados: [], ultimo: performance.now() });
  $('tInicio').hidden = true; $('tRelatorio').hidden = true; $('tAtivo').hidden = false;
  $('tNome').textContent = `${ex.nome} · ${RIGOR[tOp.rigor].nome.toLowerCase()}`;
  proximoAlvo();
  const id = ++T.quadro;
  requestAnimationFrame(() => passoTreino(id));
}

function pararTreino() {
  if (!T.ativo && $('tAtivo').hidden) return;
  T.ativo = false; T.quadro++;
  desligarMicrofone();
  $('tAtivo').hidden = true; $('tRelatorio').hidden = true; $('tInicio').hidden = false;
}
$('tParar').addEventListener('click', () => { if (T.resultados.length) terminarTreino(); else pararTreino(); });

function proximoAlvo() {
  T.i++;
  if (T.i >= T.alvos.length) { terminarTreino(); return; }
  T.A = { inicio: null, vistas: 0, amostras: [], dentro: [], segurando: 0, fora: 0, silencio: 0 };
  T.feito = false;
  T.silencioAte = performance.now() + 250;     // não conta o resto da nota anterior
  const a = T.alvos[T.i];
  $('tProg').textContent = `${T.i + 1} de ${T.alvos.length}`;
  $('tCorda').textContent = `corda ${NOMES[inst().cordas[a.corda] % 12]}`;
  $('tNota').innerHTML = `${a.nome.replace(/([♯♭]+)/, '<span class="acid">$1</span>')}<small>${a.oitava}</small>`;
  $('tDedo').textContent = a.rotulo;
  $('tLeitura').textContent = 'Toque a nota e segure.';
  $('tLeitura').className = 't-leitura';
  renderHistorico();
}

$('tOuvir').addEventListener('click', () => {
  const a = T.alvos[T.i]; if (!a || !T.ativo) return;
  tocarCorda(a.m, null, 1.2, 0.09);
  T.silencioAte = performance.now() + 1500;    // o microfone não conta a nota de exemplo
  if (T.A) { T.A.segurando = 0; T.A.ouviu = true; }
});
$('tPular').addEventListener('click', () => { if (T.ativo && !T.feito) concluirAlvo(false); });

const mediana = v => { if (!v.length) return null; const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const centsAlvo = (midi, alvo) => {
  let d = (midi - alvo.m) * 100;
  if (inst().oitavaLivre) d -= 1200 * Math.round(d / 1200);     // graves: o microfone às vezes erra a oitava
  return d;
};

function passoTreino(id) {
  if (!T.ativo || id !== T.quadro) return;
  requestAnimationFrame(() => passoTreino(id));
  const agora = performance.now(), dt = Math.min(0.1, (agora - T.ultimo) / 1000);
  T.ultimo = agora;
  const d = lerMicrofone();
  T.det = agora < T.silencioAte ? null : d;
  const alvo = T.alvos[T.i], A = T.A;
  if (alvo && A && !T.feito) {
    const rig = RIGOR[tOp.rigor];
    if (T.det) {
      const dif = centsAlvo(T.det.midi, alvo);
      if (A.inicio === null) A.inicio = agora;
      A.silencio = 0;
      // colocação: as primeiras leituras perto do alvo (até 1,5 semitom), sem o ataque do arco
      if (Math.abs(dif) <= 150 && A.amostras.length < 8) { if (++A.vistas > 3) A.amostras.push(dif); }
      if (Math.abs(dif) <= rig.tol) { A.segurando += dt; A.fora = 0; A.dentro.push(dif); }
      else { A.fora += dt; if (A.fora > 0.15) A.segurando = Math.max(0, A.segurando - dt * 2); }
      if (A.segurando >= rig.segura) concluirAlvo(true);
    } else if (agora >= T.silencioAte) {
      A.silencio += dt;
      if (A.silencio > 0.25) A.segurando = 0;    // tem que ser uma nota contínua
    }
  }
  desenharTreino();
}

function concluirAlvo(acertou) {
  const a = T.alvos[T.i], A = T.A, rig = RIGOR[tOp.rigor];
  const colocacao = mediana(A.amostras);
  const r = { ...a, acertou, colocacao, final: mediana(A.dentro.slice(-20)), tempo: A.inicio ? (performance.now() - A.inicio) / 1000 : null,
    primeira: acertou && colocacao !== null && Math.abs(colocacao) <= rig.tol && !A.ouviu };
  T.resultados.push(r);
  T.feito = true;
  const el = $('tLeitura');
  if (acertou) {
    el.textContent = r.primeira ? 'Certo de primeira!' : colocacao !== null ? `Certo. O dedo caiu ${fmtCents(colocacao)} e você corrigiu.` : 'Certo.';
    el.className = 't-leitura ' + (r.primeira ? 'ok' : 'quase');
    somClique(true);
  } else { el.textContent = 'Pulada.'; el.className = 't-leitura'; }
  renderHistorico();
  setTimeout(() => { if (T.ativo && T.feito) proximoAlvo(); }, 700);
}

const fmtCents = c => `${c >= 0 ? '+' : '−'}${Math.abs(Math.round(c))}¢`;

function renderHistorico() {
  $('tHistorico').innerHTML = T.alvos.map((a, i) => {
    const r = T.resultados[i];
    const cls = i === T.i && !T.feito ? 'atual' : !r ? '' : !r.acertou ? 'pulou' : r.primeira ? 'ok' : 'quase';
    return `<li class="${cls}" title="${a.nome} · ${a.rotulo}">${a.nome}</li>`;
  }).join('');
}

// ---------- Desenho: braço, afinador e barra ----------
function desenharTreino() {
  const alvo = T.alvos[T.i], A = T.A, rig = RIGOR[tOp.rigor];
  let dif = null;
  if (T.det && alvo) dif = centsAlvo(T.det.midi, alvo);

  // afinador: −50 a +50 cents, com a faixa aceita
  $('tFaixa').style.left = `${50 - rig.tol}%`; $('tFaixa').style.width = `${rig.tol * 2}%`;
  const agulha = $('tAgulha');
  agulha.hidden = dif === null;
  if (dif !== null) {
    agulha.style.left = `${50 + Math.max(-50, Math.min(50, dif))}%`;
    agulha.classList.toggle('ok', Math.abs(dif) <= rig.tol);
  }
  $('tSegura').style.width = `${Math.min(100, (A?.segurando || 0) / rig.segura * 100)}%`;

  if (!T.feito && alvo) {
    const el = $('tLeitura');
    if (dif === null) { if (A?.inicio !== null && A?.silencio > 0.25) { el.textContent = 'Segure a nota sem parar o arco.'; el.className = 't-leitura'; } }
    else if (Math.abs(dif) > 50) {
      const ouvida = NOMES[((Math.round(T.det.midi) % 12) + 12) % 12];
      el.textContent = `Você tocou ${ouvida}. ${dif > 0 ? 'Está alto: recue o dedo, para o lado da pestana.' : 'Está baixo: avance o dedo, para o lado do cavalete.'}`;
      el.className = 't-leitura erro';
    } else if (Math.abs(dif) <= rig.tol) { el.textContent = `${fmtCents(dif)} · afinado, segure…`; el.className = 't-leitura ok'; }
    else if (alvo.off === 0) { el.textContent = `${fmtCents(dif)} · ${dif > 0 ? 'corda alta: afrouxe um pouco' : 'corda baixa: aperte um pouco'} no microafinador.`; el.className = 't-leitura quase'; }
    else { el.textContent = `${fmtCents(dif)} · ${dif > 0 ? 'um pouco alto: recue o dedo' : 'um pouco baixo: avance o dedo'}`; el.className = 't-leitura quase'; }
  }
  desenharBraco(dif);
}

function desenharBraco(dif) {
  const c = $('tBraco'), ctx = c.getContext('2d'), dpr = devicePixelRatio || 1;
  const W = c.clientWidth, H = c.clientHeight;
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const ins = inst(), alvo = T.alvos[T.i], rig = RIGOR[tOp.rigor];
  const topo = 52, base = H - 10, maxOff = ins.dedos.length - 0.5;
  const K = (base - topo) / (1 - 2 ** (-maxOff / 12));
  const Yo = o => topo + K * (1 - 2 ** (-o / 12));                 // distância real das notas no braço
  const posY = o => o <= 0.05 ? topo - 20 : Yo(o - 0.3);            // o dedo fica logo antes do ponto da nota
  const xs = i => W * (0.2 + pistaDe(ins, i) * 0.2);

  // espelho de ébano, um pouco mais largo embaixo
  ctx.fillStyle = '#1f1b16';
  ctx.beginPath(); ctx.moveTo(W * 0.1, topo); ctx.lineTo(W * 0.9, topo); ctx.lineTo(W * 0.95, H); ctx.lineTo(W * 0.05, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dfcc'; ctx.fillRect(W * 0.08, topo - 6, W * 0.84, 6);   // pestana
  // marcas de meio em meio tom
  ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 1;
  for (let o = 1; o <= Math.floor(maxOff); o++) { const y = Math.round(Yo(o)) + 0.5; ctx.beginPath(); ctx.moveTo(W * 0.1, y); ctx.lineTo(W * 0.9, y); ctx.stroke(); }
  // cordas
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = alvo && alvo.corda === i ? '#e8dfcc' : '#9d9383';
    ctx.lineWidth = 3 - i * 0.5;
    ctx.beginPath(); ctx.moveTo(xs(i), topo); ctx.lineTo(xs(i), H); ctx.stroke();
    ctx.fillStyle = '#1d1915'; ctx.font = `600 14px ${SERIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(NOMES[ins.cordas[i] % 12], xs(i), 12);
  }
  // lugares do exercício (círculos vazios)
  const vistos = new Set();
  for (const a of T.alvos) {
    const k = a.corda + ':' + a.off; if (vistos.has(k)) continue; vistos.add(k);
    ctx.strokeStyle = a.off === 0 ? '#5f574c' : '#6b6152'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(xs(a.corda), posY(a.off), 9, 0, Math.PI * 2); ctx.stroke();
  }
  // alvo
  if (alvo) {
    const x = xs(alvo.corda), y = posY(alvo.off);
    ctx.fillStyle = '#722434';
    ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3ede1'; ctx.font = `700 15px ${SERIF}`;
    ctx.fillText(String(alvo.dedo), x, y + 1);
  }
  // onde o seu dedo está agora (pela nota ouvida, na corda do alvo)
  if (alvo && dif !== null && Math.abs(dif) <= 250) {
    const o = alvo.off + dif / 100;
    if (o > -0.6 && o < maxOff) {
      const x = xs(alvo.corda), y = o <= 0.05 && alvo.off === 0 ? posY(0) + dif / 100 * 20 : posY(Math.max(0.06, o));
      ctx.strokeStyle = Math.abs(dif) <= rig.tol ? '#93b98a' : '#d9a441'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 22, y); ctx.lineTo(x + 22, y); ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }
}

// ---------- Relatório ----------
function terminarTreino() {
  T.ativo = false; T.quadro++;
  desligarMicrofone();
  const R = T.resultados, rig = RIGOR[tOp.rigor];
  const n = R.length || 1;
  const primeiras = R.filter(r => r.primeira).length, acertos = R.filter(r => r.acertou).length;
  const comColoc = R.filter(r => r.colocacao !== null);
  const desvio = comColoc.length ? comColoc.reduce((s, r) => s + Math.abs(r.colocacao), 0) / comColoc.length : null;
  const tempos = R.filter(r => r.acertou && r.tempo).map(r => r.tempo);
  const pct = primeiras / n;
  const estrelas = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;

  const recs = loja.ler('recordes', {}), k = chaveTreino(T.ex);
  const novo = R.length === T.alvos.length && (!recs[k] || estrelas > recs[k].estrelas);
  if (novo) { recs[k] = { estrelas, pontos: Math.round(pct * 100) }; loja.gravar('recordes', recs); }

  // por dedo: média com sinal (tendência) e quantos caíram certo de primeira
  const grupos = {};
  for (const r of comColoc) (grupos[r.rotulo] = grupos[r.rotulo] || []).push(r);
  const ordemRot = ROTULOS[familia(op.inst)];
  const linhas = Object.entries(grupos).sort((a, b) => ordemRot.indexOf(a[0]) - ordemRot.indexOf(b[0])).map(([rot, rs]) => {
    const media = rs.reduce((s, r) => s + r.colocacao, 0) / rs.length;
    const abs = rs.reduce((s, r) => s + Math.abs(r.colocacao), 0) / rs.length;
    const prim = rs.filter(r => r.primeira).length;
    const lim = Math.max(8, rig.tol * 0.6);
    let tend = 'no lugar';
    if (Math.abs(media) >= lim) tend = media > 0 ? `cai alto (${fmtCents(media)})` : `cai baixo (${fmtCents(media)})`;
    else if (abs > rig.tol) tend = 'instável';
    return { rot, n: rs.length, media, abs, prim, tend };
  });

  const dicas = [];
  for (const l of linhas) {
    if (l.tend.startsWith('cai alto')) dicas.push(l.rot === 'corda solta'
      ? `As cordas soltas estão ${fmtCents(l.media)} altas: afine o instrumento antes.`
      : `O ${l.rot} cai em média ${fmtCents(l.media)}: o dedo está um pouco à frente. Recue em direção à pestana.`
        + (l.rot === '2º dedo baixo' ? ' Encoste o 2º dedo no 1º.' : ''));
    else if (l.tend.startsWith('cai baixo')) dicas.push(l.rot === 'corda solta'
      ? `As cordas soltas estão ${fmtCents(l.media)} baixas: afine o instrumento antes.`
      : `O ${l.rot} cai em média ${fmtCents(l.media)}: o dedo está um pouco atrás. Avance em direção ao cavalete.`
        + (l.rot === '2º dedo alto' ? ' Encoste o 2º dedo no 3º.' : ''));
    else if (l.tend === 'instável') dicas.push(`O ${l.rot} cai cada vez num lugar (desvio médio de ${Math.round(l.abs)}¢). Repita devagar, olhando a marca no braço.`);
  }
  const piores = comColoc.filter(r => Math.abs(r.colocacao) > rig.tol).sort((a, b) => Math.abs(b.colocacao) - Math.abs(a.colocacao)).slice(0, 3);
  if (!dicas.length) dicas.push(estrelas === 3 ? 'Todos os dedos estão caindo no lugar. Tente o rigor mais exigente.' : 'Nenhum dedo com tendência clara. Repita o exercício para firmar a mão.');

  $('tRelatorio').innerHTML = `
    <div class="estrelas">${[0, 1, 2].map(i => `<span class="${i < estrelas ? '' : 'apagada'}">★</span>`).join('')}</div>
    <h2 class="rel-titulo">${estrelas === 3 ? 'A mão já sabe o caminho' : estrelas === 2 ? 'Quase lá' : estrelas === 1 ? 'Bom começo' : 'Vamos devagar'}</h2>
    <p class="rel-sub">${T.ex.nome} · rigor ${rig.nome.toLowerCase()} (±${rig.tol}¢)${novo && estrelas ? ' · novo recorde' : ''}</p>
    <div class="numeros">
      <div><b>${primeiras}/${R.length}</b><small>certas de primeira</small></div>
      <div><b>${desvio === null ? '–' : Math.round(desvio) + '¢'}</b><small>desvio médio do dedo</small></div>
      <div><b>${tempos.length ? (tempos.reduce((a, b) => a + b, 0) / tempos.length).toFixed(1) + ' s' : '–'}</b><small>tempo por nota</small></div>
    </div>
    <table class="rel-tabela">
      <thead><tr><th>Dedo</th><th>Notas</th><th>De primeira</th><th>Onde cai</th></tr></thead>
      <tbody>${linhas.map(l => `<tr><td>${l.rot}</td><td>${l.n}</td><td>${l.prim} de ${l.n}</td><td class="${l.tend === 'no lugar' ? 'ok' : 'alerta'}">${l.tend}</td></tr>`).join('')}</tbody>
    </table>
    <h3>O que treinar</h3>
    <ul class="rel-dicas">${dicas.map(d => `<li>${d}</li>`).join('')}</ul>
    ${piores.length ? `<p class="rel-sub">Notas mais longe do lugar: ${piores.map(r => `${r.nome} na corda ${NOMES[inst().cordas[r.corda] % 12]} (${fmtCents(r.colocacao)})`).join(', ')}.</p>` : ''}
    ${R.length - acertos ? `<p class="rel-sub">${R.length - acertos} nota(s) pulada(s).</p>` : ''}
    <button id="tDeNovo" class="principal">Repetir o exercício</button>
    <button id="tVoltarEx" class="link">Escolher outro exercício</button>`;
  $('tDeNovo').addEventListener('click', comecarTreino);
  $('tVoltarEx').addEventListener('click', pararTreino);
  $('tAtivo').hidden = true; $('tRelatorio').hidden = false; $('tInicio').hidden = true;
  renderTreino();
  if (typeof aoTerminarTreino === 'function') aoTerminarTreino(T.ex, R.length === T.alvos.length ? estrelas : 0);
}

// ---------- Abas ----------
const PAINEIS = { '#hinos': 'painelHinos', '#classicas': 'painelHinos', '#aprender': 'painelAprender', '#dedos': 'painelDedos' };
function rota() {
  const aba = PAINEIS[location.hash] ? location.hash : '#hinos';
  for (const id of new Set(Object.values(PAINEIS))) $(id).hidden = id !== PAINEIS[aba];
  document.querySelectorAll('.abas a').forEach(a => a.classList.toggle('ativa', a.getAttribute('href') === aba));
  if (aba !== '#dedos') pararTreino();
  if (PAINEIS[aba] !== 'painelHinos') pararTesteMic();
  else { $('tituloIndice').textContent = aba === '#classicas' ? 'Clássicas' : 'Índice'; $('busca').value = ''; renderLista(); }
  if (aba === '#dedos') renderTreino();
  if (aba === '#aprender') renderAprender();
}
addEventListener('hashchange', rota);
rota();
