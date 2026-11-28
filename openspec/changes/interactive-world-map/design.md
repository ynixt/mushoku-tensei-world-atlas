# Design

## Context

O repositório contém a configuração do OpenSpec e começa sem aplicação web, dados narrativos ou arquivos cartográficos. O plano de produto está na [proposta](proposal.md). A primeira entrega precisa reunir cartografia, cronologia e traduções em um único build estático.

## Goals / Non-Goals

**Goals**

- Fazer a seleção de capítulo produzir um estado de mapa reproduzível, inclusive ao retroceder e saltar de volume.
- Manter o conteúdo editorial versionado e validável, com referências para as datas e posições.
- Usar a mesma base cartográfica e os mesmos identificadores nos dois idiomas.

**Non-Goals**

- A cobertura narrativa inicial se limita à light novel principal, volumes 1 a 3. A visão geral do mapa inclui o restante do mundo como contexto geográfico.
- As estimativas representam regiões ou corredores sustentados pelas fontes. O atlas exibe as evidências e sua precisão.

## Decisions

### Aplicação React com build estático

Usar React e TypeScript, com Vite para gerar o diretório estático da aplicação. A interface, o mapa-base, a geografia interativa, os dados editoriais e os catálogos de idioma serão empacotados localmente. A preferência de idioma pode ser persistida no navegador e, quando ausente ou inválida, resolve para `en-US`. Usar `en-US` como catálogo completo e aplicar o fallback por chave ao resolver interface, datas, nomes localizados e descrições.

### Dados narrativos em YAML por volume

Manter uma pasta versionada por volume com arquivos YAML separados para capítulos, momentos narrativos, estados de localidades e posições de personagens. Usar identificadores estáveis para referenciar capítulos e momentos de outros volumes. Uma posição revelada no volume 3 que descreve um acontecimento do volume 2 fica em `data/volume-3/positions.yaml` e referencia o momento anterior.

Durante o build, carregar e validar o conjunto de arquivos YAML, incluindo referências entre volumes. O build empacota os dados validados com a aplicação React para uso na hospedagem estática.

### Atlas com coordenadas próprias

Usar um mapa-base raster local que represente a geografia conhecida, com arte própria ou material autorizado para redistribuição. Guardar posições de cidades, regiões e corredores em coordenadas normalizadas em relação ao mapa. Aplicar o mesmo deslocamento e zoom ao mapa-base e às camadas. Renderizar marcadores e fichas como elementos React acionáveis por teclado ou toque. A ficha da cidade permanece aberta enquanto o link recebe foco. Salvar a URL da wiki no registro da cidade para manter o destino correto em qualquer idioma. [Referência geográfica na wiki](https://mushokutensei.fandom.com/wiki/World_Map)

### Ordem de leitura e momento narrativo

Indexar os capítulos conforme o sumário da edição de referência da light novel. Cada entrada tem um identificador estável, volume, ordem de leitura, um momento narrativo representativo e um rótulo de data com a precisão da fonte. A aplicação abre no primeiro capítulo do volume 1. O controle atua sobre o índice de leitura, enquanto o mapa usa o identificador do momento. Dois capítulos podem compartilhar a mesma data exibida e apontar para momentos diferentes. Um intervalo exibido expressa a precisão da data do momento selecionado.

Para capítulos que abrangem vários acontecimentos, a curadoria escolhe o acontecimento que o mapa representa e registra sua referência. A validade dos registros pode abranger um momento ou um intervalo de momentos cuja ordem seja sustentada pela obra. A colocação no índice de leitura e a validade do estado independem da disponibilidade de mês ou ano. [Edição de referência](https://sevenseasentertainment.com/series/mushoku-tensei-jobless-reincarnation-light-novel/) · [Cronologia complementar](https://mushokutensei.fandom.com/wiki/Timeline)

### Evidência e estado do mapa

Registrar para cada estado de localidade ou posição de personagem o momento ou intervalo de validade, o primeiro capítulo em que a informação está disponível e a referência da fonte. Cada posição associa uma geometria à classificação de evidência. A confirmação pode apontar para uma localidade ou região, e a estimativa aponta para uma área com justificativa localizada.

Em cada avanço, retorno ou salto, filtrar o conjunto de registros pelo momento selecionado e pelo capítulo de revelação. Se houver confirmação e estimativa elegíveis para o mesmo personagem, usar a confirmação. Quando a curadoria tiver evidências concorrentes com a mesma classificação para um personagem e momento, resolver a divergência no conjunto de dados antes da publicação. A posição fica ausente quando o filtro deixa o personagem sem registros elegíveis.

## Risks / Trade-offs

- Datas e grafias variam conforme a versão consultada. Usar a edição de referência para o índice e registrar a origem de cada evidência. Exibir a data com a precisão que as fontes sustentam.
- Estimativas de viagem podem parecer mais precisas do que a evidência permite. Usar áreas com contorno tracejado, rótulo textual e justificativa curta para comunicar a incerteza.
- A preparação do conteúdo condiciona a cobertura inicial. Validar primeiro um percurso curto em torno da passagem do volume 2 para o 3, com mudança de estado de localidade e presença de personagens, e depois completar o índice dos três volumes.

## Migration Plan

Publicar o primeiro build em hospedagem estática. A entrega inicial cria a aplicação e seus dados. Após a primeira publicação, a hospedagem pode restaurar a versão anterior dos arquivos estáticos para reverter uma atualização.
