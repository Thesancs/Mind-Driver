import { differenceInCalendarDays, startOfMonth, endOfMonth } from 'date-fns';
import type { DailyEntry, OtherExpense, UserSettings } from '../types/domain';

// 6.1 Receitas
export function calculateDailyRevenue(entry: Partial<DailyEntry>): number {
    return (entry.uber || 0) + (entry.nine_nine || 0) + (entry.private_driver || 0);
}

export function calculateTotalRevenue(entries: Partial<DailyEntry>[]): number {
    return entries.reduce((acc, entry) => acc + calculateDailyRevenue(entry), 0);
}

// 6.2 Custos
export function calculateDailyVariableCosts(entry: Partial<DailyEntry>): number {
    return (entry.fuel || 0) + (entry.food || 0) + (entry.maintenance || 0) + (entry.car_cost_day || 0);
}

export function calculateDailyWorkCost(
    entry: Partial<DailyEntry>,
    settings: Partial<UserSettings>,
    daysInMonth: number = 30
): number {
    const variable = calculateDailyVariableCosts(entry);

    if (settings.fixed_cost_mode === 'monthly_distributed') {
        const fixedMonthly = settings.fixed_cost_monthly_value || 0;
        const fixedDaily = daysInMonth > 0 ? fixedMonthly / daysInMonth : 0;
        return variable + fixedDaily;
    } else {
        // daily_manual
        return variable + (entry.fixed_cost_day_manual || 0);
    }
}

export function calculateTotalWorkCost(
    entries: Partial<DailyEntry>[],
    settings: Partial<UserSettings>
): number {
    return entries.reduce((acc, entry) => {
        if (!entry.date) return acc;
        const date = new Date(entry.date);
        const start = startOfMonth(date);
        const end = endOfMonth(date);
        const days = differenceInCalendarDays(end, start) + 1;

        return acc + calculateDailyWorkCost(entry, settings, days);
    }, 0);
}

// 6.3 Outros gastos
export function calculateTotalOtherExpenses(expenses: Partial<OtherExpense>[]): number {
    return expenses.reduce((acc, exp) => acc + (exp.value || 0), 0);
}

// 6.4 Gastos e Lucro Total
export function calculateFinancials(
    entries: Partial<DailyEntry>[],
    expenses: Partial<OtherExpense>[],
    settings: Partial<UserSettings>
) {
    const revenue = calculateTotalRevenue(entries);
    const workCosts = calculateTotalWorkCost(entries, settings);
    const otherExpenses = calculateTotalOtherExpenses(expenses);
    const totalCosts = workCosts + otherExpenses;
    const profit = revenue - totalCosts;

    return {
        revenue,
        workCosts,
        otherExpenses,
        totalCosts,
        profit
    };
}

// 6.5 Métricas
export function calculateMetrics(
    entries: Partial<DailyEntry>[],
    financials: { revenue: number; totalCosts: number; profit: number }
) {
    const totalKm = entries.reduce((acc, e) => acc + (e.km || 0), 0);
    const totalHours = entries.reduce((acc, e) => acc + (e.hours || 0), 0);

    // Dias trabalhados: receita > 0 OR hours > 0 OR km > 0
    const daysWorked = entries.filter(e =>
        calculateDailyRevenue(e) > 0 || (e.hours || 0) > 0 || (e.km || 0) > 0
    ).length;

    const perKm = totalKm > 0 ? {
        revenue: financials.revenue / totalKm,
        cost: financials.totalCosts / totalKm,
        profit: financials.profit / totalKm
    } : null;

    const perHour = totalHours > 0 ? {
        revenue: financials.revenue / totalHours,
        cost: financials.totalCosts / totalHours,
        profit: financials.profit / totalHours
    } : null;

    const perDay = daysWorked > 0 ? {
        revenue: financials.revenue / daysWorked,
        cost: financials.totalCosts / daysWorked,
        profit: financials.profit / daysWorked
    } : null;

    return {
        totalKm,
        totalHours,
        daysWorked,
        perKm,
        perHour,
        perDay
    };
}
