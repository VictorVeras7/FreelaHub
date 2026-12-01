# Diagramas C4 do FreelaHub

Os diagramas seguem o modelo C4 e são escritos em **Structurizr DSL** no arquivo [`workspace.dsl`](workspace.dsl). Os diagramas de código (C4) são diagramas de classes UML em **PlantUML**, com o código-fonte em [`codigo/`](codigo/), e entram no Structurizr como visões de imagem.

| Nível | Visão no Structurizr | Imagem |
|---|---|---|
| C1. Contexto | `C1_Contexto` | [`contexto.png`](contexto.png) |
| C2. Containers | `C2_Containers` | [`containers.png`](containers.png) |
| C3. Componentes da API | `C3_API_Componentes` | [`componentes-api.png`](componentes-api.png) |
| C3. Componentes da Aplicação Web | `C3_Web_Componentes` | [`componentes-web.png`](componentes-web.png) |
| C4. Visão geral do código | `C4_Geral` | [`codigo/geral.png`](codigo/geral.png) |
| C4. RF01 | `C4_RF01` | [`codigo/rf01-usuarios.png`](codigo/rf01-usuarios.png) |
| C4. RF02 e RF03 | `C4_RF02_RF03` | [`codigo/rf02-projetos.png`](codigo/rf02-projetos.png) |
| C4. RF04 e RF07 | `C4_RF04_RF07` | [`codigo/rf04-propostas.png`](codigo/rf04-propostas.png) |
| C4. RF05 | `C4_RF05` | [`codigo/rf05-contratos.png`](codigo/rf05-contratos.png) |
| C4. RF06 | `C4_RF06` | [`codigo/rf06-pagamentos.png`](codigo/rf06-pagamentos.png) |

## Navegação no Structurizr

Com o Structurizr aberto (veja o README principal), o **duplo clique** desce um nível:

1. No **C1**, duplo clique em **FreelaHub** abre o **C2**.
2. No **C2**, duplo clique em **API Backend** abre o **C3 da API**; em **Aplicação Web**, o **C3 da Web**.
3. No **C3 da API**, duplo clique em uma caixa **Casos de Uso** abre o **C4** daquela fatia. Duplo clique em **Modelo de Domínio** abre a visão geral do código.

## Regras seguidas no modelo

- Cada container é declarado dentro do sistema FreelaHub e cada componente dentro do seu container, para aparecer dentro da caixa (boundary) correta.
- Dentro da API, os componentes ficam em grupos que seguem a Arquitetura Hexagonal: Adaptadores de Entrada, Aplicação, Domínio, Portas de Saída e Adaptadores de Saída.
- Todo elemento tem nome, tipo ou tecnologia e descrição. Todo relacionamento tem descrição e tecnologia.
- Cada visão tem título e descrição, e as imagens C1 a C3 trazem a legenda logo abaixo do diagrama.

## C1. Diagrama de Contexto

Apresenta o FreelaHub, seus usuários (Cliente, Freelancer e Administrador) e as integrações com o Gateway de Pagamento e o Serviço de E-mail, que são simulados na versão atual (ADR-004 e ADR-006).

![C1 - Contexto](contexto.png)

## C2. Diagrama de Containers

Detalha a Aplicação Web (React), a API Backend (Node.js e Express) e o Banco de Dados (PostgreSQL), com as tecnologias e os protocolos de comunicação.

![C2 - Containers](containers.png)

## C3. Diagramas de Componentes

### API Backend

Componentes da API organizados pela Arquitetura Hexagonal (ADR-001): as rotas e os middlewares como adaptadores de entrada, um componente de casos de uso por fatia, o modelo de domínio, as portas de saída e os adaptadores que as implementam.

![C3 - Componentes da API Backend](componentes-api.png)

### Aplicação Web

Telas, rotas, sessão e o cliente da API, que segue portas e adaptadores com um adaptador HTTP real e um simulado (ADR-007).

![C3 - Componentes da Aplicação Web](componentes-web.png)

## C4. Diagramas de Código

Cada diagrama refina um componente do C3 da API e mostra as classes, as interfaces e as dependências, separadas pelas mesmas camadas do hexágono. Os casos de uso dependem só das portas, que são implementadas pelos adaptadores.

### Visão geral

Domínio, portas de saída e os adaptadores que as implementam, em todas as fatias. Refina o componente **Modelo de Domínio**.

![C4 - Visão geral](codigo/geral.png)

### RF01: Cadastro e Autenticação

`Cadastrar` valida os dados, gera o hash da senha e grava o usuário, aceitando só Cliente ou Freelancer (RN01). `Autenticar` confere e-mail e senha e emite o JWT.

![C4 - RF01](codigo/rf01-usuarios.png)

### RF02 e RF03: Projetos

O `Projeto` controla o próprio ciclo de vida. `CancelarProjeto` cancela o projeto e recusa as propostas pendentes na mesma transação (RN07). `ListarProjetos` mostra só projetos ABERTO, com filtros.

![C4 - RF02 e RF03](codigo/rf02-projetos.png)

### RF04 e RF07: Propostas e Notificações

`EnviarProposta` garante as regras RN02 e RN03 e notifica o cliente pela porta `NotificationService`, implementada pelo `ConsoleNotificationAdapter`.

![C4 - RF04 e RF07](codigo/rf04-propostas.png)

### RF05: Aceite de Proposta e Contratos

`AceitarProposta` aceita a proposta, recusa as demais, inicia o projeto e gera o contrato em uma única transação, pela porta `UnidadeDeTrabalho`. As notificações saem só depois do commit.

![C4 - RF05](codigo/rf05-contratos.png)

### RF06: Pagamento com Retenção

`RealizarPagamento` cobra o valor do contrato e deixa o pagamento RETIDO. `LiberarPagamento`, executado só pelo cliente (RN06), repassa o valor e conclui pagamento, contrato e projeto na mesma transação.

![C4 - RF06](codigo/rf06-pagamentos.png)

## Como gerar as imagens C4 de novo

Na pasta `docs/c4/codigo`, com Docker:

```bash
docker run --rm -v "$(pwd)":/data plantuml/plantuml -tpng "/data/*.puml"
```
