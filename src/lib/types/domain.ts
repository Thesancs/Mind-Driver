export interface DailyEntry {
    id: string;
    user_id: string;
    date: string; // YYYY-MM-DD
    uber: number;
    nine_nine: number;
    private_driver: number;
    km: number;
    hours: number;
    fuel: number;
    food: number;
    maintenance: number;
    car_cost_day: number;
    fixed_cost_day_manual: number | null;
    type: 'work' | 'off' | 'maintenance';
    notes: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface OtherExpense {
    id: string;
    user_id: string;
    date: string; // YYYY-MM-DD
    description: string;
    value: number;
    created_at?: string;
}

export interface UserSettings {
    user_id: string;
    fixed_cost_mode: 'monthly_distributed' | 'daily_manual';
    fixed_cost_monthly_value: number | null;
    currency: string;
    default_period_preference: 'month_current' | 'last_30_days' | 'month_last' | 'custom';
    timezone: string;
    created_at?: string;
    updated_at?: string;
}
