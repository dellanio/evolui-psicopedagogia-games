# Registro de partidas

Contrato entre a página que abre um jogo (a página pai) e o jogo dentro de uma moldura isolada. Fase 1: **Oficina dos Pares** e **Estação das Formas**. Todos os exemplos são fictícios.

O pacote abre de quatro jeitos:

| Modo | Quando | Tela | O que sai |
| --- | --- | --- | --- |
| Com registro | abertura válida com `formato` e `partida`, e uma porta | só o jogo pedido | eventos e resumo, pela porta |
| Sem registro | abertura válida só com `jogo`, `nivel` e `ajustes` | a mesma do modo com registro | nada, nem `pronto` |
| Tela neutra | pacote em moldura isolada, com abertura recusada ou sem abertura no prazo | só o aviso de que não abriu | nada |
| Avulso | fora de moldura isolada | escola, lista e preferências, como sempre | nada |

O que separa os modos é o conteúdo da abertura, nunca a presença ou a falta da porta.

## Abrir

O pacote é servido no mesmo endereço da página pai, em `/jogos/<versão>/`, numa moldura com `sandbox="allow-scripts"`, **sem** `allow-same-origin`. Depois do `load`, a página pai cria um `MessageChannel` e transfere uma porta junto com a abertura:

```js
const canal = new MessageChannel();
canal.port1.onmessage = ({ data }) => guardarNaMemoria(data);
moldura.contentWindow.postMessage(abertura, '*', [canal.port2]);
```

```json
{
  "formato": 1,
  "partida": "3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10",
  "jogo": "pares",
  "nivel": 1,
  "ajustes": { "som": false, "musica": false, "movimento": true, "voz": false, "travarNivel": true }
}
```

O destino é `'*'` porque uma moldura isolada não tem origem com nome. Por isso a conferência é do lado do jogo. Ele só aceita a mensagem quando:

1. está numa moldura isolada;
2. quem mandou foi a janela pai (`event.source`), servida do mesmo endereço que o jogo (`event.origin`);
3. veio exatamente uma porta;
4. os campos são exatamente esses. Campo a mais, como um nome, ou a menos também recusa.

Abertura recusada não recebe resposta. Se o `pronto` não chegar, a página pai deve avisar que **aquela partida não está sendo registrada**.

Tudo depois disso passa só pelo canal. Para trocar de nível ou recomeçar, mande outra abertura, com outro ID, pela mesma porta: o jogo encerra a partida atual (`parou-antes`) e começa a nova. ID repetido é ignorado.

### Espera, prazo e recusa

Vale para o pacote em moldura isolada. Enquanto não há jogo, a escola, as estantes, os links e os ajustes não entram na página. Com o jogo aberto na cena 3D, a sala é o fundo, sem nada dela para tocar.

| Situação | O que a criança vê | O que sai |
| --- | --- | --- |
| Antes da abertura | só o carregamento | nada |
| **1 segundo** depois do `load` da moldura, sem abertura | tela neutra | nada |
| Abertura recusada antes do primeiro jogo | tela neutra, na hora, sem esperar o prazo | nada |
| Abertura válida depois da tela neutra | o carregamento e o jogo, no lugar da tela neutra | o normal do modo pedido |
| Abertura recusada depois que um jogo já abriu | a tela em que estava, sem mudança | nada a mais |

A tela neutra diz: **Não foi possível abrir o jogo. Chame a pessoa que está com você.** Não tem botão nem link.

Recusada é qualquer mensagem da página pai, vinda do endereço certo, que não seja uma abertura válida. Não mande outras mensagens pela janela. O que vem de outra janela ou de outro endereço é ignorado, e aí vale o prazo.

Depois de uma recusa, mande a abertura corrigida pela janela, com uma porta nova: a que foi junto da recusada não é ouvida.

O jogo não avisa a página pai sobre espera, falha ou recusa. Com registro, ela percebe pela falta do `pronto`.

### Sem registro

A página pai manda só isto, pela janela:

```js
moldura.contentWindow.postMessage(abertura, '*');
```

```json
{
  "jogo": "estacao",
  "nivel": 2,
  "ajustes": { "som": false, "musica": false, "movimento": true, "voz": false, "travarNivel": true }
}
```

Valem as conferências 1, 2 e 4. Nem `formato` nem `partida` podem estar presentes: `partida` vazia, `null`, `undefined` ou inválida é recusada, e não vira jogo sem registro. Mandar uma porta não é erro e não muda o modo: nada sai por ela.

O jogo não conta a partida, não emite evento nem resumo e não avisa que abriu. Para trocar de nível ou de jogo, mande outra abertura. Se uma porta já foi entregue, mande por ela, porque a janela deixa de ser ouvida. Uma abertura com registro também pode vir depois, e o contrário também.

### Ajustes

`travarNivel` precisa ser `true` nesta fase. `voz` é aceito, mas estes dois jogos não têm fala. `movimento` liga a animação das peças e da câmera, e respeita a opção do aparelho de reduzir movimento.

## Eventos

`n` começa em 1 e soma 1. `t` são milissegundos desde o `pronto` e nunca diminui.

| `tipo` | Outros campos | Quando |
| --- | --- | --- |
| `pronto` | `versaoDoJogo`, `versaoDoConteudo`, `jogo`, `nivel` | A criança já pode jogar |
| `jogada` | `alvo`, `resultado`, `respostaMs`, `tipoDeErro` | Veja abaixo |
| `ajuda` | `ajuda`: `pedida` ou `automatica` | O exemplo apareceu: pelo botão, no início ou após um erro. Dicas escritas não contam |
| `pausa`, `retomada` | `motivo`: `botao` ou `tela-oculta` | Pausas sobrepostas contam uma vez |
| `fim` | `motivo`: `completa`, `parou-antes` ou `interrompida-por-falha` | Logo antes do resumo |

Fechar a moldura não gera `fim` nem resumo, e às vezes gera uma última `pausa`. Quem percebe é a página pai. Parar antes do `pronto` não gera nada.

**Resultados.** Só `encaixou` e `nao-encaixou` são tentativas. `sem-escolha` é tocar num encaixe sem ter peça, com `alvo` nulo. `ocupado` é tocar num par já encontrado. Nestes dois, `respostaMs` é `null` e o resumo não muda.

**Alvo.** O par da primeira carta (`fox`, `owl`, `bee`, `clothes`, `teeth`, `door`) ou a peça escolhida (`piece-0`, `piece-1`…). Peças que já vêm no lugar ficam de fora.

**`tipoDeErro`**, só em `nao-encaixou`:

| Jogo | Valor |
| --- | --- |
| Pares 1 e 3 | `figura` |
| Pares 2, com cartas viradas | `indefinido`: pode ter sido só sorte |
| Estação 1 | `forma` |
| Estação 2 e 3 | `forma` se a cor está certa; senão `indefinido`, porque não há tipo para cor |

Com as peças atuais da Estação 2 e 3 não existe um erro só de forma, então na prática o valor é sempre `indefinido`. `ordem` existe só neste contrato, para futuros jogos de sequência: **a Oficina dos Pares e a Estação das Formas nunca emitem `ordem`**.

**`respostaMs`** vai do momento em que a mesa aceita a jogada, depois da animação ou do exemplo, até o toque que completa a tentativa. É `null` quando houve pausa, tela oculta ou ajuda nesse intervalo, ou quando a criança tocou antes de a animação terminar.

Com `movimento: false`, o exemplo é uma imagem parada que fica até o próximo toque. Por isso, na cena, a primeira resposta e toda resposta depois de um erro saem `null`.

## Resumo

Chega pelo canal logo depois do `fim`.

```json
{
  "formato": 1,
  "partida": "3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10",
  "jogo": "pares",
  "nivel": 1,
  "versaoDoJogo": "0.3.0",
  "versaoDoConteudo": "pares-1",
  "caminho": "cena",
  "ajustes": { "som": false, "musica": false, "movimento": true, "voz": false, "travarNivel": true },
  "tempoTotalMs": 95000,
  "tempoPausadoMs": 20000,
  "comoTerminou": "completa",
  "alvos": [
    { "alvo": "fox", "tentativas": 1, "encaixou": true, "ajudaAntes": "automatica", "respostaMs": [4200], "tiposDeErro": [] },
    { "alvo": "owl", "tentativas": 2, "encaixou": true, "ajudaAntes": "automatica", "respostaMs": [5100, null], "tiposDeErro": ["figura"] }
  ],
  "ajudas": { "pedidas": 0, "automaticas": 2 }
}
```

Na Estação, nível 2, com um erro só de cor na primeira peça e ajuda pedida antes da terceira:

```json
{
  "formato": 1,
  "partida": "3f0f6c1e-7a52-4c8e-9a55-0b1d8c2e7f10",
  "jogo": "estacao",
  "nivel": 2,
  "versaoDoJogo": "0.3.0",
  "versaoDoConteudo": "estacao-1",
  "caminho": "cena",
  "ajustes": { "som": false, "musica": false, "movimento": true, "voz": false, "travarNivel": true },
  "tempoTotalMs": 21800,
  "tempoPausadoMs": 0,
  "comoTerminou": "completa",
  "alvos": [
    { "alvo": "piece-0", "tentativas": 2, "encaixou": true, "ajudaAntes": "automatica", "respostaMs": [3800, 2400], "tiposDeErro": ["indefinido"] },
    { "alvo": "piece-1", "tentativas": 1, "encaixou": true, "ajudaAntes": "automatica", "respostaMs": [2900], "tiposDeErro": [] },
    { "alvo": "piece-2", "tentativas": 1, "encaixou": true, "ajudaAntes": "pedida", "respostaMs": [null], "tiposDeErro": [] },
    { "alvo": "piece-3", "tentativas": 1, "encaixou": true, "ajudaAntes": "pedida", "respostaMs": [2500], "tiposDeErro": [] }
  ],
  "ajudas": { "pedidas": 1, "automaticas": 2 }
}
```

Os números são fictícios. Com `movimento: true`, o exemplo animado terminou antes dos toques e não apagou o tempo.

- `respostaMs` tem um valor por tentativa, inclusive os nulos. `tiposDeErro` tem um por tentativa que não encaixou. Os dois na ordem em que aconteceram.
- `ajudaAntes` diz se já tinha aparecido ajuda na partida antes da última tentativa daquele alvo. Se houve das duas, vale `pedida`.
- Todos os alvos aparecem, em ordem alfabética, mesmo sem tentativa.
- `caminho` é `cena` (3D) ou `lista` (botões, quando o aparelho não abre a cena). A mesma sequência de toques dá o mesmo resumo nos dois, menos ajudas e tempos: a lista não tem exemplo animado.

Dá para tirar daqui: partidas, sessões, tempo ativo (`tempoTotalMs - tempoPausadoMs`), conclusão, tentativas, acerto na primeira (`encaixou` com uma tentativa) e ajudas.

Limite por partida: 500 eventos e 100 kB, com o resumo incluído. Ao chegar perto, a partida registrada termina como `interrompida-por-falha`, a criança continua jogando e nada mais é gravado.

## O que não é registrado

Média, nota, comparação, rótulo, posição ou caminho do dedo, voz, nome, idade ou qualquer dado pessoal. Jogos livres e de comunicação não têm registro. Guardar, apagar e mostrar ao profissional é da página pai.

Ao mostrar tempos, diga: **dado em observação; varia com o aparelho, o jeito de tocar e o cansaço; não mede atenção nem raciocínio**.

## Na tela da criança, com ou sem registro

Não há links, estantes, outras versões do jogo, ajustes, nível nem recomeço. Ela pode pedir exemplo, pausar e parar. Parar mostra uma despedida, sem voltar à escola. Depois da abertura, preferências não são lidas nem gravadas. Antes dela também não há como: a moldura isolada não tem acesso ao armazenamento.

## Pacote

```sh
node scripts/pacote.mjs          # dist/jogos/0.3.0/
node scripts/demo-registro.mjs   # página pai de exemplo
node scripts/registro-check.mjs  # confere tudo no navegador
```

O pacote tem `index.html`, `jogo.js`, `jogo.css`, `licencas.txt` e `manifesto.json`, com o tamanho e o SHA-256 de cada arquivo. O campo `verificacao` é o mesmo número que sai daqui:

```sh
sha256sum index.html jogo.css jogo.js licencas.txt | sha256sum
```

Carregado, não pede mais nada à rede. Mestre Mandou fica de fora. Quem hospeda pode aplicar a política usada em `scripts/demo-registro.mjs`, que bloqueia qualquer endereço de fora.

`versaoDoJogo` muda a cada publicação. `versaoDoConteudo` muda quando mudam figuras, regra, quantidade, ajuda ou dificuldade. As duas ficam em `src/registro/versao.mjs`. Uma pasta publicada não deve ser alterada: publique outra versão.

## Lista provisória, para revisão psicopedagógica

Nada aqui foi validado. São as leituras que o formato permite e que precisam de revisão antes de qualquer uso.

| Pergunta | Proposta atual |
| --- | --- |
| A tentativa pertence à primeira carta? | Sim. Tocar coruja e depois raposa conta para a coruja |
| O exemplo que aparece sozinho é ajuda? | Sim, separado do pedido |
| `ajudaAntes` deve olhar a partida inteira? | Sim. Uma ajuda no começo marca todos os alvos seguintes |
| Errar a cor merece um tipo próprio? | Hoje é `indefinido` |
| Virar cartas ao acaso em Pares 2 é erro? | Conta como tentativa, com tipo `indefinido` |
| O tempo de resposta serve para algo? | Em observação, sem conclusão |
