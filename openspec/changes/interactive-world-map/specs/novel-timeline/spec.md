# Novel Timeline

## Purpose

Vincula a ordem de leitura da light novel ao momento da história representado no mapa e indica a precisão da data disponível.

## ADDED Requirements

### Requirement: Navegação por capítulo e volume

O atlas SHALL oferecer um controle deslizante com um passo por capítulo na ordem de leitura dos volumes 1 a 3 da light novel principal, além de um seletor que leva ao primeiro capítulo de cada volume.

#### Scenario: Cruzar a fronteira entre volumes

- **GIVEN** que o último capítulo do volume 2 está selecionado
- **WHEN** a pessoa avança um passo no controle deslizante
- **THEN** o primeiro capítulo do volume 3 fica selecionado
- **AND** a interface identifica o volume e o capítulo atuais

#### Scenario: Saltar para outro volume

- **WHEN** a pessoa seleciona o volume 2 no seletor de volumes
- **THEN** o atlas seleciona o primeiro capítulo desse volume e posiciona o controle nesse capítulo

### Requirement: Data narrativa com precisão variável

O atlas SHALL indicar a data do momento representado para o capítulo usando o calendário da obra e a precisão sustentada pelas fontes, incluindo mês e ano, apenas ano, intervalo ou data desconhecida.

#### Scenario: Mostrar apenas o ano documentado

- **GIVEN** que as fontes informam o ano do acontecimento e deixam o mês em aberto
- **WHEN** a pessoa seleciona o capítulo correspondente
- **THEN** o rótulo da data mostra o ano e omite o mês

#### Scenario: Mostrar um intervalo documentado

- **GIVEN** que o momento narrativo está situado apenas entre duas datas conhecidas
- **WHEN** a pessoa seleciona o capítulo correspondente
- **THEN** o rótulo da data mostra esse intervalo

#### Scenario: Mostrar que a data é desconhecida

- **WHEN** a pessoa seleciona um capítulo cujo momento representado não tem uma data sustentada pelas fontes
- **THEN** a interface informa que a data é desconhecida

### Requirement: Estado de mapa por capítulo

O atlas SHALL recompor o estado das localidades e dos personagens a partir do momento narrativo associado ao capítulo e das informações reveladas até ele.

#### Scenario: Avançar e voltar por uma mudança de estado

- **GIVEN** dois capítulos consecutivos que mostram estados diferentes de uma localidade
- **WHEN** a pessoa avança para o segundo capítulo e depois volta ao primeiro
- **THEN** o atlas mostra o segundo estado ao avançar e restaura o primeiro ao voltar

#### Scenario: Navegar por um flashback

- **WHEN** a pessoa avança para um capítulo cujo momento representado é anterior ao do capítulo precedente
- **THEN** o controle avança na ordem de leitura e o mapa mostra o estado disponível para o momento mais antigo

#### Scenario: Diferenciar capítulos com a mesma data exibida

- **GIVEN** dois capítulos com o mesmo rótulo de mês e ano que representam momentos com posições diferentes
- **WHEN** a pessoa alterna entre os capítulos
- **THEN** os marcadores acompanham o momento de cada capítulo, mesmo com o mesmo rótulo de data
