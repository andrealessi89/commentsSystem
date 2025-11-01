# ✅ Checklist de Instalação

Use este checklist para garantir que tudo foi instalado corretamente.

## 📋 Pré-Instalação

- [ ] Docker instalado e funcionando
- [ ] Docker Compose instalado
- [ ] Node.js 20+ instalado
- [ ] Porta 5435 disponível (PostgreSQL)
- [ ] Porta 3333 disponível (Frontend)
- [ ] Porta 4000 disponível (API)
- [ ] Porta 6379 disponível (Redis)

## 🔧 Configuração

- [ ] Arquivo `.env` criado na raiz
- [ ] Arquivo `.env` criado em `frontend/`
- [ ] Arquivo `.env` criado em `api/`
- [ ] `NEXTAUTH_SECRET` gerado com `openssl rand -base64 32`
- [ ] IP/domínio do servidor configurado em `NEXTAUTH_URL`
- [ ] IP/domínio do servidor configurado em `API_PUBLIC_URL`
- [ ] Senha do PostgreSQL definida em `DB_PASSWORD`

## 📦 Instalação

- [ ] Dependências do frontend instaladas (`cd frontend && npm install`)
- [ ] Dependências da API instaladas (`cd api && npm install`)
- [ ] Prisma Client gerado (`cd frontend && npx prisma generate`)

## 🚀 Inicialização

- [ ] Docker Compose iniciado (`docker-compose up -d`)
- [ ] Todos os 4 containers rodando (`docker-compose ps`)
  - [ ] comments-postgres
  - [ ] comments-redis
  - [ ] comments-frontend
  - [ ] comments-api
- [ ] Migrations executadas (`cd frontend && npx prisma migrate dev --name init`)

## 🧪 Testes

- [ ] Frontend acessível em `http://SEU_IP:3333`
- [ ] Página de registro funcionando (`/register`)
- [ ] Conta criada com sucesso
- [ ] Login funcionando (`/login`)
- [ ] Dashboard carregando (`/dashboard`)
- [ ] API pública respondendo (`curl http://SEU_IP:4000/health`)

## ⚙️ Configuração Magazord

- [ ] URL do site configurada em Configurações
- [ ] URL da API Magazord configurada
- [ ] Usuário Magazord configurado
- [ ] Senha Magazord configurada
- [ ] Teste de conexão com Magazord bem-sucedido

## 📊 Sincronização

- [ ] Produtos sincronizados
- [ ] Categorias sincronizadas
- [ ] Dados visíveis no dashboard

## 💬 Comentários

- [ ] Comentário de teste criado
- [ ] Comentário aparece na listagem
- [ ] API pública retorna o comentário
- [ ] Widget funciona em página de teste

## 🎉 Sistema Pronto!

Se todos os itens acima estão marcados, seu sistema está 100% funcional!

## 🆘 Problemas?

Se algum item falhou, consulte:
- `README.md` - Documentação completa
- `docker-compose logs` - Ver logs de erros
- Seção "Troubleshooting" do README
