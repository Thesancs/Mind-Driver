# 🧠 Mind Driver - Funcionalidades do App

O **Mind Driver** é um ecossistema financeiro premium projetado especificamente para motoristas de aplicativos que buscam profissionalismo e controle total sobre sua rentabilidade.

## 📊 Dashboard Inteligente
A central de comando do motorista, oferecendo uma visão clara do desempenho financeiro.
- **Métricas em Tempo Real**: Faturamento total, Lucro real e Despesas totais.
- **Gráficos de Performance**: Visualização de lucro por dia e por dia da semana.
- **Análise de Eficiência**: Cálculo automático de Faturamento por KM e Lucro por Hora.
- **Filtro de Período**: Seleção rápida entre Mês Atual, Últimos 30 Dias ou períodos personalizados.

## 📝 Lançamento Diário (Core)
Fluxo otimizado para que o motorista registre seu dia de trabalho em menos de 60 segundos.
- **Multi-plataforma**: Campos específicos para Uber, 99 e Corridas Privadas.
- **Controle Operacional**: Registro de KM rodado e horas trabalhadas.
- **Custos de Campo**: Lançamento de combustível, alimentação e manutenção do dia.
- **Função "Duplicar Ontem"**: Atalho inteligente para repetir configurações de custos fixos do dia anterior.
- **Notas**: Espaço para observações importantes sobre o dia de trabalho.

## 💸 Gestão de Despesas Adicionais
Controle de gastos que não ocorrem diariamente, mas impactam o lucro mensal.
- **Categorização Simples**: Descrição, valor e data.
- **Totalizador**: Soma automática das despesas extras no período selecionado.

## ⚙️ Configurações & Personalização
O Mind Driver se adapta ao modelo de negócio de cada motorista.
- **Modos de Custo Fixo**:
    - *Mensal Distribuído*: O motorista insere um valor fixo (ex: aluguel do carro) e o app o dilui automaticamente pelos dias do mês.
    - *Diário Manual*: Flexibilidade para inserir o custo do carro manualmente a cada lançamento.
- **Preferências de Visualização**: Escolha do período padrão ao abrir o app.
- **Segurança**: Logout e gestão de conta integrada com Supabase Auth.

## 🛠️ Diferenciais Técnicos & UX
- **PWA (Progressive Web App)**: Instalável no celular como um app nativo via Chrome, funcionando sem ocupar espaço na loja de aplicativos.
- **Interface Premium Dark**: Estética inspirada no "Uber-style" com foco em legibilidade noturna e baixo cansaço visual.
- **Exportação de Dados**: Geração de arquivos CSV para backups ou contabilidade externa.
- **Segurança Ante-Fraude**: Implementação de RLS (Row Level Security) que garante que seus dados financeiros são acessíveis exclusivamente por você.
- **Offline Ready**: Interface acessível mesmo com oscilações de sinal de internet nas ruas.
