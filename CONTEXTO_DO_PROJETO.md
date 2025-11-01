# 📖 Contexto Completo do Projeto - Sistema de Comentários

## 🎯 Objetivo do Projeto

Desenvolver um **sistema SaaS de gerenciamento de comentários** para produtos de e-commerce que será oferecido como serviço para múltiplos clientes. O sistema se integra com a **API da Magazord** (plataforma de e-commerce) e permite que os clientes gerenciem comentários/avaliações de produtos de forma centralizada.

## 👥 Público-Alvo

**Clientes/Usuários do Sistema:**
- Lojistas que possuem e-commerce na plataforma Magazord
- Cada cliente tem seu próprio site/domínio
- Cada cliente gerencia seus próprios produtos e comentários de forma isolada (multi-tenant)

## 🔑 Requisitos Funcionais Definidos pelo Cliente

### 1. Autenticação e Multi-Tenancy
- Sistema com **login e senha** para cada cliente
- Cada cliente acessa apenas seus próprios dados
- **Isolamento completo** entre clientes (um não vê dados do outro)

### 2. Integração com Magazord
- Consumir **API da Magazord** para buscar produtos e categorias
- **Autenticação Basic Auth** (username e password)
- **Sincronização manual** via botão "Sincronizar" (não automática)
- Endpoints usados:
  - `GET /api/v2/site/produto` - Lista produtos com paginação
  - `GET /api/v2/site/categoria` - Lista categorias

### 3. Gerenciamento de Comentários

#### Campos de um Comentário:
- Nome do autor
- Texto do comentário
- Nota/avaliação (1-5 estrelas)
- Cidade (opcional)
- Estado (opcional)
- Foto (opcional - URL da imagem)
- Data de criação

#### Formas de Criar Comentários:
- **Manual:** Usuário digita cada comentário
- **Preparado para IA:** Sistema estruturado para futura integração com GPT/Claude para gerar comentários automaticamente

#### Atribuição de Comentários:
- **Produto específico:** Comentário vinculado a um produto individual
- **Categoria inteira:** Comentário vinculado a todos os produtos de uma categoria

#### Lógica de Prioridade (MUITO IMPORTANTE):
```
1. Sistema busca comentários do produto específico
2. Se encontrar comentários específicos → mostra APENAS esses
3. Se NÃO encontrar comentários específicos → mostra comentários da categoria
4. Essa prioridade permite criar comentários genéricos por categoria
   e sobrescrever para produtos específicos quando necessário
```

**Exemplo Prático:**
- Categoria "Tapetes" tem 10 comentários genéricos
- Produto "Tapete Azul" não tem comentários → mostra os 10 da categoria
- Produto "Tapete Vermelho" tem 3 comentários específicos → mostra APENAS esses 3
- Produto "Tapete Verde" não tem comentários → mostra os 10 da categoria

### 4. API Pública para Consulta

**Objetivo:** Sites dos clientes consultam essa API para exibir comentários

**Requisitos:**
- Endpoint que recebe SKU do produto
- Retorna comentários em JSON
- **Alta escalabilidade** - pode receber muitas requisições
- **Cache Redis** para performance
- **Validação de domínio** - apenas domínios autorizados podem consultar

**Endpoints Implementados:**
- `GET /api/comments/:productId` - Busca por ID
- `GET /api/comments/sku/:sku` - Busca por SKU (recomendado)

### 5. Widget JavaScript Embed

**Objetivo:** Cliente adiciona um script no site e comentários aparecem automaticamente

**Características:**
- Plug and play (copiar/colar)
- Auto-renderiza os comentários
- Mostra média de avaliações
- Responsivo (mobile, tablet, desktop)
- Customizável (tema claro/escuro)

**Uso:**
```html
<div id="comments-widget"></div>
<script
  src="http://ip:4000/widget/embed.js"
  data-product-sku="SKU_DO_PRODUTO">
</script>
```

### 6. Configurações do Cliente

Cada cliente cadastra no sistema:
- **URL do site:** Onde os comentários serão exibidos
- **URL da API Magazord:** Ex: https://loja.painel.magazord.com.br
- **Username Magazord:** Usuário da API
- **Password Magazord:** Senha da API (armazenada criptografada)

### 7. Dashboard Analytics

**Estatísticas mostradas:**
- Total de comentários criados pelo cliente
- Média de avaliações de cada produto
- Total de produtos sincronizados
- Total de categorias sincronizadas

## 🏗️ Stack Tecnológica Escolhida

### Frontend - Dashboard
- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS** (estilização)
- **shadcn/ui** (componentes UI modernos)
- **NextAuth.js** (autenticação)
- **React Hook Form + Zod** (formulários e validação)
- **Prisma** (ORM para banco de dados)

### Backend - API Pública
- **Node.js**
- **Express** (framework web)
- **TypeScript**
- **Prisma** (ORM)
- **ioredis** (cliente Redis)
- **helmet** (segurança)
- **cors** (CORS)
- **express-rate-limit** (rate limiting)

### Banco de Dados
- **PostgreSQL 16** (porta 5435)
- **Redis 7** (cache, porta 6379)

### DevOps
- **Docker Compose** (orquestração)
- **Docker** (containerização)
- **Multi-stage builds** (otimização de imagens)

### Portas Definidas
- **3333:** Frontend Dashboard (Next.js)
- **4000:** API Pública (Node.js)
- **5435:** PostgreSQL (não usar 5432 pois já tem outro rodando)
- **6379:** Redis

## 📊 Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Lojista)                        │
│  Acessa Dashboard → Sincroniza → Cria Comentários          │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│              FRONTEND - Dashboard Next.js                   │
│                     Porta 3333                              │
│  - Autenticação (NextAuth.js)                              │
│  - Páginas: Login, Dashboard, Produtos,                    │
│             Categorias, Comentários, Settings               │
│  - API Routes (Backend do Dashboard)                        │
└────────┬──────────────────────────┬─────────────────────────┘
         │                          │
         │ API Routes               │ Prisma ORM
         ▼                          ▼
┌─────────────────┐        ┌──────────────────┐
│  API Magazord   │        │   PostgreSQL     │
│   (Externa)     │        │   Porta 5435     │
│                 │        │  ┌──────────────┐│
│ - Produtos      │        │  │ users        ││
│ - Categorias    │        │  │ products     ││
│                 │        │  │ categories   ││
│ Basic Auth      │        │  │ comments     ││
└─────────────────┘        │  └──────────────┘│
                           └──────────────────┘
                                    ▲
                                    │
                           ┌────────┴────────┐
                           │                 │
┌──────────────────────────┴─┐      ┌───────┴──────┐
│  API PÚBLICA Node.js       │      │    Redis     │
│      Porta 4000            │◀─────│  Porta 6379  │
│                            │      │   (Cache)    │
│ - GET /api/comments/:sku   │      └──────────────┘
│ - GET /widget/embed.js     │
│ - Rate Limiting            │
│ - Domain Validation        │
└──────────┬─────────────────┘
           │
           │ JSON Response
           │ ou Widget JS
           ▼
┌─────────────────────────────────────────────────────────────┐
│               SITES DOS CLIENTES (Externa)                  │
│  - Página de produto com widget embed                       │
│  - Widget busca e renderiza comentários automaticamente     │
└─────────────────────────────────────────────────────────────┘
```

## 🗄️ Schema do Banco de Dados

### Tabela: users
```sql
- id: String (CUID)
- email: String (único)
- password: String (bcrypt hash)
- name: String
- siteUrl: String? (URL do site do cliente)
- magazordUrl: String? (URL da API Magazord)
- magazordUser: String? (usuário da API)
- magazordPass: String? (senha criptografada)
- createdAt: DateTime
- updatedAt: DateTime
```

### Tabela: products
```sql
- id: Int (PK, vem da Magazord)
- codigo: String (SKU)
- nome: String
- modelo: String?
- acompanha: Text?
- palavraChave: Text?
- tipo: Int?
- marca: Int?
- ativo: Boolean
- categorias: Int[] (array de IDs de categorias)
- userId: String (FK → users.id) [MULTI-TENANT]
- syncedAt: DateTime
```

### Tabela: categories
```sql
- id: Int (PK, vem da Magazord)
- nome: String
- pai: Int? (categoria pai, para hierarquia)
- userId: String (FK → users.id) [MULTI-TENANT]
- syncedAt: DateTime
```

### Tabela: comments
```sql
- id: String (CUID)
- authorName: String
- text: Text
- rating: Int (1-5)
- city: String?
- state: String?
- photo: String? (URL)
- createdAt: DateTime
- updatedAt: DateTime
- productId: Int? (FK → products.id)
- categoryId: Int? (FK → categories.id)
- userId: String (FK → users.id) [MULTI-TENANT]

Constraint: Apenas UM de productId ou categoryId deve estar preenchido
```

### Índices Importantes
```sql
- products(userId, codigo)
- products(userId, ativo)
- categories(userId)
- categories(userId, pai)
- comments(productId)
- comments(categoryId)
- comments(userId, productId)
- comments(userId, categoryId)
```

## 🔐 Segurança Implementada

### 1. Autenticação
- **NextAuth.js** com estratégia Credentials
- Senhas hasheadas com **bcrypt** (salt rounds: 10)
- **JWT tokens** para sessão (duração: 30 dias)
- Middleware protege rotas `/dashboard/*`

### 2. Multi-Tenancy
- Todas as queries filtram por `userId`
- Cliente A **NUNCA** vê dados do cliente B
- Validação em todas as API Routes

### 3. API Pública
- **CORS** configurado
- **Rate Limiting:** 100 requisições por 15 minutos por IP
- **Helmet** para headers de segurança
- Validação de domínio (referer check)

### 4. Banco de Dados
- **Prisma ORM** previne SQL Injection
- **Validação com Zod** em todos os inputs
- **XSS Prevention** em outputs

### 5. Credenciais Magazord
- Senha armazenada criptografada (pode adicionar crypto.encrypt)
- Transmissão via HTTPS em produção

## 🚀 Fluxo de Uso do Sistema

### 1. Setup Inicial (Cliente)
```
1. Cliente acessa http://ip:3333/register
2. Cria conta (nome, email, senha)
3. Faz login em /login
4. É redirecionado para /dashboard
```

### 2. Configuração Magazord
```
1. Vai em Configurações
2. Preenche:
   - URL do site (ex: https://minhaloja.com.br)
   - URL API Magazord (ex: https://minhaloja.painel.magazord.com.br)
   - Usuário Magazord
   - Senha Magazord
3. Salva
```

### 3. Sincronização
```
1. Produtos:
   - Vai em "Produtos"
   - Clica "Sincronizar Produtos"
   - Sistema busca TODOS os produtos da Magazord (paginação automática)
   - Salva no banco local

2. Categorias:
   - Vai em "Categorias"
   - Clica "Sincronizar Categorias"
   - Sistema busca TODAS as categorias
   - Salva no banco local
```

### 4. Criar Comentários
```
OPÇÃO A - Comentário para Produto:
1. Vai em "Comentários"
2. Clica "Novo Comentário"
3. Preenche dados (nome, texto, nota, cidade, estado, foto)
4. Seleciona "Produto" e escolhe o produto
5. Salva

OPÇÃO B - Comentário para Categoria:
1. Mesmos passos acima
2. Mas seleciona "Categoria" ao invés de produto
3. Esse comentário aparecerá para TODOS os produtos dessa categoria
4. EXCETO para produtos que já têm comentários específicos
```

### 5. Uso no Site do Cliente
```
OPÇÃO A - Widget JavaScript:
<div id="comments-widget"></div>
<script src="http://ip:4000/widget/embed.js"
        data-product-sku="1007">
</script>

OPÇÃO B - API Direta:
fetch('http://ip:4000/api/comments/sku/1007')
  .then(res => res.json())
  .then(data => {
    // Renderizar comentários manualmente
  })
```

## 📁 Estrutura de Arquivos Importante

```
comentsSystem/
├── CONTEXTO_DO_PROJETO.md          # ESTE ARQUIVO
├── README.md                        # Documentação técnica completa
├── INSTALACAO_RAPIDA.md            # Guia rápido
├── CHECKLIST_INSTALACAO.md         # Checklist passo a passo
├── EXEMPLO_WIDGET.html             # Exemplo de uso do widget
├── docker-compose.yml              # Orquestração Docker
├── .env                            # Variáveis de ambiente (raiz)
│
├── frontend/                       # Dashboard Next.js
│   ├── .env                       # Vars do frontend
│   ├── prisma/
│   │   └── schema.prisma          # Schema do banco
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/            # Rotas públicas
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   ├── (dashboard)/       # Rotas protegidas
│   │   │   │   ├── layout.tsx    # Sidebar + nav
│   │   │   │   └── dashboard/page.tsx
│   │   │   ├── api/               # Backend do dashboard
│   │   │   │   ├── auth/
│   │   │   │   │   ├── [...nextauth]/route.ts
│   │   │   │   │   └── register/route.ts
│   │   │   │   ├── sync/
│   │   │   │   │   ├── products/route.ts
│   │   │   │   │   └── categories/route.ts
│   │   │   │   ├── comments/
│   │   │   │   │   ├── route.ts
│   │   │   │   │   └── [id]/route.ts
│   │   │   │   └── settings/route.ts
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── globals.css
│   │   │   └── providers.tsx
│   │   ├── components/ui/         # Componentes shadcn/ui
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   └── ...
│   │   ├── lib/
│   │   │   ├── prisma.ts          # Cliente Prisma
│   │   │   ├── auth.ts            # Configuração NextAuth
│   │   │   ├── utils.ts           # Utilidades
│   │   │   └── magazord.ts        # Cliente API Magazord
│   │   └── types/
│   │       └── next-auth.d.ts     # Types do NextAuth
│   ├── middleware.ts              # Proteção de rotas
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── Dockerfile
│
└── api/                            # API Pública Node.js
    ├── .env                       # Vars da API
    ├── prisma/
    │   └── schema.prisma          # Mesmo schema (sincronizado)
    ├── src/
    │   ├── index.ts               # Entry point
    │   ├── lib/
    │   │   ├── prisma.ts          # Cliente Prisma
    │   │   └── redis.ts           # Cliente Redis + cache helpers
    │   └── routes/
    │       ├── comments.ts        # Endpoints de comentários
    │       └── widget.ts          # Widget JavaScript
    ├── tsconfig.json
    ├── package.json
    └── Dockerfile
```

## 🔄 Fluxo de Dados - Sincronização Magazord

```
1. Cliente clica "Sincronizar Produtos"
   ↓
2. Frontend chama POST /api/sync/products
   ↓
3. Backend busca credenciais Magazord do user
   ↓
4. Testa conexão com Magazord
   ↓
5. Loop de paginação:
   - Busca página 1 (limit 100)
   - Busca página 2 (limit 100)
   - ... até hasMore = false
   - Aguarda 500ms entre requests (evitar rate limit)
   ↓
6. Delete produtos antigos do user
   ↓
7. Insert todos os novos produtos
   ↓
8. Retorna: {success: true, count: X}
```

## 🔄 Fluxo de Dados - Consulta de Comentários

```
1. Site do cliente carrega widget
   ↓
2. Widget faz: GET /api/comments/sku/1007
   ↓
3. API verifica cache Redis (key: comments:sku:1007)
   ↓
4. Se encontrar no cache → retorna imediatamente
   ↓
5. Se NÃO encontrar no cache:
   ↓
   5.1. Busca produto por SKU no banco
   ↓
   5.2. Busca comentários do produto (productId = 1007)
   ↓
   5.3. SE encontrar comentários específicos:
        → retorna esses (source: "product")
        → salva no cache (TTL 5min)
   ↓
   5.4. SE NÃO encontrar comentários específicos:
        → busca comentários das categorias do produto
        → retorna esses (source: "category")
        → salva no cache (TTL 5min)
   ↓
6. Widget recebe JSON e renderiza na página
```

## 🎨 Design System

### Cores (Tailwind CSS)
- **Primary:** Azul escuro (#1e40af)
- **Success:** Verde (#10b981)
- **Warning:** Amarelo (#f59e0b)
- **Error:** Vermelho (#ef4444)
- **Muted:** Cinza (#6b7280)

### Componentes UI (shadcn/ui)
- Button, Input, Label, Card, Select
- Toast (notificações)
- Dialog (modais)
- Dropdown Menu

### Layout
- **Sidebar:** Desktop (fixed, 256px)
- **Mobile:** Hamburger menu
- **Responsivo:** Breakpoints Tailwind (sm, md, lg, xl)

## 🐛 Pontos de Atenção para IAs

### 1. Multi-Tenancy é CRÍTICO
**SEMPRE** filtrar por `userId` em TODAS as queries:
```typescript
// ✅ CORRETO
const products = await prisma.product.findMany({
  where: { userId: session.user.id }
});

// ❌ ERRADO (vazamento de dados!)
const products = await prisma.product.findMany();
```

### 2. Prioridade de Comentários
```typescript
// Lógica implementada:
// 1. Buscar comentários do produto
if (productComments.length > 0) {
  return productComments; // PARA AQUI
}
// 2. Só busca categoria se não encontrou do produto
return categoryComments;
```

### 3. Sincronização Magazord
- Sempre usar paginação (não tentar buscar tudo de uma vez)
- Delay de 500ms entre requests
- Deletar dados antigos ANTES de inserir novos (evitar duplicatas)

### 4. Cache Redis
- TTL padrão: 300s (5 minutos)
- Keys: `comments:product:ID` ou `comments:sku:SKU`
- Invalidar cache quando comentários forem criados/editados/deletados

### 5. Validação de Inputs
```typescript
// Sempre usar Zod para validar
const schema = z.object({
  authorName: z.string().min(2),
  rating: z.number().min(1).max(5),
  // ...
});
```

## 📝 Exemplo de Resposta da API Magazord

### Produtos:
```json
{
  "status": "success",
  "data": {
    "items": [
      {
        "id": 10913,
        "nome": "Passadeira Em Couro 3D",
        "codigo": "1007",
        "modelo": "Passadeira",
        "ativo": true,
        "categorias": [22, 45, 67]
      }
    ],
    "total": 2055,
    "page": 1,
    "has_more": true
  }
}
```

### Categorias:
```json
{
  "status": "success",
  "data": {
    "items": [
      {
        "id": 22,
        "nome": "Tapetes",
        "pai": null
      },
      {
        "id": 45,
        "nome": "Tapetes de Sala",
        "pai": 22
      }
    ],
    "total": 119,
    "has_more": false
  }
}
```

## 🚀 Deploy e Escalabilidade

### Modo Desenvolvimento (Atual)
```bash
# PostgreSQL + Redis no Docker
docker-compose up postgres redis -d

# Frontend com PM2
cd frontend && npm run dev

# API com PM2
cd api && npm run dev
```

### Modo Produção (Docker Completo)
```bash
docker-compose up -d --build
# Todos os serviços em containers
```

### Escalabilidade
- **Frontend:** Pode usar múltiplas instâncias (stateless)
- **API:** Pode usar múltiplas instâncias (stateless com Redis compartilhado)
- **PostgreSQL:** Replicação master-slave se necessário
- **Redis:** Redis Cluster para alta disponibilidade
- **Load Balancer:** Nginx ou Traefik na frente

## 📊 Métricas de Performance Esperadas

- **Cache Hit Rate:** ~80% (Redis)
- **Response Time API:** < 50ms (com cache) | < 200ms (sem cache)
- **Dashboard Load Time:** < 2s
- **Sincronização:** ~100 produtos/segundo

## 🔮 Funcionalidades Futuras Planejadas

1. **Geração de Comentários com IA**
   - Integração com GPT-4 ou Claude
   - Gerar comentários baseados em características do produto
   - Variação de tom e estilo

2. **Analytics Avançado**
   - Gráficos de evolução temporal
   - Produtos mais/menos comentados
   - Sentimento dos comentários

3. **Moderação**
   - Aprovação manual de comentários
   - Filtro de palavrões
   - Report de comentários

4. **Webhooks**
   - Notificar cliente quando novo comentário é criado
   - Integração com Slack/Discord

5. **API Keys**
   - Sistema de API Keys por cliente
   - Rate limiting por cliente

## 💡 Decisões Arquiteturais Importantes

### Por que Next.js?
- SSR/SSG para SEO
- App Router moderno
- API Routes = Backend integrado
- TypeScript first-class
- Ecossistema rico

### Por que Prisma?
- Type-safe queries
- Migrations automáticas
- Prevent SQL injection
- Multi-banco (PostgreSQL, MySQL, etc)

### Por que Redis?
- Cache extremamente rápido (< 1ms)
- TTL automático
- Pub/Sub para futuras features

### Por que Docker?
- Portabilidade total
- Fácil migração entre servidores
- Isolamento de ambientes
- Rollback fácil

### Por que separar API Pública?
- Escalar independentemente
- Diferentes SLAs
- Segurança (dashboard interno ≠ API pública)
- Diferentes tecnologias se necessário

## 🆘 Troubleshooting Comum

### "Cannot connect to database"
- Verificar se PostgreSQL está rodando: `docker-compose ps`
- Verificar porta 5435 não está em uso
- Verificar `DATABASE_URL` no .env

### "Redis connection failed"
- Verificar se Redis está rodando
- Verificar porta 6379
- Verificar `REDIS_URL` no .env

### "NextAuth error"
- Verificar `NEXTAUTH_SECRET` está definido
- Verificar `NEXTAUTH_URL` aponta para o servidor correto

### "Magazord sync failed"
- Verificar credenciais Magazord
- Verificar URL está correta (com https://)
- Verificar usuário tem permissões na API

## 🎓 Para IAs que Forem Trabalhar Neste Código

### Padrões a Seguir:
1. **Sempre** adicionar `userId` em queries multi-tenant
2. **Sempre** validar inputs com Zod
3. **Sempre** usar try/catch em async functions
4. **Sempre** retornar JSON padronizado: `{success: boolean, data?: any, error?: string}`
5. **Sempre** adicionar loading states no frontend
6. **Sempre** mostrar toast de feedback ao usuário

### Convenções de Código:
- **Componentes:** PascalCase (ex: `CommentCard.tsx`)
- **Funções:** camelCase (ex: `fetchComments`)
- **Constantes:** UPPER_SNAKE_CASE (ex: `CACHE_TTL`)
- **Tipos:** PascalCase com prefixo (ex: `CommentCreateInput`)

### Commit Messages:
- `feat: adiciona funcionalidade X`
- `fix: corrige bug em Y`
- `refactor: melhora performance de Z`
- `docs: atualiza documentação`

## 📞 Informações de Contato

- **Desenvolvedor Original:** Claude (Anthropic AI)
- **Cliente:** Usuario Ubuntu
- **Servidor:** 172.31.23.229
- **Data de Criação:** 2025-11-01

---

**Este documento deve ser lido COMPLETAMENTE por qualquer IA antes de fazer modificações no código.**

**Última Atualização:** 2025-11-01
