# 🚀 Instalação Rápida

Guia rápido para colocar o sistema no ar em 5 minutos.

## Passo 1: Configurar Variáveis de Ambiente

```bash
cd /home/ubuntu/comentsSystem
cp .env.example .env
```

Edite o `.env` e configure:

```bash
# Gerar secret
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Trocar SEU_IP pelo IP do servidor
NEXTAUTH_URL=http://SEU_IP:3333
API_PUBLIC_URL=http://SEU_IP:4000

# Definir senha do banco
DB_PASSWORD=sua_senha_segura_aqui
```

**Arquivo `.env` final:**
```env
DB_USER=postgres
DB_PASSWORD=sua_senha_segura_aqui
DB_NAME=comments_system
DATABASE_URL=postgresql://postgres:sua_senha_segura_aqui@localhost:5435/comments_system

NEXTAUTH_URL=http://SEU_IP:3333
NEXTAUTH_SECRET=o_secret_gerado_acima

API_PUBLIC_URL=http://SEU_IP:4000

REDIS_URL=redis://localhost:6379
CACHE_TTL=300
```

## Passo 2: Instalar Dependências

```bash
# Frontend
cd frontend
npm install

# API
cd ../api
npm install

# Gerar Prisma Client
cd ../frontend
npx prisma generate
```

## Passo 3: Iniciar com Docker

```bash
cd /home/ubuntu/comentsSystem
docker-compose up -d
```

## Passo 4: Executar Migrations

```bash
cd frontend
npx prisma migrate dev --name init
```

## Passo 5: Acessar o Sistema

1. **Criar conta:** http://SEU_IP:3333/register
2. **Login:** http://SEU_IP:3333/login
3. **Dashboard:** http://SEU_IP:3333/dashboard

## Passo 6: Configurar Magazord

No dashboard:
1. Vá em **Configurações**
2. Preencha:
   - URL da API Magazord (ex: https://loja.painel.magazord.com.br)
   - Usuário da API
   - Senha da API
3. Salve

## Passo 7: Sincronizar Dados

1. Vá em **Produtos** → Clique em **Sincronizar**
2. Vá em **Categorias** → Clique em **Sincronizar**

## Pronto! 🎉

Agora você pode:
- Criar comentários em **Comentários**
- Usar a API pública: `http://SEU_IP:4000/api/comments/sku/CODIGO`
- Adicionar o widget aos sites dos clientes

## Verificar se está tudo funcionando

```bash
# Ver status dos containers
docker-compose ps

# Ver logs
docker-compose logs -f

# Testar API pública
curl http://SEU_IP:4000/health
```

## Comandos Úteis

```bash
# Parar
docker-compose down

# Reiniciar
docker-compose restart

# Ver logs de um serviço específico
docker-compose logs frontend
docker-compose logs api
docker-compose logs postgres
docker-compose logs redis
```
