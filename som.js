// Som: órgão sintetizado (introdução e acompanhamento), timbre de corda (melodia ao acertar),
// cliques de contagem e leitura da nota tocada pelo microfone.

let audio = null, saidaOrgao = null, saidaCorda = null;
const nosAtivos = new Set();

function obterAudio() {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended' && !(audio instanceof OfflineAudioContext)) audio.resume();
  if (!saidaOrgao) {
    // um pouco de "sala": eco curto e suave
    const atraso = audio.createDelay(), volta = audio.createGain(), filtro = audio.createBiquadFilter();
    atraso.delayTime.value = 0.09; volta.gain.value = 0.22; filtro.type = 'lowpass'; filtro.frequency.value = 2200;
    saidaOrgao = audio.createGain();
    saidaOrgao.gain.value = volumeOrgao;
    saidaOrgao.connect(audio.destination);
    saidaOrgao.connect(atraso); atraso.connect(filtro).connect(volta).connect(atraso);
    volta.connect(audio.destination);
    saidaCorda = audio.createGain(); saidaCorda.gain.value = 0.9; saidaCorda.connect(audio.destination);
  }
  return audio;
}
let volumeOrgao = 0.8;
function mudarVolumeOrgao(v) { volumeOrgao = v; if (saidaOrgao) saidaOrgao.gain.value = v; }

function silenciar() {
  for (const o of nosAtivos) { try { o.stop(); } catch {} }
  nosAtivos.clear();
}
const freqMidi = midi => 440 * 2 ** ((midi - 69) / 12);
function guardar(o) { nosAtivos.add(o); o.onended = () => nosAtivos.delete(o); }

const HARM_ORGAO = [[1, 1, 0], [2, 0.45, 1.5], [3, 0.18, 0], [4, 0.12, -1], [6, 0.05, 0]];   // harmônico, volume, desafinação
const ondaOrgao = new WeakMap();
// órgão: registros de 8' e 4' (fundamental, oitava e alguns harmônicos), ataque e saída suaves
function tocarOrgao(midi, quando, dur, vol = 0.05) {
  obterAudio();
  quando = Math.max(quando ?? audio.currentTime, audio.currentTime);
  const f = freqMidi(midi), g = audio.createGain();
  g.connect(saidaOrgao);
  g.gain.setValueAtTime(0, quando);
  g.gain.linearRampToValueAtTime(vol, quando + 0.03);
  g.gain.setValueAtTime(vol, quando + Math.max(0.04, dur - 0.05));
  g.gain.linearRampToValueAtTime(0, quando + dur + 0.12);
  if (audio instanceof OfflineAudioContext) {
    // gravando (vídeo): os mesmos harmônicos num oscilador só, para o som de um hino inteiro sair rápido
    if (!ondaOrgao.has(audio)) {
      const re = new Float32Array(7), im = new Float32Array(7);
      for (const [h, a] of HARM_ORGAO) im[h] = a;
      ondaOrgao.set(audio, audio.createPeriodicWave(re, im, { disableNormalization: true }));
    }
    const o = audio.createOscillator();
    o.setPeriodicWave(ondaOrgao.get(audio)); o.frequency.value = f;
    o.connect(g); o.start(quando); o.stop(quando + dur + 0.2);
    return;
  }
  for (const [h, a, dt] of HARM_ORGAO) {
    const o = audio.createOscillator(), ga = audio.createGain();
    o.frequency.value = f * h; o.detune.value = dt; ga.gain.value = a;
    o.connect(ga).connect(g);
    o.start(quando); o.stop(quando + dur + 0.2);
    guardar(o);
  }
}

// corda: dente de serra filtrado com vibrato, ataque de arco
function tocarCorda(midi, quando, dur, vol = 0.09) {
  obterAudio();
  quando = Math.max(quando ?? audio.currentTime, audio.currentTime);
  const f = freqMidi(midi);
  const o = audio.createOscillator(), o2 = audio.createOscillator(), filtro = audio.createBiquadFilter(), g = audio.createGain();
  const lfo = audio.createOscillator(), lfoG = audio.createGain();
  o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f; o2.detune.value = 6;
  lfo.frequency.value = 5.5; lfoG.gain.value = f * 0.004;
  lfo.connect(lfoG); lfoG.connect(o.frequency); lfoG.connect(o2.frequency);
  filtro.type = 'lowpass'; filtro.frequency.value = Math.min(6000, f * 5); filtro.Q.value = 0.8;
  g.gain.setValueAtTime(0, quando);
  g.gain.linearRampToValueAtTime(vol, quando + 0.06);
  g.gain.setValueAtTime(vol * 0.85, quando + Math.max(0.07, dur - 0.06));
  g.gain.linearRampToValueAtTime(0, quando + dur + 0.15);
  o.connect(filtro); o2.connect(filtro); filtro.connect(g).connect(saidaCorda);
  for (const x of [o, o2, lfo]) { x.start(quando); x.stop(quando + dur + 0.2); guardar(x); }
}

function somClique(forte, quando) {
  obterAudio();
  quando = Math.max(quando ?? audio.currentTime, audio.currentTime);
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = forte ? 1500 : 1000;
  g.gain.setValueAtTime(0.3, quando);
  g.gain.exponentialRampToValueAtTime(0.0001, quando + 0.06);
  o.connect(g).connect(audio.destination);
  o.start(quando); o.stop(quando + 0.08);
  guardar(o);
}

// grava o som sem tocar (para o vídeo): agendar(0) agenda tudo a partir do instante 0 de um contexto offline
async function renderizarSom(duracao, agendar, taxa = 48000) {
  const salvo = [audio, saidaOrgao, saidaCorda];
  audio = new OfflineAudioContext(1, Math.ceil(duracao * taxa), taxa);
  saidaOrgao = saidaCorda = null;
  try {
    obterAudio();
    agendar(0);
    return await audio.startRendering();
  } finally {
    [audio, saidaOrgao, saidaCorda] = salvo;
    nosAtivos.clear();
  }
}

// atraso entre agendar um som e ele sair na caixa de som
const latenciaSaida = () => audio ? (audio.outputLatency || 0) + (audio.baseLatency || 0) : 0;

// ---------- Microfone ----------
// ruido: nível do fundo (silêncio), medido sem parar; nivel: volume atual; limiar: a partir de onde é nota
const mic = { ligado: false, stream: null, analisador: null, buf: null, ultimos: [], fMin: 50, fMax: 1500, ruido: 0.002, nivel: 0, limiar: 0.003 };

async function ligarMicrofone() {
  if (mic.ligado) return true;
  const a = obterAudio();
  try {
    mic.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch (err) {
    console.error(err);
    return false;
  }
  const fonte = a.createMediaStreamSource(mic.stream);
  mic.analisador = a.createAnalyser();
  mic.analisador.fftSize = 4096;
  fonte.connect(mic.analisador);
  mic.buf = new Float32Array(mic.analisador.fftSize);
  mic.ligado = true; mic.ultimos = []; mic.ruido = 0.002;
  return true;
}

function desligarMicrofone() {
  mic.stream?.getTracks().forEach(t => t.stop());
  Object.assign(mic, { ligado: false, stream: null, analisador: null });
}

function faixaMicrofone(cordas) {
  mic.fMin = freqMidi(cordas[0]) * 0.9;
  mic.fMax = freqMidi(cordas[cordas.length - 1] + 19);
}

// Nota tocada agora: { midi (com fração), forca } ou null. Usa a função de diferença normalizada (NSDF,
// método de McLeod), só nos atrasos que cabem na extensão do instrumento.
function lerMicrofone() {
  if (!mic.ligado) return null;
  mic.analisador.getFloatTimeDomainData(mic.buf);
  // volume e limiar automático: o ruído cai rápido para o mínimo e só sobe (devagar) quando não há nota
  // soando. Assim uma nota segurada por muito tempo não vira "ruído" e o microfone não fica surdo.
  let s = 0;
  for (let i = 0; i < mic.buf.length; i++) s += mic.buf[i] * mic.buf[i];
  mic.nivel = Math.sqrt(s / mic.buf.length);
  if (mic.nivel < mic.ruido) mic.ruido = mic.nivel;
  mic.limiar = Math.max(0.0004, mic.ruido * 3);
  const f = detectarFrequencia(mic.buf, audio.sampleRate, mic.fMin, mic.fMax, mic.limiar);
  if (!f) {
    mic.ruido += (mic.nivel - mic.ruido) * 0.0015;
    mic.ultimos = []; return null;
  }
  const m = 69 + 12 * Math.log2(f.freq / 440);
  mic.ultimos.push(m); if (mic.ultimos.length > 3) mic.ultimos.shift();
  const med = [...mic.ultimos].sort((a, b) => a - b)[Math.floor(mic.ultimos.length / 2)];
  return { midi: med, forca: f.rms };
}

function detectarFrequencia(buf, taxa, fMin, fMax, limiar = 0.008) {
  const fator = Math.max(1, Math.min(4, Math.floor(taxa / (fMax * 20))));
  const n = Math.floor(buf.length / fator), x = new Float32Array(n);
  let rms = 0;
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < fator; k++) s += buf[i * fator + k];
    x[i] = s / fator; rms += x[i] * x[i];
  }
  rms = Math.sqrt(rms / n);
  if (rms < limiar) return null;
  const tx = taxa / fator;
  const lagMin = Math.max(2, Math.floor(tx / fMax)), lagMax = Math.min(Math.floor(n / 2) - 2, Math.ceil(tx / fMin));
  const W = n - lagMax - 2;
  const nsdf = new Float32Array(lagMax + 2);
  for (let lag = lagMin - 1; lag <= lagMax + 1; lag++) {
    let ac = 0, en = 0;
    for (let j = 0; j < W; j++) { const a = x[j], b = x[j + lag]; ac += a * b; en += a * a + b * b; }
    nsdf[lag] = en ? 2 * ac / en : 0;
  }
  let maior = 0;
  const picos = [];
  for (let lag = lagMin; lag <= lagMax; lag++) {
    if (nsdf[lag] > 0 && nsdf[lag] >= nsdf[lag - 1] && nsdf[lag] > nsdf[lag + 1]) {
      picos.push(lag); maior = Math.max(maior, nsdf[lag]);
    }
  }
  if (maior < 0.7) return null;
  const pos = picos.find(l => nsdf[l] >= 0.9 * maior);
  const a = nsdf[pos - 1], b = nsdf[pos], c = nsdf[pos + 1], den = a - 2 * b + c;
  const ajuste = den ? 0.5 * (a - c) / den : 0;
  return { freq: tx / (pos + ajuste), rms };
}
