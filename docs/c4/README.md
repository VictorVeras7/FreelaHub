# Diagramas C4 do FreelaHub

Todos os diagramas do projeto, do nível mais geral ao mais detalhado. A fonte é o arquivo [`workspace.dsl`](workspace.dsl). Para navegar neles, cole o conteúdo em [playground.structurizr.com](https://playground.structurizr.com) e escolha a visão no menu.

## Legenda

| Elemento | Representação |
|---|---|
| Pessoa | Azul-escuro, em formato de pessoa |
| Sistema FreelaHub | Azul |
| Sistema externo | Cinza-escuro |
| Container | Azul médio (o banco de dados é um cilindro e a Aplicação Web, uma janela de navegador) |
| Componente da Aplicação Web | Azul-claro |
| Adaptador de entrada | Azul bem claro |
| Caso de uso (aplicação) | Azul, dentro da API Backend |
| Porta | Amarelo, com cantos arredondados |
| Domínio | Verde |
| Adaptador de saída | Cinza-claro |

As setas vão de quem usa para quem é usado. O texto entre colchetes informa o tipo e a tecnologia. Os diagramas de código em UML usam a notação da própria UML.

## Nível 1: Contexto

### Contexto

![Contexto](contexto.png)

## Nível 2: Containers

### Containers

![Containers](containers.png)

## Nível 3: Componentes

### Aplicação Web

![Aplicação Web](componentes-web.png)

### RF01: Cadastro e autenticação

![RF01: Cadastro e autenticação](componentes-rf01.png)

### RF02 e RF03: Projetos

![RF02 e RF03: Projetos](componentes-rf02.png)

### RF04 e RF07: Propostas e notificações

![RF04 e RF07: Propostas e notificações](componentes-propostas.png)

### RF05: Aceite de proposta

![RF05: Aceite de proposta](componentes-rf05.png)

## Nível 4: Código

### Visão geral da API Backend

Reúne o domínio, as portas e os adaptadores de saída de todas as fatias implementadas (visão `Codigo_Geral`). Para manter a leitura, os casos de uso e os erros de domínio ficam nos diagramas de cada fatia, abaixo. Também ficam de fora o `SeedAdministrador` e os adaptadores em memória usados nos testes.

![Visão geral do código da API Backend](codigo/geral.png)

### RF01: Cadastro e autenticação

![RF01: Cadastro e autenticação](codigo/cadastro-autenticacao.png)

### RF02 e RF03: Projetos

![RF02 e RF03: Projetos](codigo/projetos.png)

### RF04 e RF07: Propostas e notificações

![RF04 e RF07: Propostas e notificações](codigo/propostas-notificacoes.png)

### RF05: Aceite de proposta

![RF05: Aceite de proposta](codigo/aceite-de-proposta.png)

## Pendente

Os diagramas de Componentes e Código do RF06 (pagamento) entram com a fatia correspondente.
