# Fintech API with AI

Projeto de API fintech em Node.js e TypeScript com integração de IA, métricas e testes automatizados.

## Visão geral

Esta aplicação fornece uma API REST para uma fintech, com:
- Cadastro e login de usuários
- Gerenciamento de contas e saldo
- Transferências PIX com validação antifraude por IA
- Notificações de eventos (PIX enviado/recebido, alertas de segurança)
- Métricas Prometheus
- Testes de integração com Allure

## Estrutura do projeto

- `src/server.ts` - ponto de entrada do servidor Express
- `src/modules/` - módulos de domínio:
  - `users` - cadastro, login e autenticação JWT
  - `accounts` - perfil e saldo
  - `pix` - transferências PIX e fluxo antifraude
  - `antifraud` - camada de análise de risco usando OpenAI
  - `notifications` - serviço de alertas e notificações
  - `cards` - gestão e segurança de cartões virtuais
- `src/shared/` - infraestrutura compartilhada:
  - `infra/database` - conexão Knex com PostgreSQL
  - `infra/metrics/Monitor.ts` - métricas `prom-client`
  - `middlewares/auth.ts` - autenticação JWT
  - `utils/analyzer.ts` - análise de falhas com OpenAI
- `tests/` - testes de integração e e2e
- `docker-compose.yml` - serviços Docker para PostgreSQL, Prometheus e Grafana
- `knexfile.ts` - configuração de migration do banco
- `scripts/run-tests-with-allure.js` - script de testes + geração de relatório Allure

## Requisitos

- Node.js 18+ / 20+
- npm
- Docker (para PostgreSQL e infraestrutura observability)

## Instalação

1. Instale dependências:

```bash
npm install
```

2. Crie o arquivo de variáveis de ambiente:

```bash
copy .env.example .env
```

3. Edite `.env` conforme necessário. Se usar OpenAI, informe a chave em `OPENAI_API_KEY`.

## Infraestrutura local

Para subir os serviços de infraestrutura:

```bash
npm run infra:up
```

Isso iniciará:
- PostgreSQL em `localhost:5432` com usuário `admin` / senha `password123`
- Prometheus em `http://localhost:9090`
- Grafana em `http://localhost:3000`

## Banco de dados

Após subir o container PostgreSQL:

```bash
npm run migrate:latest
```

## Executar o servidor

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

- Health check: `GET /health`
- Métricas: `GET /metrics`

## Testes

Executar o suite de testes:

```bash
npm test
```

Se quiser assistir em tempo real:

```bash
npm run test:watch
```

### Relatório Allure

Gerar relatório:

```bash
npm run allure:generate
```

Abrir relatório:

```bash
npm run allure:open
```

## Variáveis de ambiente

O projeto usa as seguintes variáveis:

- `PORT` - porta do servidor (padrão `3000`)
- `JWT_SECRET` - segredo JWT para autenticação
- `OPENAI_API_KEY` - chave OpenAI para antifraude e análise de falhas
- `DB_HOST` - host PostgreSQL
- `DB_PORT` - porta PostgreSQL
- `DB_USER` - usuário PostgreSQL
- `DB_PASSWORD` - senha PostgreSQL
- `DB_NAME` - nome do banco de dados PostgreSQL

## Componentes principais

- **Autenticação**: JWT usado para proteger rotas de transferência PIX e notificações.
- **Antifraude**: antes de efetivar um PIX, o serviço `AntifraudService` analisa o risco.
- **Notificações**: eventos de transação e bloqueio geram mensagens para os usuários.
- **Métricas**: `prom-client` coleta métricas em `/metrics`.
- **IA**: `OpenAI` é usado para análise de falhas e detecção de risco, mas o sistema agora funciona com fallback local caso a chave não exista.

## API Endpoints

### Autenticação e Usuários

#### `POST /register`
Cria um novo usuário e automaticamente gera uma conta bancária associada.

**Corpo da requisição:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "senha123",
  "cpf": "12345678901"
}
```

**Resposta de sucesso (201):**
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "12345678901",
  "balance": 0,
  "created_at": "2026-05-12T12:00:00.000Z",
  "account": {
    "branch": "0001",
    "number": "12345-6"
  }
}
```

**Erros possíveis:**
- `400`: Campos obrigatórios faltando ou usuário/CPF já existe
- `500`: Erro interno do servidor

#### `POST /login`
Autentica um usuário existente e retorna um token JWT.

**Corpo da requisição:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Resposta de sucesso (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "balance": 0
  }
}
```

**Erros possíveis:**
- `400`: Email ou senha não fornecidos
- `401`: Credenciais inválidas
- `500`: Erro interno do servidor

### Conta e Perfil

#### `GET /me`
Retorna o perfil completo do usuário autenticado, incluindo dados da conta bancária.

**Cabeçalhos obrigatórios:**
```
Authorization: Bearer <token_jwt>
```

**Resposta de sucesso (200):**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "12345678901",
  "balance": 0,
  "branch": "0001",
  "account_number": "12345-6"
}
```

**Erros possíveis:**
- `401`: Token inválido ou expirado
- `404`: Usuário não encontrado
- `500`: Erro interno do servidor

#### `GET /balance`
Retorna apenas o saldo atual do usuário autenticado (endpoint otimizado para consultas rápidas).

**Cabeçalhos obrigatórios:**
```
Authorization: Bearer <token_jwt>
```

**Resposta de sucesso (200):**
```json
{
  "balance": 150.50
}
```

**Erros possíveis:**
- `401`: Token inválido ou expirado
- `500`: Erro interno do servidor

### Transferências PIX

#### `POST /pix/transfer`
Realiza uma transferência PIX para outro usuário identificado pelo CPF.

**Cabeçalhos obrigatórios:**
```
Authorization: Bearer <token_jwt>
```

**Corpo da requisição:**
```json
{
  "receiverCpf": "98765432100",
  "amount": 100.00
}
```

**Resposta de sucesso (201):**
```json
{
  "message": "PIX realizado com sucesso",
  "transaction": {
    "id": 1,
    "sender_id": 1,
    "receiver_id": 2,
    "amount": 100,
    "type": "PIX",
    "created_at": "2026-05-12T12:00:00.000Z"
  },
  "ai_score": 25
}
```

**Erros possíveis:**
- `400`: Saldo insuficiente, destinatário não encontrado, antifraude bloqueou, etc.
- `401`: Token inválido ou expirado
- `500`: Erro interno do servidor

### Notificações

#### `GET /notifications`
Retorna o histórico de notificações do usuário autenticado.

**Cabeçalhos obrigatórios:**
```
Authorization: Bearer <token_jwt>
```

**Resposta de sucesso (200):**
```json
[
  {
    "id": 1,
    "user_id": 1,
    "type": "PIX_RECEIVED",
    "message": "Você recebeu um PIX de R$ 100.00 de João Silva.",
    "created_at": "2026-05-12T12:00:00.000Z"
  },
  {
    "id": 2,
    "user_id": 1,
    "type": "SECURITY_ALERT",
    "message": "Uma tentativa de transferência foi bloqueada por comportamento atípico.",
    "created_at": "2026-05-12T11:45:00.000Z"
  }
]
```

**Erros possíveis:**
- `401`: Token inválido ou expirado
- `500`: Erro interno do servidor

### Cartões Virtuais

#### `POST /cards/virtual`
Gera um novo cartão virtual para o usuário autenticado.

**Cabeçalhos obrigatórios:**
```
Authorization: Bearer <token_jwt>
```

**Corpo da requisição:** Nenhum (dados do usuário são obtidos do token)

**Resposta de sucesso (201):**
```json
{
  "id": 1,
  "user_id": 1,
  "card_number": "4111111111111111",
  "cvv": "123",
  "expiration_date": "12/29",
  "created_at": "2026-05-12T12:00:00.000Z"
}
```

**Erros possíveis:**
- `401`: Token inválido ou expirado
- `500`: Erro interno do servidor

### Monitoramento e Health Check

#### `GET /health`
Endpoint de health check para verificar se a aplicação está funcionando.

**Resposta de sucesso (200):**
```json
{
  "status": "OK",
  "service": "Fintech API with AI",
  "timestamp": "2026-05-12T12:00:00.000Z"
}
```

#### `GET /metrics`
Endpoint Prometheus para coleta de métricas da aplicação.

**Resposta de sucesso (200):** Dados no formato Prometheus (texto plano)

Exemplo de resposta:
```
# HELP fintech_notifications_total Total de notificações enviadas por tipo
# TYPE fintech_notifications_total counter
fintech_notifications_total{type="PIX_SENT"} 5
fintech_notifications_total{type="PIX_RECEIVED"} 3
# HELP fintech_pix_transactions_total Total de transações PIX
# TYPE fintech_pix_transactions_total counter
fintech_pix_transactions_total{status="success"} 8
fintech_pix_transactions_total{status="failure"} 1
```

## Estrutura do Banco de Dados

O projeto utiliza PostgreSQL com as seguintes tabelas principais:

### `users`
Armazena dados dos usuários da fintech.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Chave primária (gerada automaticamente) |
| `name` | VARCHAR | Nome completo do usuário |
| `email` | VARCHAR | Email único do usuário |
| `password` | VARCHAR | Senha criptografada (bcrypt) |
| `cpf` | VARCHAR(11) | CPF único do usuário |
| `balance` | DECIMAL(12,2) | Saldo atual da conta |
| `created_at` | TIMESTAMP | Data de criação |
| `updated_at` | TIMESTAMP | Data de atualização |

### `accounts`
Contas bancárias associadas aos usuários.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Chave primária (gerada automaticamente) |
| `user_id` | UUID | Referência ao usuário (FK) |
| `branch` | VARCHAR | Número da agência |
| `account_number` | VARCHAR | Número da conta |
| `created_at` | TIMESTAMP | Data de criação |
| `updated_at` | TIMESTAMP | Data de atualização |

### `transactions`
Histórico de transações PIX realizadas.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Chave primária (gerada automaticamente) |
| `sender_id` | UUID | ID do remetente (FK para users) |
| `receiver_id` | UUID | ID do destinatário (FK para users) |
| `amount` | DECIMAL(12,2) | Valor da transação |
| `type` | VARCHAR | Tipo da transação (padrão: "PIX") |
| `created_at` | TIMESTAMP | Data/hora da transação |

### `notifications`
Sistema de notificações para alertas e eventos.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Chave primária (gerada automaticamente) |
| `user_id` | UUID | ID do usuário destinatário (FK) |
| `type` | VARCHAR | Tipo da notificação (PIX_RECEIVED, PIX_SENT, SECURITY_ALERT, CARD_CREATED) |
| `message` | VARCHAR | Conteúdo da mensagem |
| `read` | BOOLEAN | Status de leitura (padrão: false) |
| `created_at` | TIMESTAMP | Data/hora da notificação |

### `virtual_cards`
Cartões virtuais gerados para os usuários.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | UUID | Chave primária (gerada automaticamente) |
| `user_id` | UUID | ID do usuário proprietário (FK) |
| `card_number` | VARCHAR(16) | Número do cartão (único) |
| `card_holder` | VARCHAR | Nome no cartão |
| `expiration_date` | VARCHAR | Data de expiração (MM/YY) |
| `is_active` | BOOLEAN | Status do cartão (padrão: true) |
| `limit` | DECIMAL(12,2) | Limite do cartão (padrão: 1000.00) |
| `created_at` | TIMESTAMP | Data de criação |
| `updated_at` | TIMESTAMP | Data de atualização |

## Como testar a API

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Registrar um usuário
```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@email.com",
    "password": "senha123",
    "cpf": "12345678901"
  }'
```

### 3. Fazer login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@email.com",
    "password": "senha123"
  }'
```

Salve o token retornado para usar nos próximos requests.

### 4. Ver perfil
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/me
```

### 5. Ver saldo
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/balance
```

### 6. Criar cartão virtual
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/cards/virtual
```

### 7. Ver notificações
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3000/notifications
```

### 8. Fazer transferência PIX
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  http://localhost:3000/pix/transfer \
  -d '{
    "receiverCpf": "98765432100",
    "amount": 50.00
  }'
```

### 9. Ver métricas
```bash
curl http://localhost:3000/metrics
```

## Arquitetura dos Módulos

### Fluxo de Transferência PIX
1. **Autenticação**: Middleware verifica token JWT
2. **Validação de negócio**: Verifica saldo, destinatário existe, não auto-transferência
3. **Antifraude IA**: Consulta OpenAI ou usa regras locais para avaliar risco
4. **Transação atômica**: Débito e crédito em uma única transação SQL
5. **Notificações**: Envia alertas para remetente e destinatário
6. **Métricas**: Registra contadores de transações

### Sistema de Antifraude
- **Com OpenAI**: Prompt detalhado analisa valor, histórico e CPF destino
- **Fallback local**: Regras simples (valor > R$ 5000 ou histórico baixo = alto risco)
- **Bloqueio**: Transação rejeitada com notificação de segurança
- **Aprovação**: Transação prossegue normalmente

### Notificações
- **Tipos**: `PIX_SENT`, `PIX_RECEIVED`, `SECURITY_ALERT`, `CARD_CREATED`
- **Persistência**: Armazenadas no banco para histórico
- **Consulta**: Endpoint dedicado para visualizar todas as notificações

### Cartões Virtuais
- **Geração**: Dados fictícios (não reais) para demonstração
- **Segurança**: CVV e dados não expostos em listagens
- **Notificação**: Usuário é alertado sobre criação do cartão

## Desenvolvimento e Contribuição

### Scripts Disponíveis

- `npm run dev` - Inicia o servidor em modo desenvolvimento com hot-reload
- `npm run build` - Compila o TypeScript para JavaScript
- `npm run start` - Executa o servidor em produção
- `npm run test` - Executa todos os testes com geração de relatório Allure
- `npm run test:watch` - Executa testes em modo watch
- `npm run lint` - Executa o linter ESLint
- `npm run infra:up` - Sobe os containers Docker (PostgreSQL, Prometheus, Grafana)
- `npm run infra:down` - Para os containers Docker
- `npm run migrate:latest` - Executa as migrações do banco
- `npm run migrate:rollback` - Reverte a última migração
- `npm run migrate:make` - Cria uma nova migração
- `npm run allure:generate` - Gera relatório Allure dos testes
- `npm run allure:open` - Abre o relatório Allure no navegador
- `npm run allure:clear` - Limpa relatórios Allure antigos

### Estrutura de Testes

- **tests/integration/** - Testes de integração que validam fluxos completos
- **tests/e2e/** - Testes end-to-end (ainda não implementados)
- **tests/ai-scripts/** - Scripts auxiliares para geração de cenários com IA

### Monitoramento

- **Prometheus**: Coleta métricas em `/metrics`
- **Grafana**: Dashboard de visualização (porta 3000)
- Métricas customizadas:
  - `fintech_notifications_total` - Contador de notificações por tipo
  - `fintech_pix_transactions_total` - Contador de transações PIX por status

### Boas Práticas

- **Segurança**: Mensagens de erro genéricas, validação antifraude, JWT com expiração
- **Transações**: Operações críticas usam transações atômicas no banco
- **Fallback**: Sistema funciona sem OpenAI usando regras locais
- **Logs**: Console.error para debugging, sem exposição de dados sensíveis
- **Testes**: Cobertura de cenários críticos (autenticação, PIX, antifraude)

## Observações finais

- Para executar os testes de integração com sucesso, o PostgreSQL precisa estar ativo e acessível.
- Se você não tiver `OPENAI_API_KEY`, os fluxos de antifraude e análise continuam funcionando com lógica local de fallback.
- O `docker-compose.yml` já define a base do banco e áreas de observabilidade.
