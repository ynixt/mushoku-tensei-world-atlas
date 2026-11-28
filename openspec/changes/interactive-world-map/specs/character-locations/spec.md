# Character Locations

## Purpose

Mostra onde os personagens acompanhados estavam ou provavelmente estavam no momento narrativo selecionado, com a precisão e as evidências disponíveis.

## ADDED Requirements

### Requirement: Posição confirmada

O atlas SHALL exibir a posição confirmada de cada personagem acompanhado quando a fonte sustentar sua presença no momento narrativo selecionado. A representação SHALL indicar se a evidência localiza o personagem em uma localidade ou em uma região.

#### Scenario: Confirmar presença em uma cidade

- **GIVEN** que o capítulo confirma a presença do personagem em uma cidade naquele momento
- **WHEN** a pessoa seleciona o capítulo
- **THEN** o marcador do personagem aparece na cidade com a indicação de posição confirmada

#### Scenario: Confirmar presença apenas em uma região

- **GIVEN** que a fonte confirma a presença do personagem em uma região e deixa a localidade em aberto
- **WHEN** a pessoa seleciona um capítulo em que a evidência está disponível para aquele momento
- **THEN** a camada apresenta a região como posição confirmada

### Requirement: Posição estimada

O atlas SHALL representar uma posição provável por uma área tracejada, identificada como estimativa e acompanhada de uma justificativa curta disponível ao selecionar a posição.

#### Scenario: Consultar uma posição provável

- **GIVEN** que as fontes permitem inferir uma região em que o personagem provavelmente estava naquele momento
- **WHEN** a pessoa seleciona a posição provável no mapa
- **THEN** o contorno tracejado delimita a estimativa e a ficha apresenta seu rótulo e a justificativa

### Requirement: Evidência disponível no ponto de leitura

O atlas SHALL considerar somente evidências válidas para o momento selecionado e reveladas até o capítulo atual. A posição de um personagem SHALL ficar ausente quando nenhuma evidência disponível sustentar uma confirmação ou estimativa.

#### Scenario: Voltar para antes da revelação

- **GIVEN** que uma evidência posterior revela onde o personagem estava em um momento anterior
- **WHEN** a pessoa volta a um capítulo anterior à revelação, representando esse momento
- **THEN** a posição derivada dessa evidência fica oculta

#### Scenario: Selecionar um momento sem evidência

- **GIVEN** que a evidência disponível localiza o personagem apenas em um momento anterior
- **WHEN** a pessoa seleciona um capítulo que representa um momento fora da validade da evidência
- **THEN** a posição do personagem fica ausente

#### Scenario: Confirmar uma estimativa

- **GIVEN** que existe uma posição estimada e uma confirmação disponível para o mesmo personagem e momento
- **WHEN** a pessoa seleciona o capítulo em que a confirmação já está disponível
- **THEN** o atlas exibe a posição confirmada como a posição do personagem naquele momento
