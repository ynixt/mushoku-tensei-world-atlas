# Tasks

## 1. Aplicação estática e dados

- [x] 1.1 Criar o projeto em React, TypeScript e Vite. Verificar que o build gera arquivos servidos por um servidor estático local.
- [x] 1.2 Definir os tipos locais para capítulos, momentos narrativos, geometrias, estados de localidades e evidências de personagens. Organizar os dados narrativos em quatro arquivos YAML por pasta de volume e integrar a validação e o empacotamento ao build. Verificar que o build aceita referências válidas entre volumes e rejeita YAML inválido, referências inexistentes, intervalos inválidos e registros concorrentes com a mesma prioridade.
- [x] 1.3 Criar os catálogos `en-US` e `pt-BR` e ligar o seletor de idioma aos controles e textos locais. Verificar a abertura em inglês sem preferência válida, a troca para português sem mudar o capítulo e o fallback de uma chave ausente.

## 2. Um trecho utilizável entre os volumes 2 e 3

- [x] 2.1 Preparar o mapa-base local e cadastrar as localidades necessárias ao trecho de validação. Conferir o alinhamento dos marcadores na visão geral e no zoom, a procedência do mapa-base e os links diretos das localidades.
- [x] 2.2 Implementar a navegação do mapa e a ficha ancorada de cada localidade. Verificar que zoom, deslocamento e seleção funcionam com mouse, toque e teclado e que Escape fecha a ficha e devolve o foco ao marcador.
- [x] 2.3 Curar os capítulos em torno da transição dos volumes 2 e 3 com evidências de datas, uma mudança de localidade e posições de personagens. Conferir cada registro com as fontes e registrar pelo menos uma confirmação e uma estimativa sustentada.
- [x] 2.4 Implementar o controle deslizante, o seletor de volume e a formatação das datas narrativas. Verificar o salto para o primeiro capítulo do volume, a passagem entre volumes e a exibição localizada de mês e ano, ano isolado, intervalo e data desconhecida.
- [x] 2.5 Derivar o estado das localidades e dos personagens pelo momento e pelo capítulo de revelação. Verificar que avançar e voltar recompõe o estado, capítulos com a mesma data podem exibir estados diferentes e um flashback usa o momento anterior.
- [x] 2.6 Apresentar posições confirmadas e áreas de estimativa com rótulos e justificativas. Verificar que o mapa respeita a precisão espacial, dá prioridade à confirmação e oculta posições sem evidência disponível naquele ponto de leitura.

## 3. Cobertura editorial dos volumes 1 a 3

- [x] 3.1 Completar o índice dos três volumes e a referência do momento representado em cada capítulo. Comparar a ordem com o sumário da edição de referência e conferir os limites do controle deslizante.
- [x] 3.2 Completar a curadoria das localidades e dos personagens selecionados para o recorte. Conferir as fichas curtas em ambos os idiomas, os destinos na wiki e a validade e o capítulo de revelação das evidências.

## 4. Verificação da entrega

- [x] 4.1 Executar o build de produção em uma hospedagem estática local com acesso externo bloqueado. Verificar em tela de computador e de toque que é possível trocar de idioma, saltar de volume, retroceder e consultar localidades, confirmações e estimativas.
