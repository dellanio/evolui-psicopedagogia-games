# Evolui · Escola de descobertas

[Piloto original](https://evolui-piloto-01.dellanio-web.chatgpt.site) · [Como executar esta versão](#desenvolvimento)

A sala circular e o Jardim da Ciranda usam duas cenas Three.js com o mesmo renderizador. A sala tem oito lugares fixos para os brinquedos principais. Arraste para olhar, toque no chão para andar ou use as setas da sala para percorrer as estações. Tanto a placa quanto o próprio brinquedo iniciam a atividade. É possível brincar com toques sucessivos, sem arrastar, sem limite de tempo e com o som desligado.

## Controles

No canto superior esquerdo ficam a seta de retorno, a seta circular para recomeçar e os três pontos de nível. O primeiro toque no botão de nível muda a dificuldade e reinicia a atividade. No lado direito, a mão repete o exemplo e o botão de pausa conserva a jogada. O primeiro toque durante a demonstração já conta. O exemplo usa peças separadas da partida.

A seta de retorno também interrompe a aproximação. A câmera volta à posição original e o foco retorna ao controle anterior. Se a tela tiver girado, o enquadramento assistido se adapta à nova proporção.

- **Teclado** — Use as setas ou WASD, Tab para percorrer as ações, Enter ou espaço para ativar e Esc para pausar.
- **Preferências** — Na sala, toque em uma janela ou pressione Esc. A pausa dá acesso a som, volume, animações, movimento da câmera e exploração assistida ou livre. Os sons dos brinquedos começam desligados. A fala de Minha Voz tem controle próprio. As preferências ficam no navegador. Com redução de movimento do sistema, a câmera muda de posição diretamente e o exemplo apresenta dois estados estáticos.
- **Alternativa acessível** — A opção “Ver todos os jogos” abre a lista. Quando o WebGL está indisponível, a lista dá acesso às mesmas atividades em HTML. Os controles do modo imersivo mantêm nomes acessíveis e foco de teclado.

## Jardim da Ciranda

Toque na porta verde entre a raposa e o trem. A porta abre para dentro e a câmera atravessa a entrada. **Pular animação** leva direto às estantes. O jogo também faz o trajeto instantaneamente com redução de movimento no aparelho ou com animações ou movimento da câmera desativados nos ajustes.

O jardim tem 35 cartões em seis estantes, organizadas em três pares. Na horizontal, duas estantes ficam lado a lado. Na vertical, uma fica acima da outra. Cada estante tem seis nichos com espaço para um cartão ilustrado e seu título. Um toque na figura ou no nome abre o jogo. A seta de retorno recupera a mesma vista. Para ampliar os cartões, toque no letreiro da estante ou em **Ampliar estante**. Use as setas para alternar entre estantes e **Ver estantes** para recuperar a vista geral. A escola ao fundo e o botão **Sala** levam de volta à sala.

| Na primeira visita | Cartões |
| --- | --- |
| Descobertas | Onde está a bolinha?, Jogo da Memória, Adivinhe a Sombra, Sequência Musical, Quebra-cabeça e Lógica |
| Dia a dia | Meu Dia, Como Estou, Respira Comigo, Minhas Frases, Construção em Dupla e Ninhos de Contar |
| Mais jogos · 3 | Cadê o Tatu?, Correio de Figuras, Pomares Gêmeos, Ponte dos Números, Caixa da Quitanda e Relógio da Praça |
| Mais jogos · 4 | Mala de Sol e Chuva, Quem Usa Isso?, Varal de Pistas, Fábrica de Palavras, Lupa dos Sentidos e Quem Fez Esse Som? |
| Mais jogos · 5 | Batuque do Quintal, Teatro de Sombras, Rola ou Para?, Casa de Bolso, Cena Seguinte e Oficina de Metades |
| Mais jogos · 6 | Retalhos da Vila, Da Horta à Cesta, Histórias de Dois Finais, Ateliê de Estampas e O Que Mudou? |

Jogo da Memória é um atalho para o nível 2 de Oficina dos Pares. Em Sequência Musical, as flores mostram a ordem mesmo com o som desligado. Meu Dia usa uma rotina de exemplo. É possível marcar ou desmarcar uma etapa durante a atividade. Como Estou aceita mais de um sentimento. Respira Comigo inclui uma opção de silêncio. Minhas Frases combina até três figuras e deixa a criança escolher quando falar. Os pedidos rápidos continuam em Minha Voz na sala.

### Painel de brincadeiras

As 24 atividades usam Three.js nos três níveis. O filtro **Pilotos 3D** reúne três atividades nos três níveis. Em **Ninhos de Contar**, toque nas aves para numerá-las. Em **Cadê o Tatu?**, escolha o círculo que corresponde à posição pedida. Em **Caixa da Quitanda**, toque no produto para girar, use a gaveta para pagar e toque no balcão para devolver uma peça. Para devolver uma peça específica, toque nela na área de pagamento.

As outras 21 atividades usam os módulos de `src/atlas/volume`. Árvores, brinquedos, instrumentos e peças da rampa são modelos geométricos. Páginas, tecidos e cenas ilustradas usam malhas em relevo com as ilustrações locais como textura. As pistas de texto, os controles, o traço livre e as fotos da horta continuam em 2D.

O palco de Three.js usa câmera ortográfica alinhada aos botões acessíveis. Sem WebGL 2 ou após perda do contexto gráfico, a partida continua com as ilustrações. As animações de toque respeitam os ajustes do jogo e a preferência de movimento reduzido. As cenas são geradas localmente e não baixam modelos.


Toque em **Painel** na sala 3D ou no menu de pausa. O link direto é `/#painel` (na vitrine, `/evolui/#painel`). O endereço anterior `/#atlas` continua funcionando. Use os filtros por tema para mostrar parte das 24 fichas. Toque no nome **evolui** para entrar na sala 3D ou use **Ver todo o acervo** para ir à lista completa.

A janela de cada jogo aceita teclado e toque. Os números de 1 a 3 selecionam a dificuldade e recomeçam a atividade. A mão mostra uma dica, a seta circular reinicia a partida e o alto-falante controla o som. Esc alterna a pausa e **Voltar** fecha a janela. A dificuldade escolhida dentro da janela vale para aquela partida. Os registros de desenhos, sentimentos e tentativas não são gravados.

Há vinte jogos e quatro modos que também podem ser abertos pela pausa de um brinquedo. Fechar o modo recupera a partida de origem.

| Brinquedo | Modo |
| --- | --- |
| Mercado das Escolhas | Da Horta à Cesta |
| Histórias e Emoções | Histórias de Dois Finais |
| Trilhas e Desenhos | Ateliê de Estampas |
| Oficina dos Pares | O Que Mudou? |

O Ateliê envia uma criação a Retalhos da Vila. As histórias permitem criar um recado no Correio de Figuras no terceiro nível. Os efeitos do quintal são sínteses curtas geradas localmente por Web Audio. A narração das histórias é opcional e depende de uma voz do navegador. As instruções escritas e as pistas visuais permanecem disponíveis sem áudio.

O [plano das 24 atividades](docs/superpowers/plans/2026-12-27-atlas-24.md) reúne as referências do Atlas, as mecânicas, a progressão e os critérios de teste. Os tabuleiros mantêm os controles em HTML e uma versão ilustrada em SVG. Da Horta à Cesta também usa imagens fotorrealistas geradas para o jogo e incorporadas como WebP.

### Organizar os jogos

1. Na sala, toque em pausa no tapete. No jardim, use a pausa do canto superior direito. Escolha **Organizar jogos · Adultos**.
2. Selecione quem sai e quem entra na sala e toque em **Trocar**. O jogo que saiu passa para a posição ocupada pelo outro na estante.
3. Para um jogo de outro site, digite o título e um endereço HTTPS de confiança. Toque em **Adicionar**. Ao preencher a última estante, o próximo cadastro cria outra automaticamente. As setas da visão geral percorrem pares de estantes. Para remover um link que esteja na sala, mova-o primeiro para o jardim.
4. Use **Desfazer** para reverter a última ação ou **Cancelar** para descartar todas as mudanças da edição. **Salvar alterações** guarda a seleção e os links neste navegador, na chave local `evolui-acervo-v1`. Limpar os dados do site apaga essa configuração.

Os cartões com globo apresentam o domínio de destino. A opção inicial é **Ficar aqui**. **Abrir o site** usa outra aba. A confirmação é um aviso, sem senha ou verificação de idade. O adulto deve conferir o conteúdo antes do cadastro. A escola não controla o que acontece em sites externos. Nenhum endereço externo vem pré-cadastrado.

## O que muda nos três níveis

| Estação | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| Jardim Sensorial | 3 flores | 4 flores | 5 flores |
| Oficina dos Pares | 2 pares à vista | 3 pares de memória | Objetos que se usam juntos |
| Estação das Formas | 3 formatos | 4 encaixes com marcas | Completar o padrão do trem |
| Minha Rotina | Escovar os dentes | Lavar as mãos | Arrumar a mochila |
| Mercado das Escolhas | 3 produtos, escolher 1 | 4 produtos, até 2 | 5 produtos, até 3 |
| Histórias e Emoções | 1 situação | 2 situações | 3 situações |
| Minha Voz | Pedidos | Respostas | Lanche |
| Trilhas e Desenhos | 4 passos | 6 passos | 9 passos |

O Jardim Sensorial é livre. No mercado, a palma aberta permite recusar. Em Histórias e Emoções, podem coexistir sentimentos diferentes e há a opção “Não sei”. Na mochila, livro, estojo e garrafa podem entrar em qualquer ordem entre abrir e fechar.

## Minha Voz · Ciranda

Toque no passarinho entre o mercado e a tartaruga ou na placa Minha Voz. A prancha sempre abre em **Pedidos**, independentemente da dificuldade dos outros jogos. Um toque em qualquer parte da peça exibe a mensagem completa e, se a voz estiver ligada, fala a frase. O pedido permanece à vista até ser trocado ou limpo. A figura **Pausa** comunica um pedido de descanso. Para suspender a atividade, use o botão do canto superior direito.

| Figura | O que a criança comunica |
| --- | --- |
| Copo de água | Quero água. |
| Mão com coração | Preciso de ajuda. |
| Duas barras em feltro | Quero uma pausa. |

O botão com três pontos alterna entre **Pedidos**, **Respostas** (também inclui Sim, Não e Mais) e **Lanche** (água, suco, leite, pão, maçã e banana). O nível das outras atividades permanece igual. No modo acessível, use o seletor de prancha. Não há acerto, erro, pontuação, limite de tempo ou tela de conclusão.

- **Voz ligada** permite silenciar a fala. O navegador guarda apenas a preferência de voz desta atividade. A primeira visita começa com a fala ligada.
- **Repetir** reproduz a frase atual. Um novo pedido interrompe o anterior. **Limpar** interrompe a fala e desfaz a seleção.
- A implementação usa a síntese do navegador e prioriza uma voz local em português brasileiro. A reprodução depende das vozes disponíveis e algumas podem exigir internet. O jogo mantém a mensagem escrita mesmo quando a voz falha. Não solicita microfone nem registra os pedidos.
- A mão na barra superior mostra um exemplo visual, sem falar por conta própria.

## Carregamento

O HTML já contém a flor do tapete e a mensagem de carregamento antes da importação de Three.js. A sala e o jardim são preparados em etapas, e o jardim só é montado ao primeiro acesso. As atividades e modos alternativos compartilham o indicador de espera. Nas trocas rápidas ele fica oculto para evitar flashes. O indicador não simula uma porcentagem. Após uma espera longa fica disponível a opção de recarregar.

Durante a travessia, o renderizador limita a quantidade de pixels e usa uma textura temporária do jardim gerada pela câmera 3D. A câmera do jardim assume o movimento na soleira. Ao chegar, a imagem volta à resolução de jogo e a textura temporária é descartada.

## Desenvolvimento

Projeto ES modules com Three.js e Vite. Use Node.js 24 e npm. O servidor de desenvolvimento fica em localhost.

```sh
npm ci
npm run dev
```

A compilação gera a pasta estática `dist`. Em publicação estática, inclua a licença de Three.js ao distribuir a biblioteca. O comando `npm run portable` gera duas versões independentes para uso local com a licença incorporada. `dist/Evolui-3D.html` começa na sala e `dist/Evolui-Atlas.html` começa nas 24 atividades.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run test:atlas
npm run test:scene
npm run test:cycles
npm run portable
npm run test:portable
npm run test:atlas-offline
npm run test:pilotos
npm run test:volume
```

Se já houver um Chromium compatível, defina `CHROMIUM_PATH` para indicar o executável. Para salvar as capturas da matriz, use `SHOTS=1` e defina `SMOKE_OUT` com um diretório de saída. As suítes de navegador usam os arquivos da compilação local. A suíte de câmeras controla o tempo de cada quadro para comparar a saída antes e depois da viagem.

- `test:browser` percorre as 24 combinações da sala e os 35 cartões do jardim por toque, verifica acesso pelo brinquedo e pela placa, tamanho e separação dos alvos, ajuda, pausa, tentativas, repetição, retorno e alternativa sem WebGL.
- `test:atlas` joga os três níveis das 24 atividades sem WebGL e cobre os atalhos de modo e as transferências de conteúdo entre jogos. Defina a variável de ambiente `ATLAS_GL=1` para jogar os mesmos percursos com WebGL 2.
- `test:volume` abre os 72 percursos da versão portátil offline com WebGL 2 em larguras de 900, 390 e 320 px. Confere as cenas, as dicas das 21 novas conversões e o espaço horizontal. Simula perda do contexto gráfico durante uma partida de Correio e testa o envio do bilhete depois da troca para SVG.
- `test:pilotos` exige Chromium com WebGL 2 e a versão gerada por `npm run portable`. Percorre as 25 rodadas com toque em larguras de 390, 1024 e 320 px. A inspeção em tablet físico continua necessária.
- `test:atlas-offline` carrega a versão portátil do Atlas em modo avião, testa os filtros e abre os 72 percursos. Verifica também a pausa, a volta, o reinício e o acesso ao acervo.
- `test:scene` registra a ida, a demonstração, o encaixe e a volta em três tamanhos de tela. Compara as imagens da sala e testa o cancelamento durante a entrada.
- `test:cycles` verifica seis entradas no trem, teclado, giro da tela, preservação do foco, toques repetidos, áudio opcional e liberação de recursos observados via WebGL.
- `test:portable` abre a cópia local com a rede desligada e exercita a sala e a lista.

A automação verifica interações, estados e enquadramentos. A compreensão sem leitura e o conforto de uso precisam de observação com crianças e responsáveis em aparelhos reais.

## Organização

A navegação está em `src/school-scene.mjs` e o cenário em `src/room/`. Os módulos em `src/games/` fornecem as regras e a apresentação alternativa. Em `src/play/`, o módulo `stage.mjs` cuida da câmera e do ciclo da partida, `controls.mjs` posiciona os alvos acessíveis sobre os objetos projetados e `guide.mjs` produz os exemplos em miniatura. As peças são modeladas em código e a cena só solicita quadros enquanto há algo a atualizar.

O catálogo do Atlas fica em `src/atlas/catalog.mjs`. A janela em `src/atlas/host.mjs` carrega uma família por vez e encerra os recursos do tabuleiro na troca de nível, no reinício ou na saída. Cada família exporta os jogos por ID. O diretório de temas está em `src/atlas/directory.mjs`.

### Como incluir uma atividade interna

Mantenha os oito lugares da sala em `src/catalog.mjs`. Registre as atividades adicionais com IDs únicos e estáveis em `src/outdoor/catalog.mjs`. A ordem é opcional. `collection()` preserva a seleção gravada e acrescenta os novos IDs ao jardim. Na visão geral, só duas estantes ficam montadas por vez. Ao ampliar, apenas a estante selecionada fica montada.

- Para um atalho, siga o exemplo de `memoria`. Defina `launch` com o ID de um jogo disponível e `level` para abrir o modo desejado.
- Para uma mecânica nova, implemente a regra de início e ação em `src/play/rules.mjs` e o tabuleiro em `src/play/stations.mjs`. Forneça a apresentação acessível em `src/games/<id>.mjs` ou integre uma das famílias de `src/outdoor/accessible.mjs`. Para jogos educativos e de cotidiano, as regras e os tabuleiros de cada família já são compartilhados.
- Modele o cartão em `src/outdoor/emblems.mjs`. Ele também é usado no suporte da sala ao promover a atividade. Para personalizar o brinquedo e a placa, use `src/room/toys.mjs` e `src/room/art.mjs`.
- Teste o lançamento, o retorno à mesma página, a troca dos favoritos e uma configuração anterior em `tests/`. Atualize as expectativas de quantidade e o percurso em `scripts/smoke-browser.mjs` e `scripts/smoke-portable.mjs`.
