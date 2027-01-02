# Registro de partidas, fase 1

**Objetivo:** Oficina dos Pares e Estação das Formas contam uma partida à página que as abriu, sem conta, servidor ou armazenamento.

**Especificação:** [registro-de-partidas.md](../../registro-de-partidas.md). Todos os exemplos são fictícios.

**Fora do escopo:** demais jogos, hospedagem, envio a servidor, conferência, publicação, mudança no site avulso.

## Regras que valem para todas as tarefas

- Só `src/**`, `tests/**`, `docs/**` e `scripts/**`. Nenhuma dependência nova.
- Sem abertura válida, o jogo avulso fica como está e nada é enviado.
- Sem média, nota, rótulo, cronômetro visível, posição do toque ou dado pessoal.

## Tarefas

| # | Entrega | Arquivos | Aceite |
| --- | --- | --- | --- |
| 1 | Registrador puro, com relógio injetado | `src/registro/{versao,regras,partida}.mjs`, `tests/registro-partida.test.mjs` | Exemplos do contrato, pausas sem duplicar, `null` em cada caso, limites de 500 eventos e 100 kB |
| 2 | Abertura e canal | `src/registro/canal.mjs`, `tests/registro-canal.test.mjs` | Recusa outra janela, outra origem, moldura sem isolamento, campo a mais e canal ausente |
| 3 | Ligação com a cena e a lista | `src/play/{stage,controls,rules}.mjs`, `src/games/{pares,estacao}.mjs`, `src/school-scene.mjs`, `src/registro/tela.mjs`, `src/main.mjs` | Mesma sequência, mesmo resumo nos dois caminhos, salvo caminho, ajudas e tempos |
| 4 | Pacote com verificação | `scripts/pacote.mjs` | Abre em `/jogos/<versão>/` com `sandbox="allow-scripts"`, sem CORS, e segue sem rede |
| 5 | Página pai de demonstração | `scripts/demo-registro/` | Mostra o resumo com o aviso de dado em observação |
| 6 | 30 roteiros por jogo, com esperado escrito à mão | `tests/registro-roteiros.mjs`, `scripts/registro-check.mjs` | Node e navegador, cena e lista |

## O que costuma escapar

- Aba oculta durante a pausa do botão: uma pausa só.
- Página carregada já oculta: a pausa começa junto com a partida.
- Toque antes de o exemplo terminar: tempo de resposta `null`.
- Pai manda a mesma abertura duas vezes: a segunda é ignorada.
- WebGL cai no meio: fim `interrompida-por-falha`, e não uma partida nova em silêncio.
