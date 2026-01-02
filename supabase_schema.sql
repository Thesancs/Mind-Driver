-- Reset (opcional, cuidado em produção)
-- DROP TABLE IF EXISTS other_expenses;
-- DROP TABLE IF EXISTS daily_entries;
-- DROP TABLE IF EXISTS settings;

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

-----------------------------------------------------------------------------
-- 1. Tabela Settings
-----------------------------------------------------------------------------
CREATE TABLE settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  fixed_cost_mode TEXT NOT NULL CHECK (fixed_cost_mode IN ('monthly_distributed', 'daily_manual')),
  fixed_cost_monthly_value NUMERIC(10,2),
  currency TEXT DEFAULT 'BRL',
  default_period_preference TEXT DEFAULT 'month_current',
  timezone TEXT DEFAULT 'America/Sao_Paulo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- RLS: Settings
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own settings" ON settings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own settings" ON settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own settings" ON settings
  FOR UPDATE USING (auth.uid() = user_id);

-- Trigger updated_at
CREATE TRIGGER update_settings_updated_at
BEFORE UPDATE ON settings
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();


-----------------------------------------------------------------------------
-- 2. Tabela Daily Entries
-----------------------------------------------------------------------------
CREATE TABLE daily_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  type TEXT DEFAULT 'work' CHECK (type IN ('work', 'off', 'maintenance')),
  
  -- Receitas
  uber NUMERIC(10,2) DEFAULT 0,
  nine_nine NUMERIC(10,2) DEFAULT 0,
  private_driver NUMERIC(10,2) DEFAULT 0,
  
  -- Métricas
  km NUMERIC(10,2) DEFAULT 0,
  hours NUMERIC(10,2) DEFAULT 0,
  
  -- Custos Variáveis
  fuel NUMERIC(10,2) DEFAULT 0,
  food NUMERIC(10,2) DEFAULT 0,
  maintenance NUMERIC(10,2) DEFAULT 0,
  car_cost_day NUMERIC(10,2) DEFAULT 0,
  
  -- Custo Fixo Manual (opcional)
  fixed_cost_day_manual NUMERIC(10,2),
  
  notes TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Constraints
  CONSTRAINT unique_entry_per_day_user UNIQUE (user_id, date)
);

-- RLS: Daily Entries
ALTER TABLE daily_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own entries" ON daily_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entries" ON daily_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entries" ON daily_entries
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own entries" ON daily_entries
  FOR DELETE USING (auth.uid() = user_id);

-- Trigger updated_at
CREATE TRIGGER update_daily_entries_updated_at
BEFORE UPDATE ON daily_entries
FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();


-----------------------------------------------------------------------------
-- 3. Tabela Other Expenses (Gastos Extras)
-----------------------------------------------------------------------------
CREATE TABLE other_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  value NUMERIC(10,2) NOT NULL CHECK (value >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- RLS: Other Expenses
ALTER TABLE other_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own expenses" ON other_expenses
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own expenses" ON other_expenses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own expenses" ON other_expenses
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own expenses" ON other_expenses
  FOR DELETE USING (auth.uid() = user_id);
