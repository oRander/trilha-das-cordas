// Aprender: uma trilha de lições para quem está começando no violino. Cada lição explica uma coisa,
// com o desenho do braço e o som, e termina com uma prática: um quiz aqui mesmo ou um exercício do
// Treino de dedos. A lição fica concluída com 75% no quiz ou 2 estrelas no exercício.

// ---------- Ajudas ----------
const VIOLINO = INSTRUMENTOS.violino;
const NATURAIS_PT = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const nomeDe = m => NOMES[((m % 12) + 12) % 12];
const ao = arr => arr[Math.floor(Math.random() * arr.length)];
const embaralhar = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ouvir = (txt, notas) => `<button class="ouvir" data-som="${notas.join(' ')}">▶ ${txt}</button>`;
const CORDA_PT = ['Sol', 'Ré', 'Lá', 'Mi'];
// padrão de Ré maior (2º dedo alto): distância de cada dedo para a corda solta
const PADRAO_RE = [0, 2, 4, 5, 7];
const lugar = (c, d) => d ? `corda ${CORDA_PT[c]}, ${d}º dedo` : `corda ${CORDA_PT[c]} solta`;
const marcas = (cordas, offs, destaque) => cordas.flatMap(c => offs.map(o => ({ corda: c, off: o, destaque: destaque?.(c, o) })));

// ---------- Perguntas dos quizzes ----------
// cada gerador devolve { p: pergunta, certa, erradas: [...], explica }
const Q = {
  postura: () => ao([
    { p: 'Onde o violino fica apoiado?', certa: 'No ombro esquerdo, preso de leve pelo queixo', erradas: ['Na mão esquerda, sem usar o queixo', 'No ombro direito', 'No colo, como um violão'],
      explica: 'O queixo e o ombro seguram o violino. Assim a mão esquerda fica livre para andar pelo braço.' },
    { p: 'Como fica a mão esquerda?', certa: 'Leve, com os dedos curvos caindo na ponta', erradas: ['Fechada, apertando o braço com força', 'Com os dedos esticados e retos', 'Apoiada embaixo do braço, com a palma'],
      explica: 'Dedos curvos tocam com a ponta e não encostam nas cordas vizinhas. Apertar com força só cansa e desafina.' }]),
  arco: () => ao([
    { p: 'Para o som sair limpo, o arco deve…', certa: 'Correr reto, entre o espelho e o cavalete', erradas: ['Encostar no cavalete', 'Ir torto, na direção do braço', 'Ficar em cima do espelho'],
      explica: 'O arco reto, paralelo ao cavalete, faz a corda vibrar inteira. Torto, ele escorrega e chia.' },
    { p: 'Para que serve o breu?', certa: 'Para a crina do arco "agarrar" a corda', erradas: ['Para afinar as cordas', 'Para limpar o violino', 'Para o arco deslizar sem som'],
      explica: 'Sem breu a crina escorrega e quase não sai som. Passe um pouco antes de tocar.' }]),
  corda: () => { const n = Math.floor(Math.random() * 4) + 1, certa = ['Mi', 'Lá', 'Ré', 'Sol'][n - 1];
    return { p: `Qual é a <b>${n}ª corda</b> do violino?`, certa, erradas: ['Mi', 'Lá', 'Ré', 'Sol', 'Dó'].filter(x => x !== certa).slice(0, 3),
      explica: 'Da mais fina para a mais grossa: 1ª Mi, 2ª Lá, 3ª Ré e 4ª Sol.' }; },
  vizinha: () => { const i = Math.floor(Math.random() * 3), certa = CORDA_PT[i + 1];
    return { p: `Qual corda fica logo depois da <b>${CORDA_PT[i]}</b>, indo para o agudo?`, certa, erradas: ['Sol', 'Ré', 'Lá', 'Mi', 'Si'].filter(x => x !== certa && x !== CORDA_PT[i]).slice(0, 3),
      explica: 'Do grave para o agudo: Sol, Ré, Lá, Mi. Cada corda é cinco notas acima da anterior (uma quinta).' }; },
  depois: () => { const i = Math.floor(Math.random() * 7), c = NATURAIS_PT[(i + 1) % 7];
    return { p: `Qual nota vem depois de <b>${NATURAIS_PT[i]}</b>?`, certa: c, erradas: embaralhar(NATURAIS_PT.filter(n => n !== c && n !== NATURAIS_PT[i])).slice(0, 3),
      explica: `Dó, Ré, Mi, Fá, Sol, Lá, Si${i === 6 ? ', e depois do Si recomeça no Dó' : ''}.` }; },
  antes: () => { const i = Math.floor(Math.random() * 7), c = NATURAIS_PT[(i + 6) % 7];
    return { p: `Qual nota vem antes de <b>${NATURAIS_PT[i]}</b>?`, certa: c, erradas: embaralhar(NATURAIS_PT.filter(n => n !== c && n !== NATURAIS_PT[i])).slice(0, 3),
      explica: `Descendo: Si, Lá, Sol, Fá, Mi, Ré, Dó${i === 0 ? ', e antes do Dó vem o Si' : ''}.` }; },
  quantas: () => ({ p: 'Quantas são as notas naturais?', certa: '7', erradas: ['5', '8', '12'], explica: 'São sete: Dó, Ré, Mi, Fá, Sol, Lá e Si. Depois elas se repetem, mais agudas.' }),
  tom: () => ({ p: 'Um tom tem quantos semitons?', certa: '2', erradas: ['1', '3', '4'], explica: 'Um tom = dois semitons. No violino, um semitom é um dedo colado no outro; um tom é um dedo afastado.' }),
  semNada: () => { const [a, b] = ao([['Mi', 'Fá'], ['Si', 'Dó']]);
    return { p: `Existe alguma nota entre <b>${a}</b> e <b>${b}</b>?`, certa: 'Não: de um para o outro é só meio tom', erradas: [`Sim: ${a}♯`, 'Sim: duas notas', `Sim: ${b}♭ e ${a}♯, que são diferentes`],
      explica: `Mi–Fá e Si–Dó ficam a meio tom. No violino, os dois dedos ficam colados.` }; },
  sustenido: () => ({ p: 'O que o sustenido (♯) faz com a nota?', certa: 'Sobe meio tom: o dedo vai um pouco para o cavalete', erradas: ['Desce meio tom: o dedo recua', 'Sobe um tom inteiro', 'Deixa a nota mais forte'],
    explica: 'Sustenido sobe meio tom; bemol (♭) desce meio tom. No braço, subir é andar para o lado do cavalete.' }),
  bemol: () => ({ p: 'O que o bemol (♭) faz com a nota?', certa: 'Desce meio tom: o dedo recua para a pestana', erradas: ['Sobe meio tom', 'Desce um tom inteiro', 'Deixa a nota mais fraca'],
    explica: 'Bemol desce meio tom: o dedo recua em direção à pestana. Sustenido (♯) sobe meio tom.' }),
  dedoNota: () => { const c = Math.floor(Math.random() * 4), d = ao([1, 2, 3, 4]), m = VIOLINO.cordas[c] + PADRAO_RE[d], certa = nomeDe(m);
    const erradas = embaralhar([...new Set([-2, -1, 1, 2].map(x => nomeDe(m + x)))].filter(x => x !== certa)).slice(0, 3);
    return { p: `No padrão de Ré maior, que nota sai na <b>corda ${CORDA_PT[c]}</b> com o <b>${d}º dedo</b>?`, certa, erradas,
      explica: `Corda ${CORDA_PT[c]}: solta ${nomeDe(VIOLINO.cordas[c])}, 1º ${nomeDe(VIOLINO.cordas[c] + 2)}, 2º ${nomeDe(VIOLINO.cordas[c] + 4)}, 3º ${nomeDe(VIOLINO.cordas[c] + 5)}, 4º ${nomeDe(VIOLINO.cordas[c] + 7)}.` }; },
  notaOnde: () => {
    const todos = [0, 1, 2, 3].flatMap(c => [0, 1, 2, 3].map(d => ({ c, d, m: VIOLINO.cordas[c] + PADRAO_RE[d] })));
    const a = ao(todos.filter(x => x.d)), certa = lugar(a.c, a.d);
    const erradas = embaralhar(todos.filter(x => x.m !== a.m && (x.c === a.c || x.d === a.d))).slice(0, 3).map(x => lugar(x.c, x.d));
    return { p: `No padrão de Ré maior, onde fica o <b>${nomeDe(a.m)}</b> ${a.m >= 76 ? 'agudo' : a.m < 62 ? 'grave' : 'do meio'}?`, certa, erradas,
      explica: `${nomeDe(a.m)} = ${certa}. Na corda ${CORDA_PT[a.c]}, cada dedo sobe uma nota: ${[0, 1, 2, 3, 4].map(d => nomeDe(VIOLINO.cordas[a.c] + PADRAO_RE[d])).join(', ')}.` }; },
  dedo4: () => { const c = Math.floor(Math.random() * 3), certa = `A corda ${CORDA_PT[c + 1]} solta`;
    return { p: `O <b>4º dedo</b> na corda <b>${CORDA_PT[c]}</b> dá a mesma nota que…`, certa, erradas: embaralhar([`A corda ${CORDA_PT[c]} solta`, `O 3º dedo na corda ${CORDA_PT[c + 1]}`, `O 1º dedo na corda ${CORDA_PT[c + 1]}`]),
      explica: `O 4º dedo sobe cinco notas, uma quinta: chega no ${nomeDe(VIOLINO.cordas[c + 1])}, a corda de cima. Os dois devem soar iguais; é um ótimo jeito de conferir a afinação do 4º dedo.` }; },
  altoBaixo: () => ao([
    { p: 'No padrão de <b>Sol maior</b> (Dó e Fá naturais), o 2º dedo fica…', certa: 'Colado no 1º dedo (2º baixo)', erradas: ['Colado no 3º dedo (2º alto)', 'No meio, longe dos dois', 'No lugar do 4º dedo'],
      explica: 'Dó e Fá ficam meio tom acima do 1º dedo, por isso o 2º encosta no 1º.' },
    { p: 'No padrão de <b>Ré maior</b> (Fá♯ e Dó♯), o 2º dedo fica…', certa: 'Colado no 3º dedo (2º alto)', erradas: ['Colado no 1º dedo (2º baixo)', 'Em cima do 1º dedo', 'Na pestana'],
      explica: 'Fá♯ e Dó♯ ficam meio tom abaixo do 3º dedo, por isso o 2º encosta no 3º.' },
    { p: 'Na corda Lá, qual dedo toca o <b>Dó natural</b>?', certa: '2º dedo baixo, colado no 1º', erradas: ['2º dedo alto, colado no 3º', '1º dedo', '3º dedo'],
      explica: 'Lá solta, Si no 1º dedo, e o Dó fica só meio tom acima: 2º dedo baixo.' },
    { p: 'Na corda Lá, qual dedo toca o <b>Dó♯</b>?', certa: '2º dedo alto, colado no 3º', erradas: ['2º dedo baixo, colado no 1º', '1º dedo', '4º dedo'],
      explica: 'Dó♯ fica um tom acima do Si (1º dedo) e meio tom abaixo do Ré (3º dedo): 2º dedo alto.' }]),
  armadura: () => { const [t, n, quais] = ao([['Dó', 0, 'nenhum'], ['Sol', 1, 'Fá♯'], ['Ré', 2, 'Fá♯ e Dó♯'], ['Lá', 3, 'Fá♯, Dó♯ e Sol♯']]);
    return { p: `Quantos sustenidos tem a escala de <b>${t} maior</b>?`, certa: String(n), erradas: ['0', '1', '2', '3', '4'].filter(x => x !== String(n)).slice(0, 3),
      explica: `${t} maior: ${quais}. Cada escala nova, uma quinta acima, ganha um sustenido: Dó (0), Sol (1), Ré (2), Lá (3).` }; },
};

// ---------- As lições ----------
const MODULOS = [
  { nome: 'Primeiros passos', licoes: [
    { id: 'violino', titulo: 'Conhecendo o violino',
      texto: `<p>O violino tem quatro cordas, um <strong>braço</strong> sem trastes (o <strong>espelho</strong>, de madeira escura), a <strong>pestana</strong> lá em cima e o <strong>cavalete</strong> que levanta as cordas. O som sai quando o <strong>arco</strong> passa nas cordas.</p>
        <p>O violino fica no <strong>ombro esquerdo</strong>, preso de leve pelo queixo. A mão esquerda fica livre e os dedos caem curvos, com a ponta. O arco corre <strong>reto</strong>, entre o espelho e o cavalete, com breu na crina.</p>
        <p>Como o braço não tem trastes, o ouvido decide se a nota está afinada. É isso que o Treino de dedos ajuda a acertar: ele ouve pelo microfone e mostra se o dedo caiu alto ou baixo.</p>`,
      pratica: { quiz: ['postura', 'arco', 'postura', 'arco'] } },
    { id: 'cordas', titulo: 'As quatro cordas',
      texto: `<p>Da mais grossa para a mais fina: <strong>Sol, Ré, Lá e Mi</strong>. Elas são numeradas ao contrário: a <strong>1ª é o Mi</strong> (a mais fina) e a <strong>4ª é o Sol</strong>.</p>
        <p>Comece tocando as cordas soltas, sem dedo nenhum: arco reto, som contínuo, uma corda de cada vez. Antes, afine o violino com o afinador ou com o botão Ouvir do treino.</p>`,
      sons: () => ouvir('ouvir Sol, Ré, Lá e Mi', VIOLINO.cordas),
      figura: () => ({ marcas: marcas([0, 1, 2, 3], [0]) }),
      legenda: 'As quatro cordas soltas: o círculo em cima, na pestana, quer dizer "sem dedo".',
      pratica: { ex: 'soltas', quiz2: ['corda', 'vizinha'] } },
    { id: 'notas', titulo: 'As sete notas',
      texto: `<p>A música usa sete notas: <strong>Dó, Ré, Mi, Fá, Sol, Lá e Si</strong>. Depois do Si, recomeça no Dó, mais agudo. Essa distância de um Dó ao próximo é a <strong>oitava</strong>.</p>
        <p>As cordas do violino já são quatro dessas notas: Sol, Ré, Lá e Mi. Os dedos preenchem o caminho entre uma corda e a outra.</p>`,
      sons: () => ouvir('ouvir Dó Ré Mi Fá Sol Lá Si Dó', [60, 62, 64, 65, 67, 69, 71, 72]),
      pratica: { quiz: ['depois', 'antes', 'quantas', 'corda', 'depois', 'vizinha', 'antes', 'corda'] } },
  ] },
  { nome: 'Os dedos', licoes: [
    { id: 'tom', titulo: 'Tom e semitom',
      texto: `<p>A menor distância entre duas notas é o <strong>semitom</strong> (meio tom). Dois semitons fazem um <strong>tom</strong>.</p>
        <p>No violino, meio tom é um dedo <strong>colado</strong> no outro. Um tom é um dedo <strong>afastado</strong>, com espaço de um dedo entre eles.</p>
        <p>Entre as notas naturais, quase sempre há um tom. Só <strong>Mi–Fá</strong> e <strong>Si–Dó</strong> ficam a meio tom. O <strong>sustenido (♯)</strong> sobe meio tom e o <strong>bemol (♭)</strong> desce meio tom.</p>`,
      sons: () => ouvir('ouvir Lá, Si (um tom)', [69, 71]) + ouvir('ouvir Si, Dó (meio tom)', [71, 72]) + ouvir('ouvir Dó, Dó♯', [72, 73]),
      pratica: { quiz: ['tom', 'semNada', 'sustenido', 'bemol', 'tom', 'semNada', 'sustenido', 'bemol'] } },
    { id: 'dedo1', titulo: 'O 1º dedo',
      texto: `<p>O 1º dedo é o <strong>indicador</strong>. Ele fica um tom acima da corda solta, mais ou menos dois dedos abaixo da pestana.</p>
        <p>Na corda Lá, o 1º dedo dá o <strong>Si</strong>; na corda Ré, o <strong>Mi</strong>. Toque a corda solta e depois o 1º dedo, comparando os dois sons.</p>`,
      sons: () => ouvir('ouvir Lá e Si', [69, 71]) + ouvir('ouvir Ré e Mi', [62, 64]),
      figura: () => ({ marcas: marcas([0, 1, 2, 3], [0, 2], (c, o) => o === 2) }),
      legenda: 'O 1º dedo nas quatro cordas.',
      pratica: { ex: 'd1' } },
    { id: 'padraoRe', titulo: '2º dedo alto: o padrão de Ré maior',
      texto: `<p>Com três dedos você já toca metade de uma escala. No <strong>padrão de Ré maior</strong>, o 1º dedo fica um tom acima da corda solta, o <strong>2º dedo um tom acima do 1º</strong> e o 3º dedo <strong>colado</strong> no 2º.</p>
        <p>Na corda Ré isso dá <strong>Ré, Mi, Fá♯, Sol</strong>; na corda Lá, <strong>Lá, Si, Dó♯, Ré</strong>. O 2º dedo "alto" encosta no 3º.</p>`,
      sons: () => ouvir('ouvir na corda Ré', [62, 64, 66, 67]) + ouvir('ouvir na corda Lá', [69, 71, 73, 74]),
      figura: () => ({ marcas: marcas([0, 1, 2, 3], [0, 2, 4, 5], (c, o) => o === 4) }),
      legenda: 'Padrão de Ré maior: o 2º dedo (em destaque) colado no 3º.',
      pratica: { ex: 'd2alto' } },
    { id: 'ondeFica', titulo: 'Onde fica cada nota',
      texto: `<p>Sabendo o padrão, você acha qualquer nota: cada dedo sobe uma nota a partir da corda solta. Na corda Sol: <strong>Sol, Lá, Si, Dó</strong>. Na Ré: <strong>Ré, Mi, Fá♯, Sol</strong>. Na Lá: <strong>Lá, Si, Dó♯, Ré</strong>. Na Mi: <strong>Mi, Fá♯, Sol♯, Lá</strong>.</p>
        <p>Repare que o 3º dedo de uma corda e a corda seguinte ficam a um tom: Dó e Ré, Sol e Lá, Ré e Mi.</p>`,
      figura: () => ({ marcas: marcas([0, 1, 2, 3], [0, 2, 4, 5]), nomes: true }),
      legenda: 'O nome de cada nota no padrão de Ré maior.',
      pratica: { quiz: ['dedoNota', 'notaOnde', 'dedoNota', 'notaOnde', 'dedoNota', 'notaOnde', 'dedoNota', 'notaOnde'] } },
    { id: 'dedo4', titulo: 'O 4º dedo',
      texto: `<p>O 4º dedo (o <strong>mínimo</strong>) fica um tom acima do 3º e dá <strong>a mesma nota da corda solta seguinte</strong>: 4º dedo na corda Ré = Lá solta.</p>
        <p>Isso serve para conferir a afinação: toque o 4º dedo e depois a corda solta de cima. Se os dois sons forem iguais, o dedo está no lugar.</p>`,
      sons: () => ouvir('ouvir 4º dedo no Ré e Lá solta', [69, 69]),
      figura: () => ({ marcas: marcas([0, 1, 2], [7]).concat(marcas([1, 2, 3], [0])) }),
      legenda: 'O 4º dedo de cada corda e a corda solta de cima: a mesma nota.',
      pratica: { ex: 'd4', quiz2: ['dedo4'] } },
    { id: 'padraoSol', titulo: '2º dedo baixo: o padrão de Sol maior',
      texto: `<p>Algumas notas pedem o 2º dedo <strong>colado no 1º</strong>: é o <strong>2º dedo baixo</strong>. É assim que saem o <strong>Dó natural</strong> na corda Lá e o <strong>Fá natural</strong> na corda Mi.</p>
        <p>Muitos hinos em Sol maior e em Dó maior usam esse padrão. Treine indo e voltando entre os dois lugares do 2º dedo.</p>`,
      sons: () => ouvir('ouvir Lá, Si, Dó, Ré', [69, 71, 72, 74]) + ouvir('compare Dó e Dó♯', [72, 73]),
      figura: () => ({ marcas: marcas([0, 1, 2, 3], [0, 2, 3, 5], (c, o) => o === 3) }),
      legenda: 'Padrão de Sol maior: o 2º dedo (em destaque) colado no 1º.',
      pratica: { ex: 'd2baixo' } },
    { id: 'altoBaixo', titulo: 'Alto ou baixo?',
      texto: `<p>O 2º dedo é o que mais muda de lugar. A regra: se a nota tem <strong>sustenido</strong> (Fá♯, Dó♯), o 2º dedo é <strong>alto</strong>; se é <strong>natural</strong> (Fá, Dó), é <strong>baixo</strong>.</p>
        <p>Olhe a armadura no começo da partitura: ela diz quais notas levam sustenido no hino todo.</p>`,
      pratica: { quiz: ['altoBaixo', 'altoBaixo', 'altoBaixo', 'altoBaixo', 'altoBaixo', 'altoBaixo', 'altoBaixo', 'altoBaixo'] } },
    { id: 'ambos', titulo: 'Trocando o 2º dedo',
      texto: `<p>Agora o treino sorteia o 2º dedo alto e baixo nas cordas Ré e Lá. Antes de tocar, pense: a nota tem sustenido ou não?</p>`,
      pratica: { ex: 'd2ambos' } },
  ] },
  { nome: 'Escalas', licoes: [
    { id: 'escRe', titulo: 'Escala de Ré maior',
      texto: `<p>A escala é o caminho das oito notas, de um Ré até o próximo. Começa na corda Ré solta, usa o padrão de 2º dedo alto nas cordas Ré e Lá, e termina no 3º dedo da corda Lá.</p>
        <p>Toque devagar e segure cada nota até ela ficar afinada. Velocidade vem depois.</p>`,
      sons: () => ouvir('ouvir a escala de Ré', [62, 64, 66, 67, 69, 71, 73, 74]),
      pratica: { ex: 'esc62' } },
    { id: 'escSol', titulo: 'Escala de Sol maior',
      texto: `<p>Começa na corda Sol solta. Nas cordas Sol e Ré usa o 2º dedo alto (Si e Fá♯) e termina no 3º dedo da corda Ré.</p>`,
      sons: () => ouvir('ouvir a escala de Sol', [55, 57, 59, 60, 62, 64, 66, 67]),
      pratica: { ex: 'esc55' } },
    { id: 'escLa', titulo: 'Escala de Lá maior',
      texto: `<p>Começa na corda Lá solta e sobe para a corda Mi. Usa três sustenidos: Dó♯, Fá♯ e Sol♯. Na corda Mi, o 3º dedo também fica alto, colado no lugar do 4º, para o Sol♯.</p>`,
      sons: () => ouvir('ouvir a escala de Lá', [69, 71, 73, 74, 76, 78, 80, 81]),
      pratica: { ex: 'esc69' } },
    { id: 'armadura', titulo: 'Sustenidos de cada escala',
      texto: `<p>Cada escala tem os seus sustenidos, que aparecem na <strong>armadura</strong>: Dó maior não tem nenhum, Sol maior tem <strong>Fá♯</strong>, Ré maior <strong>Fá♯ e Dó♯</strong>, Lá maior <strong>Fá♯, Dó♯ e Sol♯</strong>.</p>
        <p>Cada sustenido novo é um dedo que fica alto. Sabendo a armadura, a mão já se arruma antes de começar.</p>`,
      pratica: { quiz: ['armadura', 'altoBaixo', 'armadura', 'armadura', 'altoBaixo', 'armadura', 'armadura', 'altoBaixo'] } },
  ] },
  { nome: 'Primeiras músicas', licoes: [
    { id: 'brilha', titulo: 'Brilha, brilha, estrelinha',
      texto: `<p>A primeira música de muitos violinistas. Fica nas cordas <strong>Lá e Mi</strong>: Lá Lá Mi Mi Fá♯ Fá♯ Mi, Ré Ré Dó♯ Dó♯ Si Si Lá.</p>
        <p>Cada nota se repete duas vezes: use isso para conferir a afinação na segunda.</p>`,
      sons: () => ouvir('ouvir a melodia', [69, 69, 76, 76, 78, 78, 76, 74, 74, 73, 73, 71, 71, 69]),
      pratica: { ex: 'mel1' } },
    { id: 'ode', titulo: 'Ode à alegria',
      texto: `<p>A melodia de Beethoven anda quase só por notas vizinhas, nas cordas <strong>Ré e Lá</strong>, com o 2º dedo alto (Fá♯).</p>`,
      sons: () => ouvir('ouvir a melodia', [66, 66, 67, 69, 69, 67, 66, 64, 62, 62, 64, 66, 66, 64, 64]),
      pratica: { ex: 'mel2' } },
    { id: 'parabens', titulo: 'Parabéns a você',
      texto: `<p>Em Sol maior, com saltos maiores e o <strong>2º dedo baixo</strong> na corda Lá, para o Dó natural do final.</p>`,
      sons: () => ouvir('ouvir a melodia', [62, 62, 64, 62, 67, 66, 62, 62, 64, 62, 69, 67]),
      pratica: { ex: 'mel3' } },
    { id: 'hino', titulo: 'Tocando um hino',
      texto: `<p>Você já sabe o suficiente para tocar um hino. Na aba <strong>Hinos</strong>:</p>
        <p>1. Escolha um hino curto e toque <strong>só a 1ª estrofe</strong>, com a velocidade em 60% a 70%.<br>2. Deixe o órgão fazer a introdução e acompanhar: ele ajuda a manter o tempo.<br>3. Quando ficar fácil, aumente a velocidade ou toque o hino inteiro.</p>
        <p>Volte ao <strong>Treino de dedos</strong> sempre que quiser: há escalas maiores e menores, arpejos e o braço todo misturado.</p>`,
      pratica: { ir: '#hinos', rotulo: 'Ir para os hinos' } },
  ] },
];
const LICOES = MODULOS.flatMap(m => m.licoes);

// ---------- Progresso ----------
const trilha = Object.assign({ feitas: {}, atual: LICOES[0].id }, loja.ler('trilha', {}));
const salvarTrilha = () => loja.gravar('trilha', trilha);
const exercicioBom = id => Object.entries(loja.ler('recordes', {})).some(([k, v]) => k.startsWith(`dedos|violino|${id}|`) && v.estrelas >= 2);
const feita = l => !!trilha.feitas[l.id] || (l.pratica.ex && exercicioBom(l.pratica.ex));
const licaoAtual = () => LICOES.find(l => l.id === trilha.atual) || LICOES[0];
let voltaTrilha = null;      // lição que mandou para o Treino de dedos

function renderAprender() { renderListaLicoes(); renderLicao(); }
function renderListaLicoes() {
  const atual = licaoAtual(), n = LICOES.filter(feita).length;
  $('aProgresso').innerHTML = `<b>${n} de ${LICOES.length}</b> lições concluídas<span class="barra"><i style="width:${n / LICOES.length * 100}%"></i></span>`;
  let k = 0;
  $('aLicoes').innerHTML = MODULOS.map(m => `<h2>${m.nome}</h2><ol class="licoes">${m.licoes.map(l => {
    k++;
    return `<li><button class="licao${l === atual ? ' ativa' : ''}${feita(l) ? ' feita' : ''}" data-licao="${l.id}"><span class="num">${feita(l) ? '✓' : k}</span><span>${l.titulo}</span></button></li>`;
  }).join('')}</ol>`).join('');
}

function renderLicao() {
  const l = licaoAtual(), i = LICOES.indexOf(l), mod = MODULOS.find(m => m.licoes.includes(l));
  const p = l.pratica, ex = p.ex && exerciciosDe('violino').find(e => e.id === p.ex);
  $('aLicao').innerHTML = `
    <p class="sobre">${mod.nome} · lição ${i + 1} de ${LICOES.length}${feita(l) ? ' · <span class="ok">concluída ✓</span>' : ''}</p>
    <h2 class="a-titulo">${l.titulo}</h2>
    <div class="a-texto">${l.texto}</div>
    ${l.sons ? `<div class="a-sons">${l.sons()}</div>` : ''}
    ${l.figura ? `<figure class="a-figura"><canvas id="aFigura"></canvas>${l.legenda ? `<figcaption>${l.legenda}</figcaption>` : ''}</figure>` : ''}
    <section class="a-pratica" id="aPratica">
      <h3>Prática</h3>
      ${p.quiz ? `<p>Responda ${p.quiz.length} perguntas. Para concluir a lição, acerte pelo menos ${Math.ceil(p.quiz.length * 0.75)}.</p><button class="principal" id="aQuiz">Começar as perguntas</button>`
        : p.ex ? `<p><strong>${ex.nome}</strong>: ${ex.desc}</p><p class="nota">No Treino de dedos, com o violino e o microfone. Use fone de ouvido se o botão Ouvir atrapalhar. A lição fica concluída com 2 estrelas ou mais.</p>
          <button class="principal" id="aPraticar">Praticar no Treino de dedos</button>${p.quiz2 ? ` <button class="secundario" id="aQuiz">Ou responda perguntas</button>` : ''}`
        : `<button class="principal" id="aIr">${p.rotulo}</button>`}
    </section>
    <nav class="a-nav">
      ${i > 0 ? `<button class="link" data-licao="${LICOES[i - 1].id}">← ${LICOES[i - 1].titulo}</button>` : '<span></span>'}
      ${i < LICOES.length - 1 ? `<button class="link" data-licao="${LICOES[i + 1].id}">${LICOES[i + 1].titulo} →</button>` : ''}
    </nav>`;
  if (l.figura) desenharFigura($('aFigura'), l.figura());
  $('aQuiz')?.addEventListener('click', () => comecarQuiz(l));
  $('aPraticar')?.addEventListener('click', () => {
    obterAudio(); op.inst = 'violino'; salvarOpcoes(); tOp.ex.violino = p.ex; salvarTreino(); voltaTrilha = l.id; location.hash = '#dedos';
  });
  $('aIr')?.addEventListener('click', () => { trilha.feitas[l.id] = true; salvarTrilha(); op.inst = 'violino'; salvarOpcoes(); location.hash = p.ir; });
}

function escolherLicao(id, rolar) {
  silenciar(); Qz.ativo = false;
  trilha.atual = id; salvarTrilha(); renderAprender();
  if (rolar) $(innerWidth <= 860 ? 'aLicao' : 'painelAprender').scrollIntoView({ behavior: 'smooth' });
}
$('aLicoes').addEventListener('click', e => { const b = e.target.closest('[data-licao]'); if (b) escolherLicao(b.dataset.licao, innerWidth <= 860); });
$('aLicao').addEventListener('click', e => {
  const nav = e.target.closest('.a-nav [data-licao]'); if (nav) { escolherLicao(nav.dataset.licao, true); return; }
  const b = e.target.closest('.ouvir'); if (!b) return;
  obterAudio(); silenciar();
  const t = audio.currentTime + 0.05;
  b.dataset.som.split(' ').map(Number).forEach((m, k) => tocarCorda(m, t + k * 0.55, 0.48, 0.09));
});

// volta do Treino de dedos: conclui a lição e oferece o caminho de volta
function aoTerminarTreino(ex, estrelas) {
  const l = LICOES.find(x => x.id === voltaTrilha);
  if (!l || l.pratica.ex !== ex.id || op.inst !== 'violino') return;
  if (estrelas >= 2) { trilha.feitas[l.id] = true; salvarTrilha(); }
  const prox = LICOES[LICOES.indexOf(l) + 1];
  const div = document.createElement('div');
  div.className = 'a-volta';
  div.innerHTML = estrelas >= 2 ? `<p><strong>Lição "${l.titulo}" concluída.</strong></p><button class="principal">Voltar para a trilha${prox ? ': ' + prox.titulo : ''}</button>`
    : `<p>Para concluir a lição "${l.titulo}", faça 2 estrelas ou mais. Repita o exercício, use o rigor leve, ou volte para reler a explicação.</p><button class="secundario">Voltar para a lição</button>`;
  div.querySelector('button').addEventListener('click', () => { voltaTrilha = null; trilha.atual = estrelas >= 2 && prox ? prox.id : l.id; salvarTrilha(); location.hash = '#aprender'; });
  $('tRelatorio').prepend(div);
}

// ---------- Quiz ----------
const Qz = { ativo: false, l: null, perguntas: [], i: 0, certas: 0, respondida: false };

function comecarQuiz(l) {
  const lista = l.pratica.quiz || [...l.pratica.quiz2, ...l.pratica.quiz2, ...l.pratica.quiz2, ...l.pratica.quiz2].slice(0, 8);
  Object.assign(Qz, { ativo: true, l, i: 0, certas: 0, lista, perguntas: lista.map(k => Q[k]()) });
  // nada de duas perguntas iguais seguidas
  for (let k = 1; k < Qz.perguntas.length; k++) for (let t = 0; t < 5 && Qz.perguntas[k].p === Qz.perguntas[k - 1].p; t++) Qz.perguntas[k] = Q[lista[k]]();
  renderPergunta();
}

function renderPergunta() {
  const q = Qz.perguntas[Qz.i];
  Qz.respondida = false;
  q.opcoes = q.opcoes || embaralhar([q.certa, ...q.erradas.slice(0, 3)]);
  $('aPratica').innerHTML = `
    <h3>Pergunta ${Qz.i + 1} de ${Qz.perguntas.length}</h3>
    <p class="a-pergunta">${q.p}</p>
    <div class="a-opcoes">${q.opcoes.map((o, k) => `<button data-op="${k}">${o}</button>`).join('')}</div>
    <p class="a-explica" id="aExplica"></p>
    <button class="principal" id="aProxima" hidden>${Qz.i + 1 < Qz.perguntas.length ? 'Próxima' : 'Ver o resultado'}</button>`;
  $('aPratica').querySelector('.a-opcoes').addEventListener('click', e => {
    const b = e.target.closest('[data-op]'); if (!b || Qz.respondida) return;
    Qz.respondida = true;
    const escolha = q.opcoes[Number(b.dataset.op)], certo = escolha === q.certa;
    if (certo) Qz.certas++;
    $('aPratica').querySelectorAll('[data-op]').forEach(x => {
      const o = q.opcoes[Number(x.dataset.op)];
      x.classList.toggle('certa', o === q.certa); x.classList.toggle('errada', x === b && !certo); x.disabled = true;
    });
    $('aExplica').innerHTML = `<b>${certo ? 'Certo!' : 'Não é essa.'}</b> ${q.explica}`;
    $('aExplica').className = 'a-explica ' + (certo ? 'ok' : 'erro');
    $('aProxima').hidden = false; $('aProxima').focus();
  });
  $('aProxima').addEventListener('click', () => { if (++Qz.i < Qz.perguntas.length) renderPergunta(); else fimQuiz(); });
}

function fimQuiz() {
  const l = Qz.l, n = Qz.perguntas.length, ok = Qz.certas >= Math.ceil(n * 0.75), prox = LICOES[LICOES.indexOf(l) + 1];
  Qz.ativo = false;
  if (ok) { trilha.feitas[l.id] = true; salvarTrilha(); }
  $('aPratica').innerHTML = `
    <h3>Resultado</h3>
    <p class="a-pergunta">${Qz.certas} de ${n} certas. ${ok ? 'Lição concluída!' : `Faltou pouco: precisa de ${Math.ceil(n * 0.75)}. Releia a explicação e tente de novo.`}</p>
    ${ok && prox ? `<button class="principal" data-licao-prox="${prox.id}">Próxima lição: ${prox.titulo}</button>` : ''}
    <button class="${ok && prox ? 'secundario' : 'principal'}" id="aDeNovo">Responder de novo</button>`;
  $('aDeNovo').addEventListener('click', () => comecarQuiz(l));
  $('aPratica').querySelector('[data-licao-prox]')?.addEventListener('click', e => escolherLicao(e.target.dataset.licaoProx, true));
  if (ok) renderListaLicoes();
}

// ---------- Figura: o braço do violino em pé, como o violinista vê ----------
function desenharFigura(c, fig) {
  const dpr = devicePixelRatio || 1, W = Math.min(c.parentElement.clientWidth || 320, 360), H = 360;
  if (!W) return;
  c.style.width = W + 'px'; c.style.height = H + 'px';
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const topo = 58, base = H - 12, maxOff = 7.6;
  const K = (base - topo) / (1 - 2 ** (-maxOff / 12));
  const Yo = o => topo + K * (1 - 2 ** (-o / 12));
  const posY = o => o <= 0.05 ? topo - 22 : Yo(o - 0.3);
  const xs = i => W * (0.2 + i * 0.2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1f1b16';
  ctx.beginPath(); ctx.moveTo(W * 0.1, topo); ctx.lineTo(W * 0.9, topo); ctx.lineTo(W * 0.95, H); ctx.lineTo(W * 0.05, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dfcc'; ctx.fillRect(W * 0.08, topo - 6, W * 0.84, 6);
  ctx.strokeStyle = '#ffffff14'; ctx.lineWidth = 1;
  for (let o = 1; o <= 7; o++) { const y = Math.round(Yo(o)) + 0.5; ctx.beginPath(); ctx.moveTo(W * 0.1, y); ctx.lineTo(W * 0.9, y); ctx.stroke(); }
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = '#9d9383'; ctx.lineWidth = 3 - i * 0.5;
    ctx.beginPath(); ctx.moveTo(xs(i), topo); ctx.lineTo(xs(i), H); ctx.stroke();
    ctx.fillStyle = '#1d1915'; ctx.font = `600 14px ${SERIF}`; ctx.fillText(CORDA_PT[i], xs(i), 12);
  }
  for (const m of fig.marcas || []) {
    const x = xs(m.corda), y = posY(m.off), solta = m.off === 0, dedo = VIOLINO.dedos[m.off];
    const txt = fig.nomes || solta ? nomeDe(VIOLINO.cordas[m.corda] + m.off) : String(dedo);
    const r = 14;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    if (solta) { ctx.fillStyle = '#f3ede1'; ctx.fill(); ctx.strokeStyle = '#1d1915'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#1d1915'; }
    else { ctx.fillStyle = m.destaque ? '#d9a441' : '#722434'; ctx.fill(); ctx.fillStyle = m.destaque ? '#1d1915' : '#f3ede1'; }
    ctx.font = `700 ${txt.length > 3 ? 9 : txt.length > 2 ? 10 : txt.length > 1 ? 11 : 14}px ${SANS}`;
    ctx.fillText(txt, x, y + 1);
    if (fig.nomes && !solta) { ctx.fillStyle = '#c9bfae'; ctx.font = `600 10px ${SANS}`; ctx.fillText(dedo, x + r + 7, y + 1); }
  }
}
addEventListener('resize', () => { if (location.hash === '#aprender' && $('aFigura')) { const l = licaoAtual(); if (l.figura) desenharFigura($('aFigura'), l.figura()); } });
