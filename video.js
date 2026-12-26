// Modo vídeo: index.html?video=h12&inst=violino toca o hino sozinho em 1920×1080, para gravar vídeos.
// Parâmetros: video (h12 = hino 12, c3 = coro 3), inst (violino, viola, violoncelo, contrabaixo), voz (0 a 3),
// vel (50 a 100), estrofes (1 ou todas), pausa (0, 1, 2 ou compasso), melodia (corda, orgao ou nenhuma).
// Aberto no navegador, mostra uma prévia com som (clique para assistir). O script video/gravar.mjs usa
// window.video para tirar os quadros um a um e o som já pronto, e monta o MP4.

(() => {
  if (!MODO_VIDEO) return;
  const P = new URLSearchParams(location.search);
  const LARG = 1920, ALT = 1080, ABERTURA = 3.5, FECHO = 5;
  const cfg = {
    hino: P.get('video'), inst: P.get('inst') || 'violino', voz: P.get('voz'),
    vel: Number(P.get('vel') || 100), estrofes: P.get('estrofes') || 'todas', pausa: P.get('pausa') ?? '2',
    melodia: P.get('melodia') || 'corda', fps: Number(P.get('fps') || 30),
  };

  let tempoMs = 0, duracao = 0, fimMusica = 0;
  relogio = () => tempoMs;
  Object.defineProperty(window, 'devicePixelRatio', { get: () => 1 });
  document.body.classList.add('video');

  const api = window.video = { pronto: false, erro: null, info: null };

  async function iniciar() {
    const h = hinos.find(x => x.key === cfg.hino) || classicas.find(x => x.key === cfg.hino) || hinos.find(x => x.num === cfg.hino);
    if (!h) throw new Error('Hino não encontrado: ' + cfg.hino);
    if (!INSTRUMENTOS[cfg.inst]) throw new Error('Instrumento desconhecido: ' + cfg.inst);
    // opções só desta página: nada é salvo
    Object.assign(op, {
      inst: cfg.inst, modo: 'video', vel: cfg.vel, bpmHino: {}, mostrar: 'ambos', estrofes: cfg.estrofes, pausaEstrofe: cfg.pausa,
      intro: true, acomp: true, melodia: cfg.melodia === 'orgao', vozes: {},
    });
    if (cfg.voz !== null) op.vozes[cfg.inst] = Number(cfg.voz);
    mostrarTela('jogo');
    ajustarTela();
    if (h.classica) J = preparar(h, montarClassica(h));
    else {
      const r = await fetch(urlPartitura(h));
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ao buscar a partitura');
      J = preparar(h, lerPartitura(await r.text()));
    }
    Object.assign(J, { efeitos: [], aceso: [0, 0, 0, 0], pausado: false, fim: false });
    J.nEstrofes = J.part.seq.filter(s => s.inicio < J.tFimPart).reduce((a, s) => Math.max(a, s.estrofe), 1);
    // a música acaba quando a última nota (ou o último acorde do órgão) termina
    const ultimo = Math.max(J.tFim, ...J.eventos.map(e => e.g + (e.dur || 0)));
    fimMusica = ABERTURA + seg(ultimo + J.L) + 0.8;
    duracao = fimMusica + FECHO;
    await Promise.all(['900 60px Fraunces', '600 40px Fraunces', 'italic 500 20px Fraunces', '800 20px "Public Sans"',
      '600 14px "Public Sans"', '500 14px "Public Sans"'].map(f => document.fonts.load(f)));
    await document.fonts.ready;
    const fig = figuraReal(h);
    api.info = {
      numero: h.num, rotulo: h.rotulo, classica: !!h.classica, obra: h.obra, titulo: h.titulo, instrumento: J.ins.nome, voz: VOZES[J.voz],
      estrofes: J.nEstrofes, andamento: Math.round((h.min + h.max) / 2 * cfg.vel / 100), figura: fig,
      compassos: h.compassos, duracao, fps: cfg.fps, quadros: Math.ceil(duracao * cfg.fps),
    };
    quadro(0);
    api.pronto = true;
  }

  // a tela de 1920×1080; na prévia ela é encolhida para caber na janela
  function ajustarTela() {
    const c = $('tela'), k = Math.min(innerWidth / LARG, innerHeight / ALT);
    Object.assign(c.style, { width: LARG + 'px', height: ALT + 'px', transformOrigin: '0 0',
      transform: k < 1 ? `translate(${(innerWidth - LARG * k) / 2}px, ${(innerHeight - ALT * k) / 2}px) scale(${k})` : '' });
  }
  addEventListener('resize', ajustarTela);

  // ---------- Quadro no instante s (segundos desde o começo do vídeo) ----------
  const gEm = s => s < ABERTURA ? -J.L : -J.L + ticks(s - ABERTURA);

  function quadro(s) {
    tempoMs = s * 1000;
    const g = gEm(s);
    // tocada sozinha: cada nota "acerta" na hora, e a corda acende enquanto ela soa
    for (const n of J.notas) {
      n.estado = n.t <= g ? 'perfeito' : null;
      if (n.t <= g && g <= n.t + n.dur) J.aceso[n.corda] = tempoMs;
    }
    desenhar(g);
    const ctx = $('tela').getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    paineis(ctx, g);
    contagem(ctx, g);
    // barra de progresso
    const p = Math.max(0, Math.min(1, (s - ABERTURA) / (fimMusica - ABERTURA)));
    ctx.fillStyle = '#ffffff12'; ctx.fillRect(0, ALT - 5, LARG, 5);
    ctx.fillStyle = '#e8dfcc'; ctx.fillRect(0, ALT - 5, LARG * p, 5);
    // abertura e fecho
    if (s < ABERTURA) cartaoAbertura(ctx, Math.min(1, (ABERTURA - s) / 0.6));
    if (s > fimMusica) cartaoFecho(ctx, Math.min(1, (s - fimMusica) / 0.8));
  }

  function texto(ctx, t, x, y, fonte, cor, alinhar = 'left') {
    ctx.font = fonte; ctx.fillStyle = cor; ctx.textAlign = alinhar; ctx.textBaseline = 'alphabetic';
    ctx.fillText(t, x, y);
  }
  function quebrar(ctx, t, largura) {
    const linhas = [];
    let linha = '';
    for (const p of t.split(' ')) {
      const tenta = linha ? linha + ' ' + p : p;
      if (ctx.measureText(tenta).width > largura && linha) { linhas.push(linha); linha = p; } else linha = tenta;
    }
    return [...linhas, linha];
  }

  // laterais: o hino à esquerda, a legenda à direita
  function paineis(ctx, g) {
    const { x0, larg } = geometria(LARG, ALT), i = api.info, xe = 56, le = x0 - xe - 40;
    texto(ctx, i.rotulo.toUpperCase(), xe, 120, '600 20px "Public Sans"', '#d17c86');
    ctx.font = '600 46px Fraunces';
    let y = 182;
    for (const l of quebrar(ctx, i.titulo, le)) { texto(ctx, l, xe, y, '600 46px Fraunces', '#f3ede1'); y += 56; }
    y += 18;
    ctx.fillStyle = '#3a2e22'; ctx.fillRect(xe, y - 24, 60, 2);
    texto(ctx, i.instrumento, xe, y + 16, '600 30px Fraunces', '#e8dfcc');
    texto(ctx, i.classica ? 'Melodia' : `Voz: ${i.voz.toLowerCase()}`, xe, y + 52, '500 20px "Public Sans"', '#a89c89');
    texto(ctx, `${i.figura} = ${i.andamento}  ·  ${i.compassos.join(' · ')}`, xe, y + 84, '500 20px "Public Sans"', '#a89c89');
    if (J.nEstrofes > 1 && g >= 0) {
      const est = [...J.pausas].reverse().find(p => g >= p.ini)?.estrofe ?? 1;
      texto(ctx, `${est}ª estrofe de ${J.nEstrofes}`, xe, y + 150, 'italic 500 28px Fraunces', '#d9a441');
    }

    // legenda
    const xd = x0 + larg + 48;
    texto(ctx, 'COMO LER', xd, 120, '600 20px "Public Sans"', '#d17c86');
    const itens = [['0', 'corda solta'], ['1 2 3 4', 'dedos'], ['♯ ♭', 'dedo alto ou baixo'], ['↑', 'fora da 1ª posição']];
    y = 176;
    for (const [a, b] of itens) {
      // ♯ e ♭ desenhados como nas notas (na fonte o ♯ parece um #)
      if (a === '♯ ♭') { desenharAcidente(ctx, true, xd + 12, y - 11, 30, '#e8dfcc'); desenharAcidente(ctx, false, xd + 46, y - 10, 30, '#e8dfcc'); }
      else texto(ctx, a, xd, y, '900 32px Fraunces', '#e8dfcc');
      texto(ctx, b, xd + 130, y - 4, '500 21px "Public Sans"', '#a89c89');
      y += 52;
    }
    y += 26;
    texto(ctx, 'CORDAS', xd, y, '600 20px "Public Sans"', '#d17c86');
    y += 44;
    J.ins.cordas.forEach((m, k) => {
      ctx.fillStyle = CORES[k]; ctx.fillRect(xd, y - 18 + k * 40, 16, 16);
      texto(ctx, nomeMidi(m).replace(/-?\d+$/, ''), xd + 30, y + k * 40, '600 26px Fraunces', '#e8dfcc');
    });
    texto(ctx, 'Toque junto no jogo:', xd, ALT - 96, '500 19px "Public Sans"', '#7d7365');
    texto(ctx, 'orander.github.io/trilha-das-cordas', xd, ALT - 68, '600 19px "Public Sans"', '#a89c89');
  }

  // contagem antes de começar e entre as estrofes
  function contagem(ctx, g) {
    let l1 = '', grande = '';
    if (g < 0) {
      const faltam = Math.ceil(-g / J.tempo);
      grande = faltam <= 4 ? String(faltam) : '';
      l1 = J.intro ? 'Introdução' : 'Prepare-se';
    } else {
      const p = J.pausas.find(p => g >= p.ini && g < p.fim);
      if (p) { l1 = `${p.estrofe}ª estrofe`; grande = String(Math.ceil((p.fim - g) / J.tempo)); }
    }
    if (!l1) return;
    const cx = LARG / 2, cy = ALT * 0.3;
    const fundo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 260);
    fundo.addColorStop(0, '#0d0b09ee'); fundo.addColorStop(1, '#0d0b0900');
    ctx.fillStyle = fundo; ctx.fillRect(cx - 300, cy - 260, 600, 520);
    if (grande) texto(ctx, grande, cx, cy + 20, '600 150px Fraunces', '#e8dfcc', 'center');
    texto(ctx, l1, cx, cy + (grande ? 90 : 12), '600 40px Fraunces', '#e8dfcc', 'center');
  }

  function cartao(ctx, alfa) {
    ctx.globalAlpha = alfa; ctx.fillStyle = '#0d0b09'; ctx.fillRect(0, 0, LARG, ALT);
  }
  function cartaoAbertura(ctx, alfa) {
    const i = api.info, cx = LARG / 2;
    cartao(ctx, alfa);
    texto(ctx, 'TRILHA DAS CORDAS', cx, 330, '600 24px "Public Sans"', '#d17c86', 'center');
    texto(ctx, i.rotulo, cx, 420, 'italic 500 48px Fraunces', '#a89c89', 'center');
    ctx.font = '600 96px Fraunces';
    let y = 540;
    for (const l of quebrar(ctx, i.titulo, 1500)) { texto(ctx, l, cx, y, '600 96px Fraunces', '#f3ede1', 'center'); y += 110; }
    ctx.fillStyle = '#3a2e22'; ctx.fillRect(cx - 60, y - 40, 120, 2);
    texto(ctx, i.classica ? `${i.instrumento}  ·  ${i.obra}` : `${i.instrumento}  ·  voz ${i.voz.toLowerCase()}`, cx, y + 40, '600 44px Fraunces', '#e8dfcc', 'center');
    ctx.globalAlpha = 1;
  }
  function cartaoFecho(ctx, alfa) {
    const cx = LARG / 2;
    cartao(ctx, alfa * 0.94);
    texto(ctx, 'TRILHA DAS CORDAS', cx, 400, '600 24px "Public Sans"', '#d17c86', 'center');
    texto(ctx, 'Agora é a sua vez', cx, 510, '600 84px Fraunces', '#f3ede1', 'center');
    texto(ctx, `Toque ${api.info.classica ? 'esta música' : 'este hino'} no jogo, com o microfone ou o teclado:`, cx, 600, '500 30px "Public Sans"', '#a89c89', 'center');
    texto(ctx, 'orander.github.io/trilha-das-cordas', cx, 670, '600 44px Fraunces', '#e8dfcc', 'center');
    ctx.globalAlpha = 1;
  }

  // ---------- Som ----------
  function agendarSom(t0) {
    const quando = g => t0 + ABERTURA + seg(g + J.L);
    for (const e of J.eventos) {
      if (e.clique) somClique(e.forte, quando(e.g));
      else tocarOrgao(e.som, quando(e.g), seg(e.dur) * 0.97, e.vol);
    }
    if (cfg.melodia === 'corda') for (const n of J.notas) tocarCorda(n.m, quando(n.t), seg(n.dur) * 0.95, 0.075);
  }

  // som inteiro em WAV (16 bits, mono), guardado para o script buscar em pedaços
  let wav = null;
  api.gerarSom = async () => {
    const buf = await renderizarSom(duracao, agendarSom);
    const d = buf.getChannelData(0);
    let pico = 0;
    for (let k = 0; k < d.length; k++) pico = Math.max(pico, Math.abs(d[k]));
    const ganho = pico ? 0.89 / pico : 1;
    const n = d.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
    const str = (o, s) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true);
    for (let k = 0; k < n; k++) v.setInt16(44 + k * 2, Math.max(-32768, Math.min(32767, Math.round(d[k] * ganho * 32767))), true);
    wav = new Uint8Array(b);
    return wav.length;
  };
  const base64 = bytes => {
    let s = '';
    for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
    return btoa(s);
  };
  api.pedacoSom = (ini, tam) => base64(wav.subarray(ini, ini + tam));

  // quadros i0 .. i0+n-1 em JPEG (base64)
  api.quadros = (i0, n, qualidade = 0.92) => {
    const c = $('tela'), saida = [];
    for (let k = i0; k < Math.min(i0 + n, api.info.quadros); k++) {
      quadro(k / cfg.fps);
      saida.push(c.toDataURL('image/jpeg', qualidade).slice(23));
    }
    return saida;
  };

  // ---------- Prévia no navegador ----------
  let t0 = null;
  function previa() {
    if (t0 === null) return;
    const s = audio.currentTime - t0;
    if (s > duracao) { t0 = null; quadro(0); dica(); return; }
    quadro(Math.max(0, s));
    requestAnimationFrame(previa);
  }
  function dica() {
    const ctx = $('tela').getContext('2d');
    texto(ctx, '▶  clique para assistir', LARG / 2, ALT - 60, '600 26px "Public Sans"', '#e8dfcc', 'center');
  }
  $('tela').addEventListener('click', () => {
    if (!api.pronto || navigator.webdriver) return;
    if (t0 !== null) { t0 = null; silenciar(); quadro(0); dica(); return; }
    obterAudio();
    t0 = audio.currentTime + 0.3;
    agendarSom(t0);
    requestAnimationFrame(previa);
  });

  iniciar().then(() => { if (!navigator.webdriver) dica(); }).catch(err => {
    console.error(err);
    api.erro = String(err.message || err);
    const ctx = $('tela').getContext('2d');
    ctx.fillStyle = '#0d0b09'; ctx.fillRect(0, 0, LARG, ALT);
    texto(ctx, 'Não foi possível montar o vídeo: ' + api.erro, LARG / 2, ALT / 2, '500 28px sans-serif', '#e8dfcc', 'center');
  });
})();
