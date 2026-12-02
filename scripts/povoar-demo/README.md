# Povoamento para demonstração

Cria dados de exemplo pela própria API, para a plataforma parecer em uso na apresentação. As regras de negócio valem normalmente: senha com hash, RN02 a RN07, transações e notificações.

O que é criado:
- 6 clientes e 10 freelancers
- 21 projetos: 6 concluídos, 6 em andamento (4 com pagamento retido), 2 cancelados e 7 abertos
- 44 propostas, 12 contratos e 10 pagamentos

Depois, as datas são distribuídas pelas últimas seis semanas.

## Como usar

Com o ambiente no ar (`docker compose up -d`), na raiz do repositório:

```bash
node scripts/povoar-demo/povoar.mjs
docker compose exec -T db sh -c 'psql -q -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < scripts/povoar-demo/datas-retroativas.sql
```

O primeiro comando chama a API em `http://localhost:3000` (outra URL pode ser passada em `API=...`) e gera `datas-retroativas.sql`. O segundo aplica as datas no banco.

Rode em um banco recém-criado (`docker compose down -v && docker compose up -d`). Os usuários são reaproveitados se já existirem, mas projetos e propostas são criados de novo a cada execução.

## Contas

Todas com a senha `Freela@2026`, no formato `nome.sobrenome@exemplo.com.br`.

| Papel | E-mail | Situação |
|---|---|---|
| Cliente | `ana.souza@exemplo.com.br` | Projeto concluído, loja virtual com pagamento retido e campanha aberta com 3 propostas |
| Cliente | `fernando.alves@exemplo.com.br` | Landing page aberta ainda sem propostas |
| Freelancer | `lucas.martins@exemplo.com.br` | Contratos em andamento e várias propostas enviadas |
