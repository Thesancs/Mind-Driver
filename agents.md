# agents.md — Mind Driver (MVP) — Guia passo a passo (estrutura, lógica e banco especificado)

> Objetivo deste arquivo:
> - Servir como “manual de execução” do MVP, descrevendo **arquitetura**, **fluxos**, **regras de cálculo**, **PWA instalável no Chrome** e a **especificação do banco** (sem criar o banco agora).
> - Ser claro o suficiente para qualquer dev seguir do zero sem ambiguidade.

---

## 0) Decisões do MVP (padrão recomendado)

### Stack recomendada (MVP rápido e instalável como Web App)
- **Frontend:** Vite + React + TypeScript + Tailwind
- **Auth/DB:** Supabase (Postgres + Auth)
- **PWA:** `vite-plugin-pwa` (manifest + service worker)
- **Charts:** Recharts
- **Forms/Validação:** react-hook-form + zod
- **Date/Time:** date-fns (timezone: `America/Sao_Paulo`)
- **CSV export:** geração no client (Blob)

> Por que esta stack: simples, rápida de desenvolver e perfeita para PWA “instalável” no Chrome.

---

## 1) Padrões de UX e performance (o que sempre respeitar)
- Mobile-first (primeiro alvo: **375px**).
- Lançamento diário deve levar **< 60s**.
- Inputs numéricos com teclado numérico (`inputMode="decimal"`).
- Sempre formatar BRL em UI: `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Nunca mostrar `NaN`, `Infinity` ou valores quebrados: usar “—”.
- Sem “excesso de gráfico”: foco em decisão rápida.

---

## 2) Estrutura de pastas (projeto Vite + React)

Sugestão de estrutura:

/src
  /app
    /routes
      dashboard.tsx
      entry.tsx
      expenses.tsx
      settings.tsx
      onboarding.tsx
      login.tsx
      signup.tsx
      reset-password.tsx
    AppShell.tsx
    ProtectedRoute.tsx
  /components
    /layout
      BottomNav.tsx
      TopBar.tsx
    /common
      EmptyState.tsx
      Loading.tsx
      ErrorState.tsx
      ConfirmDialog.tsx
    /charts
      ProfitByDayChart.tsx
      ProfitByWeekdayChart.tsx
      BreakdownPieChart.tsx
  /lib
    /supabase
      client.ts
      auth.ts
    /calc
      finance.ts
    /format
      money.ts
      number.ts
      date.ts
    /csv
      export.ts
    /analytics
      events.ts
    /types
      db.ts
      domain.ts
  /styles
    globals.css
/public
  manifest.webmanifest
  icons/icon-192.png
  icons/icon-512.png

---

## 3) Rotas e navegação (MVP)

### Rotas públicas
- `/login`
- `/signup`
- `/reset-password`

### Rotas protegidas
- `/onboarding` (só se settings não existir)
- `/dashboard`
- `/entry` (lançar dia)
- `/expenses` (outros gastos)
- `/settings`

### Navegação mobile
BottomNav (fixa):
- Dashboard
- Lançar Dia
- Outros Gastos
- Config

---

## 4) Auth, JWT e segurança (mental model)

### 4.1 Conceito prático de JWT aqui
- JWT é o “token de sessão” que identifica o usuário.
- O client usa o token para chamar o Supabase.
- **O banco (Postgres) valida acesso via RLS**, baseado na identidade do usuário (auth.uid()).
- Logo: **o client nunca é fonte de confiança** — a segurança real vem do banco com RLS.

### 4.2 Regras críticas
- **Nunca** usar `service_role` no frontend (isso quebra toda a segurança).
- Todas as tabelas financeiras devem ter `user_id`.
- Toda query deve ser filtrada pelo user **e protegida por RLS**.

### 4.3 Onde guardar sessão
- MVP: usar o client padrão do Supabase (sessão gerenciada pela lib).
- Se futuramente migrar para SSR (Next), preferir cookies httpOnly e server-side session.

---

## 5) PWA instalável no Chrome (Web App)

### 5.1 Critérios práticos
Para o Chrome mostrar “Instalar app”, você precisa:
- HTTPS em produção
- Manifest válido (name, icons, start_url, display)
- Service worker registrado

### 5.2 Manifest (public/manifest.webmanifest)
Config recomendada:
- name: "Mind Driver"
- short_name: "Mind Driver"
- start_url: "/dashboard"
- display: "standalone"
- background_color: "#0B1220"
- theme_color: "#0B1220"
- icons:
  - 192x192
  - 512x512

### 5.3 Service worker (estratégia de cache segura)
Cachear:
- Assets estáticos: JS/CSS/icons
- Páginas/rotas (shell) se você fizer AppShell

NÃO cachear:
- Respostas de API com dados sensíveis (daily_entries, expenses)
- Tokens/sessão

Offline (MVP):
- Permitido abrir o app e ver UI.
- Não é obrigatório permitir CRUD offline no MVP.
- Mostrar banner “Sem conexão” e bloquear salvar.

---

## 6) Regras oficiais de cálculo (implementar em /src/lib/calc/finance.ts)

### 6.1 Receitas
receita_dia = uber + nine_nine + private_driver
receita_total = soma(receita_dia)

### 6.2 Custos para trabalhar
custos_variaveis_dia = fuel + food + maintenance + car_cost_day

Se modo mensal distribuído:
  custo_fixo_diario = fixed_cost_monthly_value / dias_no_mes(data)
  custos_trabalho_dia = custos_variaveis_dia + custo_fixo_diario

Se modo diário manual:
  custos_trabalho_dia = custos_variaveis_dia + fixed_cost_day_manual

custos_trabalho_total = soma(custos_trabalho_dia)

### 6.3 Outros gastos
outros_gastos_total = soma(other_expenses.value)

### 6.4 Gastos e lucro real
gastos_total = custos_trabalho_total + outros_gastos_total
lucro_total = receita_total - gastos_total
lucro_dia = receita_dia - custos_trabalho_dia

### 6.5 Métricas
km_total = soma(km)
horas_total = soma(hours)
dias_trabalhados = contar dias onde receita_dia>0 OU hours>0 OU km>0

Por KM:
fat_km = receita_total / km_total
gasto_km = gastos_total / km_total
lucro_km = lucro_total / km_total
Se km_total == 0 → retornar null e UI mostra “—”.

Por hora:
fat_h = receita_total / horas_total
gasto_h = gastos_total / horas_total
lucro_h = lucro_total / horas_total
Se horas_total == 0 → retornar null e UI mostra “—”.

Por dia:
fat_d = receita_total / dias_trabalhados
gasto_d = gastos_total / dias_trabalhados
lucro_d = lucro_total / dias_trabalhados

---

## 7) Fluxos do MVP (passo a passo)

### 7.1 Primeiro acesso
1) Usuário cria conta (signup)
2) Login
3) App verifica settings do usuário:
   - se não existir → onboarding
   - se existir → dashboard

### 7.2 Onboarding
Campos:
- fixed_cost_mode: monthly_distributed (default) ou daily_manual
- fixed_cost_monthly_value (opcional)
- default_period_preference: month_current | last_30_days
- timezone: America/Sao_Paulo (padrão)

Ao concluir:
- salva settings
- evento: onboarding_completed
- vai para dashboard

### 7.3 Lançamento diário (/entry)
Regras:
- date default = hoje
- Não permitir negativos
- Date única por user:
  - se já existir registro do dia, carregar e permitir editar

Botões:
- Salvar
- Duplicar de ontem:
  - pega o último lançamento por data
  - copia campos numéricos + notes
  - aplica date=hoje
  - evento: daily_entry_duplicated

Evento ao salvar:
- daily_entry_created (ou daily_entry_updated se você criar esse evento depois)

### 7.4 Outros gastos (/expenses)
- Criar gasto (descricao + valor + data)
- Listar por período (padrão igual ao dashboard)
- Total do período
Evento:
- other_expense_created

### 7.5 Dashboard (/dashboard)
- Usuário seleciona período (mês atual / últimos 30 dias / custom)
- Carrega daily_entries + other_expenses do período
- Aplica funções de cálculo centralizadas
- Mostra cards, gráficos, métricas
Evento:
- period_changed

### 7.6 Export CSV
- Botão exportar no dashboard
- Gera 2 CSV (daily_entries e other_expenses) do período
Evento:
- export_csv_clicked

---

## 8) Especificação do Banco de Dados (somente descrição — sem criar agora)

> Banco: Postgres (Supabase)
> Ponto-chave: **RLS obrigatório** + isolamento por usuário.

### 8.1 Tabela: users
Gerenciada pelo Supabase Auth.
Campos relevantes (conceitual):
- id (uuid)
- email
- created_at

> Observação: você não cria essa tabela manualmente no Supabase padrão.

---

### 8.2 Tabela: settings
Finalidade: preferências e custo fixo do usuário.

Campos:
- user_id (uuid, PK e FK -> auth.users.id)
- fixed_cost_mode (enum/text): "monthly_distributed" | "daily_manual"
- fixed_cost_monthly_value (numeric/decimal, nullable)
- currency (text) default "BRL"
- default_period_preference (text) default "month_current" (ou "last_30_days")
- timezone (text) default "America/Sao_Paulo"
- created_at (timestamp)
- updated_at (timestamp)

Restrições:
- PK = user_id (1:1)
- fixed_cost_monthly_value >= 0 quando preenchido

Índices:
- PK já cobre user_id

RLS (políticas esperadas):
- SELECT: auth.uid() = user_id
- INSERT: auth.uid() = user_id
- UPDATE: auth.uid() = user_id
- DELETE: auth.uid() = user_id

---

### 8.3 Tabela: daily_entries
Finalidade: registro por dia do trabalho do motorista.

Campos:
- id (uuid, PK)
- user_id (uuid, FK -> auth.users.id)
- date (date) **único por usuário**
- uber (numeric/decimal) default 0
- nine_nine (numeric/decimal) default 0
- private_driver (numeric/decimal) default 0
- km (numeric/decimal) default 0
- hours (numeric/decimal) default 0
- fuel (numeric/decimal) default 0
- food (numeric/decimal) default 0
- maintenance (numeric/decimal) default 0
- car_cost_day (numeric/decimal) default 0
- fixed_cost_day_manual (numeric/decimal, nullable) (usado apenas se daily_manual)
- notes (text, nullable)
- created_at (timestamp)
- updated_at (timestamp)

Restrições:
- UNIQUE(user_id, date)
- Todos os valores numéricos devem ser >= 0
- Se fixed_cost_mode = daily_manual (no app):
  - exigir fixed_cost_day_manual preenchido (regra de app; opcional reforçar via trigger/check futuramente)

Índices:
- index(user_id, date) para queries por período

RLS (políticas esperadas):
- SELECT/INSERT/UPDATE/DELETE somente quando auth.uid() = user_id

---

### 8.4 Tabela: other_expenses
Finalidade: gastos avulsos fora do custo operacional diário.

Campos:
- id (uuid, PK)
- user_id (uuid, FK -> auth.users.id)
- date (date)
- description (text)
- value (numeric/decimal)
- created_at (timestamp)

Restrições:
- value >= 0
- description NOT NULL

Índices:
- index(user_id, date)

RLS (políticas esperadas):
- SELECT/INSERT/UPDATE/DELETE somente quando auth.uid() = user_id

---

## 9) “Security Roles” (RBAC) — como prever sem complicar o MVP

### 9.1 MVP (v1)
- Não precisa de admin no começo.
- O “role” principal é: usuário autenticado.
- Segurança é garantida por RLS + user_id.

### 9.2 Se você quiser RBAC depois (v1.1/v2)
Você terá duas opções:

**Opção A — Tabela user_roles**
- user_roles:
  - user_id
  - role: "user" | "admin" | ...
- Políticas RLS consultam essa tabela para permitir ações “admin”.

**Opção B — Custom claims no JWT**
- Adicionar claim `user_role` no token e criar políticas que checam esse claim.
- Melhor para performance (menos join), porém mais “infra”.

> Recomendação: começar com Opção A se surgir necessidade de admin; é mais simples de manter.

---

## 10) Conexão com Supabase (camada de dados)

### 10.1 Client supabase (/src/lib/supabase/client.ts)
- Criar supabase client usando env vars:
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_ANON_KEY

### 10.2 Regras de query (sem exceções)
- Sempre filtrar por período com `date >= start AND date <= end`.
- Nunca confiar no frontend para “validar acesso”: RLS faz isso.

---

## 11) Eventos de analytics (mínimo)
Implementar função trackEvent(name, payload?) com “no-op” em produção se ainda não tiver provider.

Eventos:
- signup_completed
- onboarding_completed
- daily_entry_created
- daily_entry_duplicated
- other_expense_created
- period_changed
- export_csv_clicked

---

## 12) Checklist de segurança (antes de considerar “pronto”)
- [ ] RLS habilitado em todas as tabelas do usuário
- [ ] Policies: auth.uid() = user_id em tudo
- [ ] Não existe service_role no client
- [ ] Sem dados sensíveis em logs (principalmente produção)
- [ ] Inputs validados (Zod) e negativos bloqueados
- [ ] Service worker não cacheia responses com dados sensíveis
- [ ] Unique(user_id, date) em daily_entries

---

## 13) Plano de execução por fases (para construir de forma segura)

### Fase 1 — UI + Auth + Rotas
- Montar rotas públicas/protegidas
- AppShell + BottomNav
- Login/Signup/Reset
- Guard: redirect para onboarding

### Fase 2 — Onboarding + Settings
- Form settings
- Persistir settings
- Garantir fluxo onboarding -> dashboard

### Fase 3 — Daily Entries (core)
- Form /entry com salvar/editar
- Duplicar de ontem
- Validações e feedback

### Fase 4 — Expenses
- CRUD + listagem + total do período

### Fase 5 — Dashboard + cálculos
- Implementar finance.ts
- Cards + gráficos + métricas
- Período selecionável

### Fase 6 — Export CSV + polish
- Export CSV
- Empty states e UX fina
- Performance/memoização no dashboard

---

## 14) Observações finais
- Este arquivo descreve “como deve ser” o banco e a lógica.
- A criação do banco (SQL migrations, constraints e RLS policies) fica para o próximo passo quando você pedir.
- Quando chegar a hora de criar, a prioridade é:
  1) schema + constraints
  2) RLS + policies
  3) índices
  4) testes manuais com 2 usuários diferentes para garantir isolamento total

---
