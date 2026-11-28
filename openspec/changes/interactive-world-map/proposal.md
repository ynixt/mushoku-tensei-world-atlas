# Proposal

## Why

Quem lê a light novel de Mushoku Tensei precisa relacionar lugares, acontecimentos e deslocamentos espalhados por vários capítulos. Um atlas que acompanha a leitura ajuda a entender onde a história se passa e quais posições dos personagens são conhecidas naquele ponto.

## Changes

- Criar um mapa interativo do mundo com cobertura detalhada para os volumes 1 a 3 da light novel principal.
- Permitir escolher o volume e avançar ou voltar por capítulo com um controle deslizante. A seleção atualiza a data narrativa, o estado das localidades e as posições disponíveis.
- Exibir uma descrição curta e um link direto para a wiki ao selecionar uma cidade ou vila.
- Distinguir posições confirmadas de estimativas justificadas, respeitando o capítulo em que a informação é revelada.
- Entregar o atlas como uma aplicação React estática, com dados locais e textos em `en-US` e `pt-BR`. O idioma `en-US` é o padrão e o fallback.

## Capabilities

### New Capabilities

- `world-atlas` apresenta o mapa navegável, as fichas de localidades, os idiomas da interface e a execução estática.
- `novel-timeline` organiza a navegação na ordem de leitura e resolve a data e o estado narrativo do capítulo selecionado.
- `character-locations` apresenta as posições confirmadas e as estimativas dos personagens com base nas evidências disponíveis no ponto de leitura.

### Modified Capabilities

## Impact

- Nova aplicação React com os arquivos cartográficos, conteúdo localizado e dados narrativos distribuídos no build.
- A hospedagem serve arquivos estáticos. Os links para a wiki são a única saída externa prevista na interface.
- O trabalho editorial da primeira entrega abrange os capítulos dos volumes 1 a 3 e as localidades e os personagens selecionados para esse recorte.
