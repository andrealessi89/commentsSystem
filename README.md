# Sistema de Gerenciamento de Comentários

Sistema completo para gerenciar comentários de produtos de e-commerce integrado com a plataforma Magazord.

## 📋 Índice

- [Características](#características)
- [Arquitetura](#arquitetura)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Uso](#uso)
- [API Pública](#api-pública)
- [Widget JavaScript](#widget-javascript)
- [Desenvolvimento](#desenvolvimento)
- [Deploy](#deploy)
- [Migração de Servidor](#migração-de-servidor)

## ✨ Características

- 🔐 **Autenticação segura** com NextAuth.js e JWT
- 🏢 **Multi-tenant** - Cada cliente tem seus próprios dados isolados
- 🔄 **Sincronização manual** com API Magazord (produtos e categorias)
- 💬 **Gestão de comentários** - Atribuir a produtos específicos ou categorias inteiras
- ⚡ **Cache Redis** para alta performance
- 📊 **Dashboard moderno** com estatísticas
- 🎨 **Responsivo** - Funciona perfeitamente em mobile, tablet e desktop
- 🚀 **API Pública** escalável com rate limiting
- 🔌 **Widget JavaScript** pronto para embed em sites
- 🐳 **Docker Compose** completo para fácil deploy e migração

## 🏗️ Arquitetura

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────┐
│   Frontend      │────▶│   API Routes     │────▶│  PostgreSQL │
│   (Next.js)     │     │   (Next.js)      │     │   (5435)    │
│   Port 3333     │     └──────────────────┘     └─────────────┘
└─────────────────┘              │
                                 │
                          ┌──────▼──────┐          ┌─────────────┐
                          │  Magazord   │          │    Redis    │
                          │  API (ext)  │          │   (6379)    │
                          └─────────────┘          └─────────────┘
                                                           ▲
┌─────────────────┐     ┌──────────────────┐              │
│  Sites Clientes │────▶│  API Pública     │──────────────┘
│  (External)     │     │  (Node.js)       │
│                 │     │  Port 4000       │
└─────────────────┘     └──────────────────┘
```

## 🔧 Pré-requisitos

- **Docker** (versão 20.10+)
- **Docker Compose** (versão 2.0+)
- **Node.js** 20+ (para desenvolvimento local)
- **PostgreSQL** já rodando na porta 5432 (o novo banco usará porta 5435)

## 📦 Instalação

### 1. Clone o repositório (se aplicável)

```bash
cd /home/ubuntu/comentsSystem
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
nano .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Database
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_SEGURA
DB_NAME=comments_system
DATABASE_URL=postgresql://postgres:SUA_SENHA_SEGURA@localhost:5435/comments_system

# NextAuth
NEXTAUTH_URL=http://SEU_IP:3333
NEXTAUTH_SECRET=GERE_UM_SECRET_AQUI

# API
API_PUBLIC_URL=http://SEU_IP:4000

# Redis
REDIS_URL=redis://localhost:6379
CACHE_TTL=300
```

**⚠️ IMPORTANTE:** Gere um secret seguro para NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### 3. Instale as dependências

```bash
# Frontend
cd frontend
npm install

# API
cd ../api
npm install
```

### 4. Gere o Prisma Client

```bash
cd frontend
npx prisma generate
```

## 🚀 Inicialização

### Opção 1: Com Docker (Recomendado)

```bash
# Na raiz do projeto
docker-compose up -d
```

### Opção 2: Desenvolvimento Local

```bash
# Terminal 1 - PostgreSQL e Redis (via Docker)
docker-compose up postgres redis -d

# Terminal 2 - Frontend
cd frontend
npm run dev

# Terminal 3 - API Pública
cd api
npm run dev
```

### 5. Execute as migrations do Prisma

```bash
cd frontend
npx prisma migrate dev --name init
```

## ⚙️ Configuração

### Primeiro Acesso

1. Acesse `http://SEU_IP:3333/register`
2. Crie sua conta com email e senha
3. Faça login em `http://SEU_IP:3333/login`

### Configurar Credenciais Magazord

1. No dashboard, vá em **Configurações**
2. Preencha:
   - **URL do Site**: URL da sua loja (ex: https://minhaloja.com.br)
   - **URL da API Magazord**: URL do painel (ex: https://minhaloja.painel.magazord.com.br)
   - **Usuário Magazord**: Seu usuário da API
   - **Senha Magazord**: Sua senha da API
3. Clique em **Salvar**

### Sincronizar Dados

#### Sincronizar Produtos
1. Vá em **Produtos**
2. Clique em **Sincronizar Produtos**
3. Aguarde o processo (pode levar alguns minutos dependendo da quantidade)

#### Sincronizar Categorias
1. Vá em **Categorias**
2. Clique em **Sincronizar Categorias**
3. Aguarde o processo

## 💬 Gerenciar Comentários

### Criar Comentário Manual

1. Vá em **Comentários**
2. Clique em **Novo Comentário**
3. Preencha:
   - Nome do autor
   - Texto do comentário
   - Avaliação (1-5 estrelas)
   - Cidade (opcional)
   - Estado (opcional)
   - Foto (opcional - URL)
4. Selecione **Produto** ou **Categoria**
5. Clique em **Criar**

### Prioridade de Comentários

- Se um produto tem comentários específicos, apenas esses serão exibidos
- Se não tem comentários específicos, os comentários da categoria serão exibidos
- Isso permite criar comentários gerais por categoria e sobrescrever para produtos específicos

## 🌐 API Pública

### Endpoints Disponíveis

#### Buscar Comentários por ID do Produto
```http
GET http://SEU_IP:4000/api/comments/:productId
```

**Exemplo:**
```bash
curl http://SEU_IP:4000/api/comments/10913
```

#### Buscar Comentários por SKU
```http
GET http://SEU_IP:4000/api/comments/sku/:sku
```

**Exemplo:**
```bash
curl http://SEU_IP:4000/api/comments/sku/1007
```

### Resposta da API

```json
{
  "success": true,
  "data": [
    {
      "id": "cm1234567890",
      "authorName": "João Silva",
      "text": "Produto excelente! Super recomendo.",
      "rating": 5,
      "city": "São Paulo",
      "state": "SP",
      "photo": null,
      "createdAt": "2025-11-01T10:30:00.000Z"
    }
  ],
  "source": "product",
  "cached": false
}
```

## 🔌 Widget JavaScript

### Instalação no Site do Cliente

1. Adicione o script no HTML da página do produto:

```html
<!-- Carrega o widget -->
<script
  src="http://SEU_IP:4000/widget/embed.js"
  data-product-sku="SEU_SKU_AQUI"
  data-container-id="comments-widget"
  data-theme="light">
</script>

<!-- Container onde os comentários aparecerão -->
<div id="comments-widget"></div>
```

### Parâmetros do Widget

- `data-product-sku`: **Obrigatório** - SKU/código do produto
- `data-container-id`: ID do container (padrão: "comments-widget")
- `data-theme`: Tema do widget (padrão: "light")

### Exemplo Completo

```html
<!DOCTYPE html>
<html>
<head>
  <title>Produto - Minha Loja</title>
</head>
<body>
  <h1>Passadeira de Couro</h1>
  <p>Descrição do produto...</p>

  <!-- Seção de comentários -->
  <section>
    <h2>Avaliações dos Clientes</h2>
    <div id="comments-widget"></div>
  </section>

  <script
    src="http://SEU_IP:4000/widget/embed.js"
    data-product-sku="1007"
    data-container-id="comments-widget">
  </script>
</body>
</html>
```

## 🛠️ Desenvolvimento

### Estrutura de Pastas

```
comentsSystem/
├── frontend/              # Dashboard Next.js
│   ├── src/
│   │   ├── app/          # App Router
│   │   ├── components/   # Componentes UI
│   │   ├── lib/          # Utilidades e configs
│   │   └── types/        # TypeScript types
│   └── prisma/           # Schema do banco
│
├── api/                   # API Pública Node.js
│   └── src/
│       ├── routes/       # Rotas da API
│       └── lib/          # Redis, Prisma
│
└── docker-compose.yml
```

### Comandos Úteis

```bash
# Ver logs do Docker
docker-compose logs -f

# Parar todos os containers
docker-compose down

# Reconstruir containers
docker-compose up --build -d

# Acessar Prisma Studio (GUI do banco)
cd frontend
npx prisma studio

# Criar nova migration
npx prisma migrate dev --name nome_da_migration
```

## 🚀 Deploy em Produção

### 1. Preparar Ambiente

```bash
# Atualizar .env com URLs de produção
NEXTAUTH_URL=http://SEU_DOMINIO_OU_IP:3333
API_PUBLIC_URL=http://SEU_DOMINIO_OU_IP:4000
```

### 2. Build e Iniciar

```bash
docker-compose up -d --build
```

### 3. Executar Migrations

```bash
docker exec -it comments-frontend npx prisma migrate deploy
```

### 4. Verificar Status

```bash
# Ver se todos os containers estão rodando
docker-compose ps

# Verificar logs
docker-compose logs -f
```

## 📦 Migração de Servidor

### Backup

```bash
# 1. Fazer backup do banco de dados
docker exec comments-postgres pg_dump -U postgres comments_system > backup.sql

# 2. Exportar volumes (opcional)
docker run --rm -v comments_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz -C /data .

# 3. Copiar .env
cp .env .env.backup
```

### Restauração no Novo Servidor

```bash
# 1. Copiar arquivos para o novo servidor
scp -r /home/ubuntu/comentsSystem usuario@novo-servidor:/home/usuario/

# 2. No novo servidor
cd /home/usuario/comentsSystem

# 3. Restaurar .env
cp .env.backup .env

# 4. Iniciar containers
docker-compose up -d

# 5. Aguardar PostgreSQL iniciar
sleep 10

# 6. Restaurar banco de dados
cat backup.sql | docker exec -i comments-postgres psql -U postgres -d comments_system

# 7. Gerar Prisma Client
docker exec -it comments-frontend npx prisma generate
```

## 🐛 Troubleshooting

### Erro de conexão com PostgreSQL

```bash
# Verificar se o container está rodando
docker-compose ps

# Ver logs do PostgreSQL
docker-compose logs postgres

# Reiniciar container
docker-compose restart postgres
```

### Erro de conexão com Redis

```bash
# Ver logs do Redis
docker-compose logs redis

# Reiniciar Redis
docker-compose restart redis
```

### Frontend não carrega

```bash
# Ver logs do frontend
docker-compose logs frontend

# Reconstruir frontend
docker-compose up -d --build frontend
```

### API Pública com erro

```bash
# Ver logs da API
docker-compose logs api

# Reconstruir API
docker-compose up -d --build api
```

## 📊 Portas Utilizadas

| Serviço    | Porta | Descrição                |
|------------|-------|--------------------------|
| Frontend   | 3333  | Dashboard Next.js        |
| API        | 4000  | API Pública              |
| PostgreSQL | 5435  | Banco de dados           |
| Redis      | 6379  | Cache                    |

## 🔒 Segurança

- ✅ Senhas hasheadas com bcrypt
- ✅ JWT tokens para autenticação
- ✅ CORS configurado
- ✅ Rate limiting na API pública
- ✅ Validação de inputs com Zod
- ✅ SQL injection prevention (Prisma)
- ✅ XSS prevention

## 📄 Licença

Este projeto é proprietário.

## 🆘 Suporte

Para suporte, entre em contato com o desenvolvedor.
