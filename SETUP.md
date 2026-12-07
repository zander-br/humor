# 🧠 Humor – Guia de Configuração

Este guia explica tudo que precisa ser feito para colocar a aplicação no ar com **Supabase** (banco + auth) e **Vercel** (deploy).

---

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Conta no [Supabase](https://supabase.com)
- Conta na [Vercel](https://vercel.com)
- Conta no [Google Cloud Console](https://console.cloud.google.com) (para OAuth)

---

## 1. Configurar o Supabase

### 1.1 Criar o projeto

1. Acesse [supabase.com](https://supabase.com) e clique em **New Project**
2. Escolha um nome (ex: `humor`) e uma senha forte para o banco
3. Selecione a região mais próxima (ex: `South America (São Paulo)`)
4. Aguarde o projeto ser criado (~2 min)

### 1.2 Criar a tabela no banco

1. No painel do Supabase, vá em **SQL Editor**
2. Clique em **New Query**
3. Cole o conteúdo do arquivo `supabase/schema.sql`
4. Clique em **Run** (▶)
5. Verifique que não houve erros

### 1.3 Obter as credenciais

1. No painel do Supabase, vá em **Settings → API**
2. Copie:
   - **Project URL** → será seu `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → será seu `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 2. Configurar o Google OAuth

### 2.1 Criar o projeto no Google Cloud Console

1. Acesse [console.cloud.google.com](https://console.cloud.google.com)
2. Crie um novo projeto ou selecione um existente
3. No menu lateral, vá em **APIs & Services → OAuth consent screen**
4. Selecione **External** e clique em **Create**
5. Preencha:
   - **App name**: Humor
   - **User support email**: seu e-mail
   - **Developer contact information**: seu e-mail
6. Clique em **Save and Continue** em todas as etapas
7. Na tela **Test users**, adicione seu e-mail para testes (enquanto o app não for publicado)

### 2.2 Criar credenciais OAuth

> **Como funciona o fluxo OAuth:**  
> O usuário → Google → Supabase → seu app.  
> O Google só conhece a URL do **Supabase**. O Supabase é quem depois redireciona para o seu app (`/auth/callback`). Por isso o Google Cloud Console recebe **apenas** a URL do Supabase.

1. Vá em **APIs & Services → Credentials**
2. Clique em **Create Credentials → OAuth client ID**
3. Selecione **Web application**
4. Configure:
   - **Name**: Humor App
   - **Authorized JavaScript origins**:
     ```
     http://localhost:3000
     https://SEU_DOMINIO.vercel.app
     ```
   - **Authorized redirect URIs** — **apenas esta URL** (a do Supabase, não a do seu app):
     ```
     https://SEU_PROJETO.supabase.co/auth/v1/callback
     ```
     
     > ⚠️ Substitua `SEU_PROJETO` pelo ID do seu projeto Supabase (encontrado na URL: `xxxxxxxxxxxx.supabase.co`)  
     > ⚠️ **Não adicione** `localhost:3000/auth/callback` nem a URL da Vercel aqui — essas URLs são configuradas no Supabase, não no Google.

5. Clique em **Create**
6. Copie o **Client ID** e **Client Secret**

### 2.3 Configurar o Google Provider no Supabase

1. No painel do Supabase, vá em **Authentication → Providers**
2. Encontre **Google** e clique para expandir
3. Habilite o toggle **Enable Sign in with Google**
4. Cole o **Client ID** e **Client Secret** do passo anterior
5. Clique em **Save**

---

## 3. Configurar o ambiente local

### 3.1 Instalar dependências

```bash
cd humor
npm install
```

### 3.2 Criar o arquivo `.env.local`

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Substitua pelos valores reais que você copiou no passo 1.3.

### 3.3 Rodar em desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000` e teste o login com Google.

---

## 4. Deploy na Vercel

### 4.1 Fazer push para o GitHub

```bash
git init
git add .
git commit -m "feat: initial commit"
git remote add origin https://github.com/SEU_USUARIO/humor.git
git push -u origin main
```

### 4.2 Importar na Vercel

1. Acesse [vercel.com](https://vercel.com) e clique em **Add New Project**
2. Importe o repositório do GitHub
3. Na tela de configuração:
   - **Framework Preset**: Next.js (detectado automaticamente)
   - **Root Directory**: `.` (raiz)
4. Em **Environment Variables**, adicione:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://xxxxxxxxxxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
5. Clique em **Deploy**
6. Aguarde o deploy concluir e copie a URL gerada (ex: `https://humor-xyz.vercel.app`)

### 4.3 Atualizar as URLs de redirect no Google Cloud

Volte ao **Google Cloud Console → Credentials → seu OAuth Client** e adicione a URL da Vercel:

- **Authorized JavaScript origins**: `https://humor-xyz.vercel.app`
- **Authorized redirect URIs**: `https://humor-xyz.vercel.app/auth/callback`

### 4.4 Atualizar as URLs de redirect no Supabase

> **Por que isso importa:** O Supabase só redireciona para URLs explicitamente autorizadas. Se a URL de callback do seu app não estiver na lista, o Supabase cai de volta para o **Site URL** e você acaba em `http://localhost:3000/?code=...` em vez de `http://localhost:3000/auth/callback?code=...`.

1. No Supabase, vá em **Authentication → URL Configuration**
2. Em **Site URL**, coloque a URL principal da Vercel: `https://humor-xyz.vercel.app`
3. Em **Redirect URLs**, adicione **todas estas URLs** (uma por linha):
   ```
   http://localhost:3000/auth/callback
   https://humor-xyz.vercel.app/auth/callback
   ```
   > 💡 O Supabase também aceita wildcards (`http://localhost:3000/**`) mas ser explícito evita surpresas.
4. Clique em **Save**

---

## 5. Verificar se tudo funciona

1. ✅ Acesse `https://humor-xyz.vercel.app`
2. ✅ Clique em "Continuar com Google" → você deve ser redirecionado para o Google
3. ✅ Após login, você deve chegar ao Dashboard
4. ✅ Clique em "Registrar Humor" e responda as perguntas
5. ✅ Veja o gráfico se atualizar com o registro
6. ✅ Clique em um ponto do gráfico para ver os detalhes
7. ✅ Teste editar um registro existente

---

## 6. Domínio personalizado (opcional)

Se você quiser usar um domínio próprio na Vercel:

1. Na Vercel, vá em **Settings → Domains** do projeto
2. Adicione seu domínio
3. Configure os DNS no seu provedor de domínio
4. Repita os passos 4.3 e 4.4 com o domínio personalizado

---

## 🛠️ Manutenção e Desenvolvimento

### Scripts disponíveis

```bash
npm run dev      # Desenvolvimento local (http://localhost:3000)
npm run build    # Build de produção
npm run start    # Rodar o build de produção localmente
npm run lint     # Verificar erros de linting
```

### Estrutura do projeto

```
humor/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── auth/callback/      # Rota de callback do OAuth
│   │   ├── dashboard/          # Página principal (server component)
│   │   ├── login/              # Página de login
│   │   ├── layout.tsx          # Layout raiz
│   │   └── page.tsx            # Redirect para /dashboard ou /login
│   ├── components/
│   │   ├── Dashboard.tsx       # Componente principal (client)
│   │   ├── Header.tsx          # Cabeçalho com avatar e logout
│   │   ├── TodayStatus.tsx     # Status do dia (registrado ou não)
│   │   ├── MoodChart.tsx       # Gráfico de evolução (Recharts)
│   │   ├── StatsRow.tsx        # Cards de estatísticas
│   │   ├── RegisterMoodModal.tsx # Modal de registro/edição
│   │   ├── DayDetailModal.tsx  # Modal de detalhe do dia
│   │   └── ScoreBadge.tsx      # Badge de classificação
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts       # Cliente browser (SSR)
│   │   │   └── server.ts       # Cliente servidor (SSR)
│   │   ├── questions.ts        # Perguntas do check-in
│   │   └── scoring.ts          # Lógica de pontuação e alertas
│   └── types/
│       └── index.ts            # TypeScript types
├── supabase/
│   └── schema.sql              # Schema do banco de dados
├── middleware.ts               # Proteção de rotas (Supabase Auth)
└── SETUP.md                    # Este arquivo
```

### Adicionar novas perguntas

Edite `src/lib/questions.ts` — cada pergunta tem:
- `id`: identificador único
- `title`: texto da pergunta
- `options`: array de opções
- `scores`: array de pontuações (ou `null` para perguntas sem pontuação)

### Ajustar a lógica de alertas

Edite a função `generateAlerts` em `src/lib/scoring.ts`.

---

## 🔒 Segurança

- **RLS habilitado**: cada usuário só acessa seus próprios dados
- **Variáveis de ambiente**: as keys do Supabase são públicas (anon key), mas o RLS garante a segurança
- **Dados sensíveis**: o campo `answers` em JSONB armazena as respostas de forma privada
- **HTTPS**: a Vercel usa HTTPS automaticamente

---

## ❓ Problemas comuns

### `auth_callback_failed` ou "código de autenticação expirou" em produção

Este é o erro mais comum no primeiro deploy. Siga este checklist em ordem:

**1. Verifique as variáveis de ambiente na Vercel**

Acesse Vercel → seu projeto → **Settings → Environment Variables** e confirme que existem:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```
Se não existirem, adicione-as e faça um novo deploy (**Deployments → Redeploy**).

**2. Atualize o Site URL no Supabase para a URL de produção**

Supabase → **Authentication → URL Configuration** → **Site URL**:
```
https://humor-rose.vercel.app
```
(use a URL real que a Vercel gerou para você)

**3. Adicione a URL de callback de produção no Supabase**

No mesmo campo **Redirect URLs**, adicione (uma por linha):
```
http://localhost:3000/auth/callback
https://humor-rose.vercel.app/auth/callback
```

> **Nota técnica sobre a arquitetura do callback:**  
> O OAuth usa um fluxo PKCE (Proof Key for Code Exchange) em que o `code_verifier` fica armazenado no browser. A troca do código por sessão (`exchangeCodeForSession`) é feita pelo browser client diretamente — isso evita o problema de o server-side não conseguir ler o cookie de verificação PKCE do browser.

---

### Após o login com Google, fui parar em `http://localhost:3000/?code=...`
Isso significa que a URL `http://localhost:3000/auth/callback` **não está** na lista de Redirect URLs do Supabase, então o Supabase caiu de volta para o Site URL com o código na query string.

**Correção:**
1. Supabase → **Authentication → URL Configuration**
2. Em **Redirect URLs**, adicione explicitamente:
   ```
   http://localhost:3000/auth/callback
   ```
3. Salve e tente novamente.

---

### "Redirect URI mismatch" no Google OAuth
O Google recusou o redirect porque a URI não está autorizada no Console.  
→ No Google Cloud Console, confirme que **Authorized redirect URIs** contém exatamente `https://SEU_PROJETO.supabase.co/auth/v1/callback` (sem barras a mais, sem `localhost`).

### Login funciona localmente mas não na Vercel
→ Verifique se as variáveis de ambiente foram adicionadas na Vercel e se `https://SEU_DOMINIO.vercel.app/auth/callback` está nas Redirect URLs do Supabase.

### "row-level security policy" error
→ Execute o schema SQL novamente no Supabase SQL Editor.

### Usuário logado mas sendo redirecionado para /login
→ Verifique o **Site URL** em Supabase → Authentication → URL Configuration. Deve ser a URL principal do seu deploy (Vercel ou `http://localhost:3000` para desenvolvimento local).
