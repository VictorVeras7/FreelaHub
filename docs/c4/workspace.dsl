workspace "FreelaHub: Marketplace de Freelancers" "Modelo C4 do trabalho final de Arquitetura de Software (Tema 11)" {

    model {
        cliente = person "Cliente" "Pessoa ou empresa que publica projetos, aceita propostas e paga pelo trabalho."
        freelancer = person "Freelancer" "Profissional que busca projetos, envia propostas e recebe o pagamento."
        admin = person "Administrador" "Modera usuários, projetos e disputas."

        freelahub = softwareSystem "FreelaHub" "Conecta clientes a freelancers: projetos, propostas, contratos e pagamento retido até a entrega." {

            // Aplicação Web
            webapp = container "Aplicação Web" "Telas do fluxo principal para clientes, freelancers e administradores." "React, TypeScript, Vite" {
                tags "Frontend"

                group "Rotas e Sessão" {
                    roteamento = component "Roteamento e Guardas" "Define as rotas e restringe o acesso por perfil." "React Router" {
                        tags "Entrada"
                    }
                    sessao = component "Sessão" "Mantém o usuário logado e o token JWT." "React Context" {
                        tags "Aplicacao"
                    }
                }

                group "Telas" {
                    telasAutenticacao = component "Telas de Autenticação" "Login e cadastro." "React" {
                        tags "Entrada"
                    }
                    telasProjetos = component "Telas de Projetos" "Projetos abertos com filtros, detalhe, novo projeto e meus projetos." "React" {
                        tags "Entrada"
                    }
                    telasPropostas = component "Telas de Propostas" "Envio de proposta e propostas recebidas." "React" {
                        tags "Entrada"
                    }
                    telasContratos = component "Telas de Contratos" "Contratos, pagamento e confirmação de entrega." "React" {
                        tags "Entrada"
                    }
                }

                group "Portas e Adaptadores (ADR-007)" {
                    clienteApi = component "Cliente da API" "Portas por recurso com um adaptador HTTP real e um simulado, escolhidos por VITE_USE_MOCK." "TypeScript, fetch" {
                        tags "Porta"
                    }
                }
            }

            // API
            api = container "API Backend" "Regras de negócio do marketplace em Arquitetura Hexagonal (ADR-001)." "Node.js, Express, TypeScript" {
                tags "Backend"

                group "Adaptadores de Entrada" {
                    rotas = component "Rotas REST" "Controllers Express de usuários, sessões, projetos, propostas, contratos e pagamentos. Só traduzem HTTP para os casos de uso (ADR-003)." "Express Router" {
                        tags "Entrada"
                    }
                    middlewares = component "Middlewares" "AuthMiddleware valida o JWT e o perfil (401/403). ErrorMiddleware converte erros de domínio em 400, 401, 403, 404 e 409." "Express Middleware" {
                        tags "Entrada"
                    }
                }

                group "Aplicação" {
                    ucUsuarios = component "Casos de Uso: Usuários (RF01)" "Cadastrar e Autenticar: e-mail único, senha com hash e emissão do token." "TypeScript" {
                        tags "Aplicacao"
                    }
                    ucProjetos = component "Casos de Uso: Projetos (RF02 e RF03)" "Publicar, cancelar, listar com filtros, meus projetos e detalhe." "TypeScript" {
                        tags "Aplicacao"
                    }
                    ucPropostas = component "Casos de Uso: Propostas (RF04 e RF07)" "Enviar proposta (RN02, RN03) e listar as recebidas; notifica o cliente." "TypeScript" {
                        tags "Aplicacao"
                    }
                    ucContratos = component "Casos de Uso: Contratos (RF05)" "Aceitar proposta em uma transação e consultar contratos." "TypeScript" {
                        tags "Aplicacao"
                    }
                    ucPagamentos = component "Casos de Uso: Pagamentos (RF06)" "Realizar, consultar e liberar o pagamento retido (escrow)." "TypeScript" {
                        tags "Aplicacao"
                    }
                }

                group "Domínio" {
                    dominio = component "Modelo de Domínio" "Usuario, Projeto, Proposta, Contrato e Pagamento, com seus status, transições e erros de domínio." "TypeScript" {
                        tags "Dominio"
                    }
                }

                group "Portas de Saída" {
                    portasPersistencia = component "Portas de Persistência" "Repositórios de usuários, projetos, propostas, contratos e pagamentos, ProjetoConsulta, ProjetoInicio e UnidadeDeTrabalho." "Interfaces TypeScript" {
                        tags "Porta"
                    }
                    portasSeguranca = component "Portas de Segurança" "TokenService e SenhaHasher." "Interfaces TypeScript" {
                        tags "Porta"
                    }
                    portaNotificacao = component "NotificationService" "Contrato de envio das notificações do fluxo." "Interface TypeScript" {
                        tags "Porta"
                    }
                    portaPagamento = component "PaymentGateway" "Contrato de cobrança e repasse." "Interface TypeScript" {
                        tags "Porta"
                    }
                }

                group "Adaptadores de Saída" {
                    repositoriosPg = component "Repositórios PostgreSQL" "Implementam as portas de persistência e a transação; inclui migrations e a carga do Administrador." "node-postgres" {
                        tags "Adaptador"
                    }
                    seguranca = component "JWT e bcrypt" "JwtTokenService (HS256, 1 hora) e BcryptSenhaHasher." "jsonwebtoken, bcryptjs" {
                        tags "Adaptador"
                    }
                    consoleNotificacao = component "ConsoleNotificationAdapter" "Simula o e-mail escrevendo destinatário, assunto e corpo no console (ADR-004)." "TypeScript" {
                        tags "Adaptador"
                    }
                    fakePagamento = component "FakePaymentAdapter" "Aprova cobrança e repasse na hora e gera um id de transação simulado (ADR-006)." "TypeScript" {
                        tags "Adaptador"
                    }
                }
            }

            // Persistência
            db = container "Banco de Dados" "Armazena usuários, projetos, propostas, contratos e pagamentos." "PostgreSQL" {
                tags "Database"
            }
        }

        gatewayPagamento = softwareSystem "Gateway de Pagamento" "Cobrança e repasse (ex.: Mercado Pago ou Stripe). Simulado na versão atual." {
            tags "External"
        }

        servicoEmail = softwareSystem "Serviço de E-mail" "Entrega as notificações por e-mail (ex.: SendGrid). Simulado na versão atual." {
            tags "External"
        }

        // C1: contexto
        cliente -> freelahub "Publica projetos, aceita propostas e paga" "HTTPS"
        freelancer -> freelahub "Busca projetos, envia propostas e recebe" "HTTPS"
        admin -> freelahub "Modera a plataforma" "HTTPS"
        freelahub -> gatewayPagamento "Cobra o cliente e repassa ao freelancer" "HTTPS/REST"
        gatewayPagamento -> freelahub "Confirma pagamentos (arquitetura alvo)" "Webhook HTTPS"
        freelahub -> servicoEmail "Envia notificações" "HTTPS/REST"
        servicoEmail -> cliente "Entrega notificações" "E-mail"
        servicoEmail -> freelancer "Entrega notificações" "E-mail"

        // C2: containers
        cliente -> webapp "Publica projetos, aceita propostas e paga" "HTTPS"
        freelancer -> webapp "Busca projetos e envia propostas" "HTTPS"
        admin -> webapp "Modera a plataforma" "HTTPS"
        webapp -> api "Consome os endpoints REST" "JSON/HTTPS + JWT"
        api -> db "Lê e grava os dados" "SQL (node-postgres)"
        api -> gatewayPagamento "Cobra e repassa (simulado)" "HTTPS/REST"
        gatewayPagamento -> api "Confirma pagamentos (arquitetura alvo)" "Webhook HTTPS"
        api -> servicoEmail "Envia e-mails (simulado)" "HTTPS/REST"

        // C3: Aplicação Web
        cliente -> roteamento "Navega pelas telas" "HTTPS"
        freelancer -> roteamento "Navega pelas telas" "HTTPS"
        roteamento -> sessao "Consulta perfil e token" "React Context"
        roteamento -> telasAutenticacao "Renderiza" "React Router"
        roteamento -> telasProjetos "Renderiza" "React Router"
        roteamento -> telasPropostas "Renderiza" "React Router"
        roteamento -> telasContratos "Renderiza" "React Router"
        telasAutenticacao -> sessao "Inicia e encerra a sessão" "React Context"
        telasAutenticacao -> clienteApi "Cadastra e faz login" "Hooks React (TanStack Query)"
        telasProjetos -> clienteApi "Publica, lista e cancela projetos" "Hooks React (TanStack Query)"
        telasPropostas -> clienteApi "Envia e lista propostas" "Hooks React (TanStack Query)"
        telasContratos -> clienteApi "Aceita propostas, paga e confirma a entrega" "Hooks React (TanStack Query)"
        clienteApi -> sessao "Obtém o token" "React Context"

        // C3: API Backend
        clienteApi -> rotas "Chama os endpoints REST" "JSON/HTTPS + JWT"
        rotas -> middlewares "Passa pela autenticação e pelo tratamento de erros" "Middleware Express"
        middlewares -> portasSeguranca "Verifica o token" "Chamada de método"

        rotas -> ucUsuarios "Executa" "Chamada de método"
        rotas -> ucProjetos "Executa" "Chamada de método"
        rotas -> ucPropostas "Executa" "Chamada de método"
        rotas -> ucContratos "Executa" "Chamada de método"
        rotas -> ucPagamentos "Executa" "Chamada de método"

        ucUsuarios -> dominio "Aplica as regras de usuário (RN01)" "Chamada de método"
        ucProjetos -> dominio "Aplica o ciclo de vida do projeto" "Chamada de método"
        ucPropostas -> dominio "Cria a proposta" "Chamada de método"
        ucContratos -> dominio "Aceita, recusa e gera o contrato" "Chamada de método"
        ucPagamentos -> dominio "Retém e libera o pagamento" "Chamada de método"

        ucUsuarios -> portasPersistencia "Consulta e inclui usuários" "Chamada de método"
        ucProjetos -> portasPersistencia "Lê e grava projetos em transação" "Chamada de método"
        ucPropostas -> portasPersistencia "Lê e grava propostas" "Chamada de método"
        ucContratos -> portasPersistencia "Grava tudo em uma transação" "Chamada de método"
        ucPagamentos -> portasPersistencia "Grava pagamento, contrato e projeto em transação" "Chamada de método"

        ucUsuarios -> portasSeguranca "Gera hash e emite o token" "Chamada de método"
        ucPropostas -> portaNotificacao "Notifica nova proposta" "Chamada de método"
        ucContratos -> portaNotificacao "Notifica aceite e recusa" "Chamada de método"
        ucPagamentos -> portaNotificacao "Notifica pagamento liberado" "Chamada de método"
        ucPagamentos -> portaPagamento "Cobra e repassa" "Chamada de método"

        repositoriosPg -> portasPersistencia "Implementa" "Implementação de interface"
        seguranca -> portasSeguranca "Implementa" "Implementação de interface"
        consoleNotificacao -> portaNotificacao "Implementa" "Implementação de interface"
        fakePagamento -> portaPagamento "Implementa" "Implementação de interface"

        repositoriosPg -> db "Lê e grava" "SQL (node-postgres)"
        consoleNotificacao -> servicoEmail "Simula o envio (registra no console)" "Console (simulado)"
        fakePagamento -> gatewayPagamento "Simula cobrança e repasse" "Chamada em processo (simulado)"
    }

    views {

        systemContext freelahub "C1_Contexto" {
            title "C1 - Contexto do FreelaHub"
            description "Usuários do FreelaHub e sistemas externos com que ele se integra."
            include *
            autoLayout lr
        }

        container freelahub "C2_Containers" {
            title "C2 - Containers do FreelaHub"
            description "Aplicação Web, API Backend e Banco de Dados, com tecnologias e protocolos."
            include *
            exclude "servicoEmail -> cliente"
            exclude "servicoEmail -> freelancer"
            autoLayout lr
        }

        component api "C3_API_Componentes" {
            title "C3 - Componentes da API Backend"
            description "Arquitetura Hexagonal: adaptadores de entrada, casos de uso por fatia, domínio, portas e adaptadores de saída. Duplo clique em um caso de uso abre o seu C4."
            include *
            autoLayout tb 300 200
        }

        component webapp "C3_Web_Componentes" {
            title "C3 - Componentes da Aplicação Web"
            description "Telas, rotas, sessão e o cliente da API com portas e adaptadores (ADR-007)."
            include *
            autoLayout lr
        }

        image dominio "C4_Geral" {
            image codigo/geral.png
            title "C4 - Código: visão geral da API"
        }

        image ucUsuarios "C4_RF01" {
            image codigo/rf01-usuarios.png
            title "C4 - Código: Cadastro e Autenticação (RF01)"
        }

        image ucProjetos "C4_RF02_RF03" {
            image codigo/rf02-projetos.png
            title "C4 - Código: Projetos (RF02 e RF03)"
        }

        image ucPropostas "C4_RF04_RF07" {
            image codigo/rf04-propostas.png
            title "C4 - Código: Propostas e Notificações (RF04 e RF07)"
        }

        image ucContratos "C4_RF05" {
            image codigo/rf05-contratos.png
            title "C4 - Código: Aceite de Proposta e Contratos (RF05)"
        }

        image ucPagamentos "C4_RF06" {
            image codigo/rf06-pagamentos.png
            title "C4 - Código: Pagamento com Retenção (RF06)"
        }

        styles {
            element "Person" {
                shape Person
                background #08427b
                color #ffffff
                fontSize 20
            }
            element "Software System" {
                shape RoundedBox
                background #1168bd
                color #ffffff
            }
            element "External" {
                shape RoundedBox
                background #737373
                color #ffffff
            }
            element "Container" {
                shape RoundedBox
                background #438dd5
                color #ffffff
            }
            element "Frontend" {
                shape WebBrowser
                background #2563eb
                color #ffffff
            }
            element "Backend" {
                shape Hexagon
                background #1168bd
                color #ffffff
            }
            element "Database" {
                shape Cylinder
                background #334155
                color #ffffff
            }
            element "Component" {
                shape RoundedBox
                background #438dd5
                color #ffffff
            }
            element "Entrada" {
                background #1d4ed8
                color #ffffff
            }
            element "Aplicacao" {
                background #0284c7
                color #ffffff
            }
            element "Dominio" {
                background #0f766e
                color #ffffff
            }
            element "Porta" {
                shape Hexagon
                background #7c3aed
                color #ffffff
            }
            element "Adaptador" {
                background #475569
                color #ffffff
            }
            element "Boundary" {
                color #0b4884
                strokeWidth 2
            }
            element "Group" {
                color #334155
            }
            relationship "Relationship" {
                color #64748b
                thickness 2
            }
        }
    }
}
