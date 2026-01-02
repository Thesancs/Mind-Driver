import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, TrendingUp, TrendingDown, Wallet, Clock, Activity, Gauge } from 'lucide-react';
import { startOfMonth, endOfMonth, subDays, subMonths, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';

import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/button';
import { MetricCard } from '../../components/charts/MetricCard';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { ProfitByDayChart } from '../../components/charts/ProfitByDayChart';
import { BreakdownPieChart } from '../../components/charts/BreakdownPieChart';
import { Card, CardContent } from '../../components/ui/card';
import { formatCurrency } from '../../lib/format/money';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth';
import type { DailyEntry, OtherExpense, UserSettings } from '../../lib/types/domain';
import { calculateFinancials, calculateMetrics } from '../../lib/calc/finance';
import { cn } from '../../lib/utils';

export default function Dashboard() {
    const { user } = useAuth();
    const [period, setPeriod] = useState<UserSettings['default_period_preference']>('month_current');
    const [customRange, setCustomRange] = useState({
        start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        end: format(new Date(), 'yyyy-MM-dd')
    });
    const [isLoading, setIsLoading] = useState(true);

    const [entries, setEntries] = useState<DailyEntry[]>([]);
    const [expenses, setExpenses] = useState<OtherExpense[]>([]);
    const [settings, setSettings] = useState<UserSettings | null>(null);
    const [compareWithLastMonth, setCompareWithLastMonth] = useState(false);
    const [comparisonData, setComparisonData] = useState<{ profit: number, revenue: number, workCosts: number } | null>(null);

    useEffect(() => {
        if (!user) return;

        async function loadData() {
            setIsLoading(true);
            try {
                const { data: settingsData } = await supabase
                    .from('settings')
                    .select('*')
                    .single();

                setSettings(settingsData);

                const now = new Date();
                let start, end;

                if (period === 'month_current') {
                    start = startOfMonth(now);
                    end = now;
                } else if (period === 'last_30_days') {
                    start = subDays(now, 29);
                    end = now;
                } else if (period === 'month_last') {
                    const lastMonth = subMonths(now, 1);
                    start = startOfMonth(lastMonth);
                    end = endOfMonth(lastMonth);
                } else {
                    start = new Date(customRange.start);
                    end = new Date(customRange.end);
                }

                const { data: entriesData } = await supabase
                    .from('daily_entries')
                    .select('*')
                    .gte('date', format(start, 'yyyy-MM-dd'))
                    .lte('date', format(end, 'yyyy-MM-dd'))
                    .order('date', { ascending: true }); // Ascending for the chart

                const { data: expensesData } = await supabase
                    .from('other_expenses')
                    .select('*')
                    .gte('date', format(start, 'yyyy-MM-dd'))
                    .lte('date', format(end, 'yyyy-MM-dd'));

                if (entriesData) setEntries(entriesData);
                if (expensesData) setExpenses(expensesData);

                // Comparison Logic
                if (compareWithLastMonth && period === 'month_current') {
                    const startPrev = startOfMonth(subMonths(now, 1));
                    const endPrev = subMonths(now, 1);

                    const { data: entriesPrev } = await supabase
                        .from('daily_entries')
                        .select('*')
                        .gte('date', format(startPrev, 'yyyy-MM-dd'))
                        .lte('date', format(endPrev, 'yyyy-MM-dd'));

                    const { data: expensesPrev } = await supabase
                        .from('other_expenses')
                        .select('*')
                        .gte('date', format(startPrev, 'yyyy-MM-dd'))
                        .lte('date', format(endPrev, 'yyyy-MM-dd'));

                    if (entriesPrev) {
                        const prevFinancials = calculateFinancials(entriesPrev, expensesPrev || [], settingsData || {});
                        setComparisonData({
                            profit: prevFinancials.profit,
                            revenue: prevFinancials.revenue,
                            workCosts: prevFinancials.workCosts
                        });
                    }
                } else {
                    setComparisonData(null);
                }

            } catch (error) {
                console.error('Error loading dashboard:', error);
            } finally {
                setIsLoading(false);
            }
        }

        loadData();
    }, [user, period, customRange, compareWithLastMonth]);

    const financials = calculateFinancials(entries, expenses, settings || {});
    const metrics = calculateMetrics(entries, financials);

    // Filter work entries and calculate daily profit for chart
    const dailyData = entries.map(entry => {
        const entryFinancials = calculateFinancials([entry], [], settings || {});
        return {
            date: entry.date,
            revenue: entryFinancials.revenue,
            profit: entryFinancials.profit
        };
    });

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen space-y-4">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                        repeat: Infinity,
                        repeatType: "reverse",
                        duration: 1
                    }}
                >
                    <div className="w-16 h-16 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
                </motion.div>
                <p className="text-muted2 text-xs font-bold uppercase tracking-widest animate-pulse">Carregando seus dados...</p>
            </div>
        );
    }

    const hasEntries = entries.length > 0;

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            className="space-y-6 pb-24"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <PageHeader
                title="Visão Geral"
                description="Seu desempenho financeiro."
                action={
                    <Link to="/entry">
                        <Button size="icon" className="shadow-lg shadow-accent/20">
                            <Plus size={20} />
                        </Button>
                    </Link>
                }
            />

            {/* Segmented Control */}
            <motion.div variants={itemVariants} className="space-y-3">
                <div className="flex justify-center">
                    <div className="inline-flex flex-wrap justify-center gap-1 rounded-3xl bg-surface2/50 p-1 border border-white/5 backdrop-blur-sm">
                        {[
                            { id: 'month_current', label: 'Mês Atual' },
                            { id: 'last_30_days', label: '30 Dias' },
                            { id: 'month_last', label: 'Mês Passado' },
                            { id: 'custom', label: 'Personalizado' }
                        ].map((p) => (
                            <button
                                key={p.id}
                                onClick={() => setPeriod(p.id as any)}
                                className={cn(
                                    "px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition duration-300 relative",
                                    period === p.id ? "text-accent" : "text-muted2 hover:text-textPrimary"
                                )}
                            >
                                {period === p.id && (
                                    <motion.div
                                        layoutId="period-bg"
                                        className="absolute inset-0 bg-surface rounded-full shadow-lg border border-white/5"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <span className="relative z-10">{p.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Microcopy Tooltip */}
                <div className="text-center animate-in fade-in slide-in-from-top-1 duration-300">
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest opacity-80">
                        {period === 'month_current' && `Período: 01/${format(new Date(), 'MM')} até hoje`}
                        {period === 'last_30_days' && `Período: de ${format(subDays(new Date(), 29), 'dd/MM')} a ${format(new Date(), 'dd/MM')}`}
                        {period === 'month_last' && `Período: ${format(startOfMonth(subMonths(new Date(), 1)), 'dd/MM')} a ${format(endOfMonth(subMonths(new Date(), 1)), 'dd/MM')}`}
                        {period === 'custom' && `Período Personalizado`}
                    </p>
                </div>

                {/* Custom Date Picker (Subtle) */}
                <AnimatePresence>
                    {period === 'custom' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="flex justify-center gap-2 overflow-hidden px-1"
                        >
                            <div className="flex items-center gap-2 bg-surface/50 p-2 rounded-2xl border border-white/5 shadow-inner">
                                <input
                                    type="date"
                                    value={customRange.start}
                                    onChange={(e) => setCustomRange(prev => ({ ...prev, start: e.target.value }))}
                                    className="bg-transparent text-[10px] font-bold text-textPrimary uppercase focus:outline-none"
                                />
                                <span className="text-muted2 text-[10px]">até</span>
                                <input
                                    type="date"
                                    value={customRange.end}
                                    onChange={(e) => setCustomRange(prev => ({ ...prev, end: e.target.value }))}
                                    className="bg-transparent text-[10px] font-bold text-textPrimary uppercase focus:outline-none"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Comparison Toggle */}
            <AnimatePresence>
                {period === 'month_current' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="flex justify-center"
                    >
                        <button
                            onClick={() => setCompareWithLastMonth(!compareWithLastMonth)}
                            className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all text-[10px] font-bold uppercase tracking-wider",
                                compareWithLastMonth
                                    ? "bg-accent/10 border-accent/30 text-accent shadow-lg shadow-accent/5"
                                    : "bg-surface border-white/5 text-muted hover:text-textPrimary"
                            )}
                        >
                            <Activity size={12} className={cn(compareWithLastMonth && "animate-pulse")} />
                            Comparar com mês passado
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cards Grid */}
            <div className="grid grid-cols-2 gap-3">
                <MetricCard
                    label="Lucro Líquido"
                    value={formatCurrency(financials.profit)}
                    numericValue={financials.profit}
                    formatter={formatCurrency}
                    subValue={hasEntries ? `${metrics.daysWorked} dias ativos` : "Sem dados"}
                    color={financials.profit >= 0 ? "primary" : "danger"}
                    comparison={comparisonData ? {
                        value: comparisonData.profit !== 0 ? ((financials.profit - comparisonData.profit) / Math.abs(comparisonData.profit)) * 100 : 0,
                        label: 'vs mês passado'
                    } : undefined}
                    icon={Wallet}
                    delay={0.1}
                />
                <MetricCard
                    label="Ganho / Hora"
                    value={formatCurrency(metrics.perHour?.profit || 0)}
                    numericValue={metrics.perHour?.profit || 0}
                    formatter={formatCurrency}
                    subValue="Média do período"
                    color="primary"
                    icon={Clock}
                    delay={0.15}
                />
                <MetricCard
                    label="Faturamento"
                    value={formatCurrency(financials.revenue)}
                    numericValue={financials.revenue}
                    formatter={formatCurrency}
                    color="secondary"
                    comparison={comparisonData ? {
                        value: comparisonData.revenue !== 0 ? ((financials.revenue - comparisonData.revenue) / Math.abs(comparisonData.revenue)) * 100 : 0,
                        label: 'vs mês passado'
                    } : undefined}
                    icon={TrendingUp}
                    delay={0.2}
                />
                <MetricCard
                    label="Custos Trabalho"
                    value={formatCurrency(financials.workCosts)}
                    numericValue={financials.workCosts}
                    formatter={formatCurrency}
                    color="danger"
                    comparison={comparisonData ? {
                        value: comparisonData.workCosts !== 0 ? ((financials.workCosts - comparisonData.workCosts) / Math.abs(comparisonData.workCosts)) * 100 : 0,
                        label: 'vs mês passado'
                    } : undefined}
                    icon={TrendingDown}
                    delay={0.25}
                />
            </div>

            {/* Charts Section */}
            <motion.div variants={itemVariants} className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-[0.2em] px-1">Desempenho Diário</h3>
                <Card className="border-white/5 bg-surface p-4 overflow-hidden">
                    <ProfitByDayChart data={dailyData} />
                </Card>
            </motion.div>

            {/* Breakdown & Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div variants={itemVariants} className="space-y-4">
                    <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-[0.2em] px-1">Composição de Renda</h3>
                    <Card className="border-white/5 bg-surface p-4">
                        <BreakdownPieChart
                            revenue={financials.revenue}
                            workCosts={financials.workCosts}
                            otherExpenses={financials.otherExpenses}
                            profit={financials.profit}
                        />
                    </Card>
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-4">
                    <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-[0.2em] px-1">Eficiência</h3>
                    <div className="grid grid-cols-1 gap-3">
                        <Card className="border-white/5 bg-surface active:scale-[0.98] transition group">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20 group-hover:bg-accent/20 transition-colors">
                                        <Gauge className="text-accent" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted2 uppercase">Lucro por KM</p>
                                        <p className="text-lg font-bold text-textPrimary tabular-nums">
                                            {metrics.perKm ? <AnimatedNumber value={metrics.perKm!.profit} formatter={formatCurrency} /> : '—'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-muted font-medium">BRL / KM</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-white/5 bg-surface active:scale-[0.98] transition group">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-blue-400/10 flex items-center justify-center border border-blue-400/20 group-hover:bg-blue-400/20 transition-colors">
                                        <Clock className="text-blue-400" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted2 uppercase">Ganho / Hora</p>
                                        <p className="text-lg font-bold text-textPrimary tabular-nums">
                                            {metrics.perHour ? <AnimatedNumber value={metrics.perHour!.revenue} formatter={formatCurrency} /> : '—'}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-muted font-medium">BRL / Hr</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </motion.div>
            </div>

            {/* Last entries list simplified for Dashboard */}
            <motion.div variants={itemVariants} className="space-y-4 pt-4">
                <div className="flex items-center justify-between px-1">
                    <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-[0.2em]">Últimos Lançamentos</h3>
                    <Link to="/history" className="text-[10px] font-bold text-accent uppercase tracking-wider hover:opacity-80 transition">Ver todos</Link>
                </div>

                <div className="space-y-3">
                    <AnimatePresence>
                        {[...entries].reverse().slice(0, 3).map((entry, idx) => {
                            const entryFinancials = calculateFinancials([entry], [], settings || {});
                            return (
                                <motion.div
                                    key={entry.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + (idx * 0.05) }}
                                >
                                    <Link to="/entry" className="block">
                                        <Card className="active:scale-[0.98] transition-all border-white/5 bg-surface hover:bg-surface2/50 group">
                                            <CardContent className="p-4 flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-surface2 flex items-center justify-center border border-white/5 group-hover:border-accent/30 transition">
                                                        <Activity className="w-5 h-5 text-accent" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold">{format(new Date(entry.date), 'dd MMM', { locale: ptBR })}</p>
                                                        <p className="text-[10px] text-muted font-bold uppercase tracking-tight">
                                                            {entry.type === 'work' ? `${entry.km} KM • ${entry.hours}h` : 'OFF'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm font-bold text-textPrimary tabular-nums">{formatCurrency(entryFinancials.revenue)}</p>
                                                    <p className="text-[10px] text-danger font-bold">-{formatCurrency(entryFinancials.totalCosts)}</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                </motion.div>
                            )
                        })}
                    </AnimatePresence>
                </div>
            </motion.div>
        </motion.div >
    );
}
