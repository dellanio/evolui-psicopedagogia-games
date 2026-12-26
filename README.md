# Evolui · Escola de descobertas

[Abrir a sala](https://evolui-piloto-01.dellanio-web.chatgpt.site)

A sala circular e os oito brinquedos usam a mesma cena Three.js. Arraste para olhar, toque no chão para andar ou use as setas da sala para percorrer as estações. Tanto a placa quanto o próprio brinquedo iniciam a atividade. É possível brincar com toques sucessivos, sem arrastar, sem limite de tempo e com o som desligado.

## Controles

No canto superior esquerdo ficam a seta de retorno, a seta circular para recomeçar e os três pontos de nível. O primeiro toque no botão de nível muda a dificuldade e reinicia a atividade. No lado direito, a mão repete o exemplo e o botão de pausa conserva a jogada. O primeiro toque durante a demonstração já conta. O exemplo usa peças separadas da partida.

A seta de retorno também interrompe a aproximação. A câmera volta à posição original e o foco retorna ao controle anterior. Se a tela tiver girado, o enquadramento assistido se adapta à nova proporção.

- **Teclado** — Use as setas ou WASD, Tab para percorrer as ações, Enter ou espaço para ativar e Esc para pausar.
- **Preferências** — Na sala, toque em uma janela ou pressione Esc. A pausa dá acesso a som, volume, animações, movimento da câmera e exploração assistida ou livre. O som começa desligado. As preferências ficam no navegador. Com redução de movimento do sistema, a câmera muda de posição diretamente e o exemplo apresenta dois estados estáticos.
- **Alternativa acessível** — A opção “Ver os oito jogos” abre a lista. Quando o WebGL está indisponível, a lista dá acesso às mesmas atividades em HTML. Os controles do modo imersivo mantêm nomes acessíveis e foco de teclado.

## O que muda nos três níveis

| Estação | Nível 1 | Nível 2 | Nível 3 |
| --- | --- | --- | --- |
| Jardim Sensorial | 3 flores | 4 flores | 5 flores |
| Oficina dos Pares | 2 pares à vista | 3 pares de memória | Objetos que se usam juntos |
| Estação das Formas | 3 formatos | 4 encaixes com marcas | Completar o padrão do trem |
| Minha Rotina | Escovar os dentes | Lavar as mãos | Arrumar a mochila |
| Mercado das Escolhas | 3 produtos, escolher 1 | 4 produtos, até 2 | 5 produtos, até 3 |
| Histórias e Emoções | 1 situação | 2 situações | 3 situações |
| Construção em Dupla | 4 peças | 6 peças | 8 peças |
| Trilhas e Desenhos | 4 passos | 6 passos | 9 passos |

O jardim é livre. No mercado, a palma aberta permite recusar. Em Histórias e Emoções, podem coexistir sentimentos diferentes e há a opção “Não sei”. Na mochila, livro, estojo e garrafa podem entrar em qualquer ordem entre abrir e fechar. A ponte aceita um parceiro virtual ou duas pessoas que se revezam no mesmo dispositivo.

## Desenvolvimento

Projeto ES modules com Three.js e Vite. Use Node.js 24 e npm. O servidor de desenvolvimento fica em localhost.

```sh
npm ci
npm run dev
```

A compilação gera a pasta estática `dist`. Em publicação estática, inclua a licença de Three.js ao distribuir a biblioteca. O comando `npm run portable` gera também um único arquivo `dist/Evolui-3D.html` para uso local, com a licença incorporada.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run test:scene
npm run test:cycles
npm run portable
npm run test:portable
```

Se já houver um Chromium compatível, defina `CHROMIUM_PATH` para indicar o executável. Para salvar as capturas da matriz, use `SHOTS=1` e defina `SMOKE_OUT` com um diretório de saída. As suítes de navegador usam os arquivos da compilação local. A suíte de câmeras controla o tempo de cada quadro para comparar a saída antes e depois da viagem.

- `test:browser` percorre as 24 combinações por toque, verifica acesso pelo brinquedo e pela placa, tamanho e separação dos alvos, ajuda, pausa, tentativas, repetição, retorno e alternativa sem WebGL.
- `test:scene` registra a ida, a demonstração, o encaixe e a volta em três tamanhos de tela. Compara as imagens da sala e testa o cancelamento durante a entrada.
- `test:cycles` verifica seis entradas no trem, teclado, giro da tela, preservação do foco, toques repetidos, áudio opcional e liberação de recursos observados via WebGL.
- `test:portable` abre a cópia local com a rede desligada e exercita a sala e a lista.

A automação verifica interações, estados e enquadramentos. A compreensão sem leitura e o conforto de uso precisam de observação com crianças e responsáveis em aparelhos reais.

## Organização

A navegação está em `src/school-scene.mjs` e o cenário em `src/room/`. Os módulos em `src/games/` fornecem as regras e a apresentação alternativa. Em `src/play/`, o módulo `stage.mjs` cuida da câmera e do ciclo da partida, `controls.mjs` posiciona os alvos acessíveis sobre os objetos projetados e `guide.mjs` produz os exemplos em miniatura. As peças são modeladas em código e a cena só solicita quadros enquanto há algo a atualizar.
