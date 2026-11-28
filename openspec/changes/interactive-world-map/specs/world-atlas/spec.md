# World Atlas

## Purpose

Permite explorar a geografia do mundo de Mushoku Tensei e localizar os lugares relevantes para a leitura em um mapa interativo bilíngue.

## ADDED Requirements

### Requirement: Mapa navegável

O atlas SHALL mostrar uma visão geral do mundo e permitir deslocar e ampliar o mapa para explorar as localidades do recorte dos volumes 1 a 3.

#### Scenario: Explorar o mapa em um computador

- **WHEN** a pessoa desloca ou amplia o mapa com o mouse
- **THEN** a área visível acompanha o gesto, mantendo os marcadores alinhados ao mapa

#### Scenario: Explorar o mapa pelo teclado ou em tela de toque

- **WHEN** a pessoa usa os controles de navegação pelo teclado ou pelo toque
- **THEN** ela consegue deslocar e ampliar o mapa e selecionar uma localidade

### Requirement: Ficha curta da localidade

O atlas SHALL abrir uma ficha ancorada ao marcador selecionado com o nome da localidade, uma descrição de uma frase adequada ao capítulo e um link direto para a página correspondente na wiki de Mushoku Tensei.

#### Scenario: Selecionar uma cidade

- **WHEN** a pessoa clica, toca ou ativa pelo teclado o marcador de uma cidade
- **THEN** a ficha mostra o nome e a descrição curta da cidade e permite abrir seu artigo na wiki

#### Scenario: Fechar a ficha pelo teclado

- **GIVEN** que a ficha foi aberta pelo teclado
- **WHEN** a pessoa pressiona Escape
- **THEN** a ficha fecha e o foco retorna ao marcador

### Requirement: Idioma padrão e fallback

A interface e os textos locais do atlas SHALL oferecer `en-US` e `pt-BR`. Em uma visita sem preferência válida, o atlas SHALL abrir em `en-US`. Quando faltar uma tradução em `pt-BR`, o atlas SHALL exibir o texto correspondente em `en-US`.

#### Scenario: Exibir o idioma inicial

- **WHEN** a pessoa abre o atlas pela primeira vez
- **THEN** os controles, as legendas e o conteúdo do mapa aparecem em `en-US`

#### Scenario: Trocar o idioma durante a leitura

- **GIVEN** que a pessoa está em um capítulo do volume 2
- **WHEN** ela muda o idioma para `pt-BR`
- **THEN** a interface, as datas e as fichas passam a usar `pt-BR`, preservando o capítulo selecionado

#### Scenario: Exibir uma tradução ausente

- **GIVEN** que `pt-BR` é o idioma selecionado e uma descrição de cidade está disponível apenas em `en-US`
- **WHEN** a pessoa abre a ficha da cidade
- **THEN** a descrição aparece em inglês e os demais textos disponíveis em português continuam em português

### Requirement: Execução estática

O atlas SHALL carregar e executar todas as funções do mapa, da linha do tempo e dos idiomas com os arquivos do próprio build servidos por hospedagem estática.

#### Scenario: Usar o atlas com acesso externo bloqueado

- **GIVEN** que o build está em um servidor de arquivos estáticos e as requisições externas estão bloqueadas
- **WHEN** a pessoa carrega o atlas, avança um capítulo, muda de idioma e seleciona uma cidade
- **THEN** o mapa, os marcadores, a linha do tempo e a ficha funcionam com recursos locais
- **AND** o link externo continua disponível para quando a wiki estiver acessível
