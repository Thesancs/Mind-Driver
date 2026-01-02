# layout.md — Design System (v1) — “Uber-like” dark premium (Tailwind v3.4)

> Objetivo: Definir **parâmetros de layout e estilo** (tokens) para o Mind Driver remeter à estética “dark, clean, premium” (inspirada no feeling de apps como Uber), **sem copiar assets, textos, nem layout pixel-a-pixel**.
>
> Stack: Tailwind **v3.4.x** (sem CSS variables do v4 por padrão, mas podemos usar `:root` se quiser).

---

## 1) Princípios de UI

- **Mobile-first**: desenhar e validar em 375px primeiro.
- **Premium, limpo e rápido**: pouco ruído visual, foco em hierarquia e clareza.
- **Contraste por camadas**: fundo + superfícies + bordas sutis (sem sombras pesadas).
- **Interações discretas**: animações rápidas (150–200ms), feedback de toque.

---

## 2) Paleta de cores (tokens)

### 2.1 Cores base (dark)
Use 3 níveis de superfície para profundidade “premium”:

- `--bg`: `#0B0B0C` (fundo geral)
- `--surface`: `#141416` (cards e containers)
- `--surface-2`: `#1B1B1E` (inputs, pills, elementos elevados)
- `--border`: `rgba(255,255,255,0.06)` (bordas sutis)
- `--text`: `#F4F4F5` (texto principal)
- `--muted`: `#A1A1AA` (texto secundário)
- `--muted-2`: `#71717A` (placeholders/labels)
- `--shadow`: `rgba(0,0,0,0.35)` (sombras mínimas)

### 2.2 Acentos (cores de ação)
Escolha **1 cor principal de destaque** para o produto:

- `--accent`: `#2EE59D` (verde “tech”/positivo)
- `--accent-2`: `rgba(46,229,157,0.12)` (fundo do estado ativo, bem sutil)

Cores de estado:
- `--danger`: `#EF4444`
- `--warning`: `#F59E0B`
- `--info`: `#3B82F6`

---

## 3) Tailwind v3.4 — Como aplicar os tokens

### 3.1 Opção A (recomendada): mapear tokens no `tailwind.config.js`
Crie/ajuste:

- `theme.extend.colors`:
  - `bg: '#0B0B0C'`
  - `surface: '#141416'`
  - `surface2: '#1B1B1E'`
  - `borderSubtle: 'rgba(255,255,255,0.06)'`
  - `textPrimary: '#F4F4F5'`
  - `muted: '#A1A1AA'`
  - `muted2: '#71717A'`
  - `accent: '#2EE59D'`
  - `accentBg: 'rgba(46,229,157,0.12)'`
  - `danger: '#EF4444'`
  - `warning: '#F59E0B'`

Assim você usa classes como:
- `bg-bg`, `bg-surface`, `text-textPrimary`, `border-borderSubtle`, `text-muted`, `bg-accentBg`.

### 3.2 Opção B: usar tons do zinc/neutral + 1 accent
Se não quiser mexer no config:
- Fundo: `bg-zinc-950`
- Surface: `bg-zinc-900`
- Surface2: `bg-zinc-800/60`
- Bordas: `border-white/5` ou `border-zinc-800`
- Texto: `text-zinc-50`
- Muted: `text-zinc-400`
- Accent: `text-emerald-400` / `bg-emerald-500`

---

## 4) Tipografia (fontes, pesos, escala)

### 4.1 Fonte
- Preferência: **Inter**
- Fallback: `system-ui, -apple-system, Segoe UI, Roboto, Arial`

### 4.2 Hierarquia (tamanhos e pesos)
- Título de tela: `text-xl` (20px) ou `text-2xl` (24px), `font-semibold`
- Subtítulo: `text-sm` (14px), `text-muted`
- Label: `text-xs` (12px), `text-muted2`
- Valores (R$): `text-2xl` (24px), `font-semibold`, `tabular-nums`
- Texto geral: `text-sm`/`text-base` (14–16px)

### 4.3 Números
- Sempre usar `tabular-nums` em valores financeiros e métricas.

---

## 5) Radius (arredondamento) — “Uber-like”

Defina 3 níveis e use consistentemente:

- `radius-pill`: `rounded-full` (pílulas: tabs, botões)
- `radius-input`: `rounded-xl` (inputs e pequenos cards)
- `radius-card`: `rounded-2xl` (cards principais e seções)

Regra: **evitar muitos raios diferentes**.

---

## 6) Espaçamento (grid 8px)

- Base: 8px
- Padding padrão de card: `p-4` (16px)
- Gap entre cards: `gap-3`/`gap-4`
- Margem lateral mobile: `px-4`
- Seção: `space-y-4`

---

## 7) Bordas, sombras e profundidade

### 7.1 Bordas
- Sempre sutis: `border border-white/5` ou `border-borderSubtle`
- Separadores: `divide-y divide-white/5`

### 7.2 Sombras (mínimas)
- Evitar sombras fortes; preferir contraste de superfície.
- Quando usar: `shadow-sm shadow-black/20`

### 7.3 Gradientes (opcional, bem sutil)
- Cards podem ter gradiente imperceptível:
  - `bg-gradient-to-b from-surface to-bg`

---

## 8) Buttons (padrões)

### 8.1 Botão primário (CTA)
- Fundo: `bg-accent`
- Texto: `text-black` (se o accent for claro) ou `text-bg`
- Shape: `rounded-full`
- Altura: `h-11` (44px) ou `h-12` (48px)
- Interação:
  - `transition duration-150 ease-out`
  - `active:scale-[0.98]`
  - `hover:brightness-110` (desktop)

Exemplo de classes:
- `h-11 rounded-full bg-accent text-bg font-medium px-4 transition duration-150 ease-out active:scale-[0.98]`

### 8.2 Botão secundário
- Fundo: `bg-surface2` ou `bg-white/5`
- Borda: `border border-white/5`
- Texto: `text-textPrimary`
- Hover: `hover:bg-white/10`

### 8.3 Botão ghost (ícone)
- `bg-transparent`
- `hover:bg-white/5`
- `rounded-full`

---

## 9) Inputs (padrões)

- Container: `bg-surface2 border border-white/5`
- Altura: `h-11`/`h-12`
- Texto: `text-textPrimary`
- Placeholder: `placeholder:text-muted2`
- Focus:
  - `focus:outline-none`
  - `focus:ring-2 focus:ring-accent/30`
  - `focus:border-accent/30`

Exemplo:
- `h-11 w-full rounded-xl bg-surface2 border border-white/5 px-3 text-textPrimary placeholder:text-muted2 focus:outline-none focus:ring-2 focus:ring-accent/30`

---

## 10) Cards (padrões)

### 10.1 Card padrão
- `rounded-2xl bg-surface border border-white/5 p-4`
- Opcional: ícone “fantasma” grande no canto direito com opacidade baixa (`opacity-10`)

### 10.2 Card KPI (dashboard)
- Título pequeno (label): `text-xs text-muted2 uppercase tracking-wide`
- Valor: `text-2xl font-semibold tabular-nums`
- Subtexto: `text-xs text-muted`

---

## 11) Segmented control (tabs tipo “Mês atual / 30 dias”)

- Wrapper: `inline-flex rounded-full bg-white/5 p-1 border border-white/5`
- Tab item:
  - Inativo: `text-muted hover:text-textPrimary`
  - Ativo: `bg-surface2 text-textPrimary`

Classes sugeridas:
- wrapper: `inline-flex rounded-full bg-white/5 p-1 border border-white/5`
- item: `px-3 py-1.5 rounded-full text-sm transition`
- item ativo: `bg-surface2 text-textPrimary`
- item inativo: `text-muted hover:text-textPrimary`

---

## 12) Bottom Bar (principal “cara de app”)

### 12.1 Estrutura
- Altura: 64–72px
- Fundo: `bg-surface/95` com blur opcional
- Borda superior: `border-t border-white/5`
- Layout: ícone acima, label abaixo

### 12.2 Itens
- Ícone: 22–24px (`lucide-react`)
- Label: `text-[11px]` ou `text-xs`
- Ativo:
  - `text-textPrimary`
  - opcional: pill/spotlight `bg-white/5 rounded-xl px-3 py-2`
- Inativo: `text-muted`

### 12.3 Interações
- `transition duration-150 ease-out`
- `active:scale-[0.98]`

---

## 13) Motion (micro animações)

- Duração: 150–200ms
- Curva: `ease-out`
- Uso:
  - hover (desktop), pressed (mobile)
  - fade-in leve ao carregar cards e gráficos:
    - `animate-in fade-in slide-in-from-bottom-1` (se tiver utilitários) OU CSS simples.

**Regras:**
- Evitar animação longa.
- Preferir skeletons em loading.

---

## 14) Ícones e linguagem visual

- Ícones: `lucide-react` (line icons simples)
- Peso visual:
  - ícones inativos com `text-muted`
  - ativos com `text-textPrimary` ou `text-accent`

---

## 15) Componentes mínimos do Design System (obrigatórios)

- `Button` (primary/secondary/ghost)
- `Input`
- `Card` (default/KPI)
- `BottomNav`
- `SegmentedControl`
- `Loading`, `EmptyState`, `ErrorState`

---

## 16) Regras de consistência (não quebrar “premium feel”)

- Não misturar muitos estilos de botão.
- Não usar 5 tamanhos diferentes de radius.
- Bordas sempre sutis (evitar cinza claro demais).
- Texto secundário sempre muted (evitar branco em tudo).
- Valores financeiros sempre com `tabular-nums` e formatação BRL.
- Evitar excesso de sombras e efeitos.

---

## 17) O que NÃO fazer (para não “copiar Uber”)

- Não usar logo/nome/ícones exclusivos da Uber.
- Não reproduzir layout pixel-perfeito ou a mesma disposição de módulos.
- Não copiar textos/strings do app.
- A estética é inspiração: **dark premium + pill UI + bottom nav**.

---

## 18) “Receita” de classes (atalho) — Tailwind v3.4

### Fundo da página
- `min-h-screen bg-bg text-textPrimary`

### Section header
- `text-xl font-semibold`
- `text-sm text-muted`

### Card padrão
- `rounded-2xl bg-surface border border-white/5 p-4`

### Card KPI (grid)
- container: `rounded-2xl bg-surface border border-white/5 p-4`
- label: `text-xs text-muted2 uppercase tracking-wide`
- value: `text-2xl font-semibold tabular-nums`
- subtitle: `text-xs text-muted`

### Bottom bar
- `fixed bottom-0 left-0 right-0 h-16 bg-surface/95 border-t border-white/5 backdrop-blur`
- item: `flex flex-col items-center justify-center gap-1 text-muted transition active:scale-[0.98]`
- item ativo: `text-textPrimary`

---

## 19) Checklist de implementação

- [ ] Definir tokens no `tailwind.config.js` (Opção A) ou padronizar zinc + accent (Opção B)
- [ ] Aplicar bg/surface/border/text em todas as páginas
- [ ] Padronizar Button/Input/Card
- [ ] Padronizar BottomNav (altura, ativo/inativo, ícones)
- [ ] Padronizar SegmentedControl (tabs de período)
- [ ] Garantir hierarquia tipográfica (título, subtítulo, labels, valores)
- [ ] Revisar contraste e legibilidade no mobile (375px)
- [ ] Garantir feedback de toque (active scale) e transições 150–200ms

---
