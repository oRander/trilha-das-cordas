# 🎻 Trilha das Cordas

Jogo de ritmo para **violino, viola, violoncelo e contrabaixo** com os hinos do Hinário 5. As notas da sua voz descem por quatro pistas, uma para cada corda do instrumento. Cada nota mostra o **dedo** (0 = corda solta, 1 a 4) e o **nome da nota**. O órgão faz a introdução e acompanha você com as outras vozes.

**Jogue:** https://orander.github.io/trilha-das-cordas/

## Como jogar

- **🎤 Com microfone:** você toca no instrumento de verdade. O jogo escuta e confere se a nota está certa, se entrou no tempo e se está afinada. Use fones de ouvido para o microfone escutar só você, e não o órgão.
- **⌨️ Sem microfone:** toque a corda certa no teclado (`D` `F` `J` `K`, da corda mais grave para a mais aguda) ou na tela. A melodia soa quando você acerta.
- `Esc` ou `Espaço` pausam o jogo.

## Recursos

- Os 480 hinos e 6 coros do Hinário 5, com busca por número ou nome
- Quatro instrumentos, com as cordas e a dedilhação da 1ª posição de cada um:
  - **Violino:** Sol Ré Lá Mi
  - **Viola:** Dó Sol Ré Lá
  - **Violoncelo:** Dó Sol Ré Lá
  - **Contrabaixo:** Mi Lá Ré Sol (soa uma oitava abaixo do escrito)
- Escolha da voz que você toca: soprano, contralto, tenor ou baixo
- Notas acima da 1ª posição aparecem com ↑
- Órgão sintetizado que faz a introdução do hino (até o sinal *) e acompanha com as outras vozes. Há uma opção para o órgão tocar também a sua voz, para aprender a melodia
- Velocidade de 50% a 100% do andamento do hino
- Só a 1ª estrofe ou o hino inteiro, com uma pausa entre as estrofes (1 tempo, 2 tempos ou 1 compasso) e a contagem na tela para a próxima entrar
- Pontos, combo com multiplicador (até ×4), bônus de afinação no modo microfone, estrelas e recorde por hino

## Onde pôr o dedo

Ao lado das pistas, um pedaço do braço do instrumento mostra o lugar exato do dedo na próxima nota: a corda, o dedo e a distância real da pestana, e em pontilhado a nota seguinte. No celular ele aparece menor, numa faixa à direita. Nos vídeos também.

## Clássicas

Uma aba com temas famosos em domínio público, para tocar do mesmo jeito que os hinos:

1. Ode à alegria (Beethoven)
2. Minueto em Sol (Petzold, atribuído a Bach)
3. Cânone em Ré (Pachelbel)
4. Für Elise (Beethoven)
5. Largo do Novo Mundo (Dvořák)
6. O Lago dos Cisnes (Tchaikovsky)
7. Marcha turca (Mozart)
8. Ah, vous dirai-je, maman (Mozart)

São versões simplificadas, só o tema principal, numa voz e na 1ª posição. O órgão toca os acordes. Nos instrumentos graves, a melodia desce de oitava. As músicas ficam escritas em texto no `classicas.js` (notas como `F#4q`, compassos separados por `|`), então é fácil acrescentar outras.

## Aprender

Uma trilha de 19 lições para quem está começando no violino, em quatro partes:

- **Primeiros passos:** o violino e o arco, as quatro cordas e as sete notas
- **Os dedos:** tom e semitom, o 1º dedo, o padrão de Ré maior (2º dedo alto), onde fica cada nota, o 4º dedo, o padrão de Sol maior (2º dedo baixo) e quando o 2º dedo é alto ou baixo
- **Escalas:** Ré, Sol e Lá maior, e os sustenidos de cada uma
- **Primeiras músicas:** três melodias e o caminho para tocar o primeiro hino

Cada lição tem uma explicação curta, o braço desenhado com o lugar dos dedos e botões para ouvir. No fim vem a prática: um quiz ali mesmo (acerte 75% para concluir) ou um exercício do Treino de dedos (2 estrelas para concluir). O progresso fica salvo no aparelho.

## Treino de dedos

Uma aba para treinar o lugar de cada dedo, com o microfone:

- Uma nota por vez, com a corda, o dedo (alto ou baixo) e o lugar dele desenhado no braço do instrumento. Enquanto você toca, uma marca mostra onde o seu dedo está em relação ao alvo
- Para passar, é preciso segurar a nota afinada até a barra encher
- O treino mede onde o dedo cai na primeira tentativa, antes de corrigir. Só conta como "certa de primeira" se o dedo já cair no lugar
- Três níveis de rigor: leve (±25 cents), normal (±15 cents) e exigente (±8 cents)
- Exercícios por padrão de dedos (2º dedo alto, 2º dedo baixo, 1º dedo baixo, 4º dedo...), escalas e tudo misturado, para os quatro instrumentos
- No violino e na viola, também escalas de Fá e Si♭ maior, uma escala em duas oitavas, escalas menores e arpejos
- Três melodias para começar, em todos os instrumentos: Brilha, brilha, estrelinha; Ode à alegria; e Parabéns a você. As notas vão na ordem da música
- Relatório no final, dedo por dedo: se ele cai no lugar, alto, baixo ou cada vez num lugar, com a dica do que corrigir

Funciona direto no navegador, sem instalar nada. Os recordes ficam salvos no próprio aparelho.

## Vídeos dos hinos

O jogo tem um modo vídeo, em que o hino toca sozinho em 1920×1080: as notas descem e acendem a corda na hora certa, o órgão acompanha e a melodia soa num timbre de corda. Há uma abertura com o título e um fecho com o link do jogo.

- **Prévia:** abra `index.html?video=h12&inst=violino` e clique na tela. Também aceita `voz` (0 a 3), `vel`, `estrofes` (`1` ou `todas`), `pausa` e `melodia` (`corda`, `orgao` ou `nenhuma`). Coros são `c1` a `c6`.
- **Gravar em MP4:** na pasta `video/`, rode `npm install` uma vez e depois, por exemplo:

```
node gravar.mjs 1-10 --inst violino
node gravar.mjs todos --inst violoncelo --paralelo 3
node gravar.mjs classicas --inst violino
```

Os vídeos saem em `video/saida/<instrumento>/`, cada um com um `.txt` de título e descrição para o YouTube. Um vídeo que já existe é pulado (use `--refazer` para gravar de novo). Precisa do Google Chrome instalado. O ffmpeg vem junto pelo npm.

## Créditos

As partituras do Hinário 5 em MuseScore são do projeto [ccb-hinario-5-do](https://github.com/eneiasramos/ccb-hinario-5-do), de Enéias Ramos de Melo. Elas são buscadas na hora em que você joga e não ficam guardadas neste repositório.
