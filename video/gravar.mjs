// Grava os vídeos dos hinos: abre o modo vídeo do jogo no Chrome sem janela, tira os quadros um a um,
// gera o som e junta tudo num MP4 (1920×1080) com o ffmpeg. Junto de cada vídeo sai um .txt com
// título e descrição prontos para o YouTube.
//
// Uso:  node gravar.mjs <hinos> [opções]
//   hinos:  12 | 1-10 | c1-c6 (coros) | 1,5,12 | todos | k1-k8 (clássicas) | classicas
//   --inst violino|viola|violoncelo|contrabaixo   (padrão: violino)
//   --voz 0..3        soprano, contralto, tenor, baixo (padrão: a comum do instrumento)
//   --vel 50..100     velocidade em % (padrão: 100)
//   --estrofes 1|todas            (padrão: todas)
//   --pausa 0|1|2|compasso        pausa entre estrofes (padrão: 2 tempos)
//   --melodia corda|orgao|nenhuma (padrão: corda)
//   --fps 30|60       (padrão: 30)
//   --paralelo N      quantos vídeos ao mesmo tempo (padrão: 2)
//   --saida pasta     (padrão: ./saida)
//   --refazer         grava de novo mesmo se o vídeo já existir

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import ffmpeg from 'ffmpeg-static';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const pagina = pathToFileURL(path.join(aqui, '..', 'index.html')).href;
const CHROMES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
].filter(Boolean);

// ---------- Argumentos ----------
const args = process.argv.slice(2);
const opc = { inst: 'violino', vel: '100', estrofes: 'todas', pausa: '2', melodia: 'corda', fps: '30', paralelo: '2', saida: path.join(aqui, 'saida') };
const alvos = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--refazer') opc.refazer = true;
  else if (args[i].startsWith('--')) opc[args[i].slice(2)] = args[++i];
  else alvos.push(args[i]);
}
if (!alvos.length) {
  console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('//')).map(l => l.slice(3)).join('\n'));
  process.exit(1);
}

// lista de hinos do próprio jogo (hinario5.js)
const HINARIO5 = new Function(fs.readFileSync(path.join(aqui, '..', 'hinario5.js'), 'utf8') + '\nreturn HINARIO5;')();
const todos = HINARIO5.map(([t, n, titulo]) => ({ key: `${t}${n}`, t, n, titulo }));
// e as clássicas (classicas.js)
const CLASSICAS = new Function(fs.readFileSync(path.join(aqui, '..', 'classicas.js'), 'utf8') + '\nreturn CLASSICAS;')();
todos.push(...CLASSICAS.map((c, i) => ({ key: c.id, t: 'k', n: i + 1, titulo: c.titulo })));
function escolher(expr) {
  if (expr === 'todos') return todos.filter(h => h.t !== 'k');
  if (expr === 'classicas') return todos.filter(h => h.t === 'k');
  const saida = [];
  for (const parte of expr.split(',')) {
    const m = parte.trim().toLowerCase().match(/^([hck]?)(\d+)(?:-[hck]?(\d+))?$/);
    if (!m) throw new Error('Não entendi: ' + parte);
    const t = m[1] || 'h', a = Number(m[2]), b = Number(m[3] || m[2]);
    saida.push(...todos.filter(h => h.t === t && h.n >= a && h.n <= b));
  }
  return saida;
}
const fila = [...new Set(alvos.flatMap(escolher))];
if (!fila.length) { console.error('Nenhum hino na lista.'); process.exit(1); }

const nomeArquivo = (h, inst) => {
  const num = h.t === 'c' ? `Coro ${String(h.n).padStart(2, '0')}` : h.t === 'k' ? `Classica ${String(h.n).padStart(2, '0')}` : `Hino ${String(h.n).padStart(3, '0')}`;
  return `${num} - ${h.titulo.replace(/[\\/:*?"<>|]/g, '').replace(/\.+$/, '').trim()} - ${inst}`;
};
const pasta = path.join(opc.saida, opc.inst);
fs.mkdirSync(pasta, { recursive: true });

// ---------- Gravação de um hino ----------
async function gravar(browser, h) {
  const base = path.join(pasta, nomeArquivo(h, opc.inst));
  if (!opc.refazer && fs.existsSync(base + '.mp4')) return 'já existe';
  const q = new URLSearchParams({ video: h.key, inst: opc.inst, vel: opc.vel, estrofes: opc.estrofes, pausa: opc.pausa, melodia: opc.melodia, fps: opc.fps });
  if (opc.voz !== undefined) q.set('voz', opc.voz);
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.error(`  [${h.key}] erro na página:`, e.message));
    await page.goto(`${pagina}?${q}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.video && (window.video.pronto || window.video.erro), { timeout: 60000 });
    const erro = await page.evaluate(() => window.video.erro);
    if (erro) throw new Error(erro);
    const info = await page.evaluate(() => window.video.info);

    // som
    let t = Date.now();
    const tam = await page.evaluate(() => window.video.gerarSom());
    const tSom = Math.round((Date.now() - t) / 1000);
    const wav = base + '.wav', partes = [];
    for (let i = 0; i < tam; i += 4 << 20) partes.push(Buffer.from(await page.evaluate((a, b) => window.video.pedacoSom(a, b), i, 4 << 20), 'base64'));
    fs.writeFileSync(wav, Buffer.concat(partes));

    // imagem: os quadros vão direto para o ffmpeg
    const temp = base + '.parcial.mp4';
    const ff = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-',
      '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
      '-shortest', '-movflags', '+faststart', '-f', 'mp4', temp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fim = new Promise((ok, falha) => ff.on('close', c => c === 0 ? ok() : falha(new Error('ffmpeg saiu com código ' + c))));
    const LOTE = 15;
    for (let i = 0; i < info.quadros; i += LOTE) {
      const quadros = await page.evaluate((a, n) => window.video.quadros(a, n), i, LOTE);
      for (const b64 of quadros) if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await fim;
    fs.renameSync(temp, base + '.mp4');
    fs.unlinkSync(wav);
    fs.writeFileSync(base + '.txt', descricao(info));
    return `${Math.round(info.duracao)}s de vídeo, ${info.estrofes} estrofe(s), som em ${tSom}s`;
  } finally {
    await page.close();
  }
}

function descricao(i) {
  if (i.classica) return `TÍTULO:\n${`${i.titulo} (${i.rotulo}) | ${i.instrumento} - notas e dedos`.slice(0, 100)}\n\nDESCRIÇÃO:\n` +
`"${i.titulo}", de ${i.rotulo} — ${i.obra} —, com as notas e os dedos para ${i.instrumento.toLowerCase()}, na 1ª posição.

É o tema principal, numa versão simplificada para estudar. As notas descem pelas quatro cordas. Cada uma mostra o dedo (0 = corda solta, 1 a 4 = dedos, ↑ = fora da 1ª posição) e o nome da nota. O órgão faz os acordes.

Andamento: ${i.figura} = ${i.andamento} · Compasso ${i.compassos.join(', ')}

Toque junto no jogo Trilha das Cordas, com o microfone ou o teclado:
https://orander.github.io/trilha-das-cordas/#classicas

#${i.instrumento.toLowerCase()} #musicaclassica #${i.rotulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}
`;
  const titulo = `${i.rotulo} - ${i.titulo.replace(/\.+$/, '')} | ${i.instrumento} (${i.voz.toLowerCase()}) - Hinário 5`;
  return `TÍTULO:\n${titulo.slice(0, 100)}\n\nDESCRIÇÃO:\n` +
`${i.rotulo} do Hinário 5, "${i.titulo}", com as notas e os dedos para ${i.instrumento.toLowerCase()} (voz ${i.voz.toLowerCase()}).

As notas descem pelas quatro cordas. Cada uma mostra o dedo (0 = corda solta, 1 a 4 = dedos, ↑ = fora da 1ª posição) e o nome da nota. O órgão faz a introdução e acompanha com as outras vozes.

Andamento: ${i.figura} = ${i.andamento} · Compasso ${i.compassos.join(', ')}${i.estrofes > 1 ? ` · ${i.estrofes} estrofes` : ''}

Toque junto no jogo Trilha das Cordas, com o microfone ou o teclado:
https://orander.github.io/trilha-das-cordas/

Partituras do Hinário 5 em MuseScore por Enéias Ramos de Melo (github.com/eneiasramos/ccb-hinario-5-do).

#hinario5 #${i.instrumento.toLowerCase()} #hinos
`;
}

// ---------- Fila ----------
const exe = CHROMES.find(c => fs.existsSync(c));
if (!exe) { console.error('Não achei o Chrome instalado.'); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: exe, headless: true, protocolTimeout: 0, args: ['--allow-file-access-from-files', '--mute-audio'] });
const inicio = Date.now();
let feitos = 0, falhas = 0, prox = 0;
console.log(`${fila.length} hino(s) · ${opc.inst} · saída em ${pasta}`);
async function trabalhador() {
  while (prox < fila.length) {
    const h = fila[prox++], t = Date.now();
    try {
      const r = await gravar(browser, h);
      feitos++;
      console.log(`✓ ${h.key} ${h.titulo} (${r}, ${Math.round((Date.now() - t) / 1000)}s de trabalho) [${feitos + falhas}/${fila.length}]`);
    } catch (e) {
      falhas++;
      console.error(`✗ ${h.key} ${h.titulo}: ${e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: Math.max(1, Number(opc.paralelo)) }, trabalhador));
await browser.close();
console.log(`Pronto: ${feitos} gravado(s), ${falhas} com erro, em ${Math.round((Date.now() - inicio) / 60000)} min.`);
process.exit(falhas ? 1 : 0);
