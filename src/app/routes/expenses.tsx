import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format, startOfMonth, endOfMonth, subDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    Plus,
    Trash2,
    Calendar,
    Receipt,
    DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose
} from '../../components/ui/dialog';
import { AnimatedNumber } from '../../components/ui/AnimatedNumber';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase/client';
import { formatCurrency } from '../../lib/format/money';
import { cn } from '../../lib/utils';
import { trackEvent } from '../../lib/analytics/events';
import type { OtherExpense } from '../../lib/types/domain';

// Schema for New Expense
const expenseSchema = z.object({
    date: z.string().min(1, 'Data é obrigatória'),
    description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres'),
    value: z.string()
        .min(1, 'Valor é obrigatório')
        .refine(val => {
            const num = parseFloat(val.replace(',', '.'));
            return !isNaN(num) && num >= 0;
        }, 'O valor deve ser positivo'),
});

type ExpenseSchema = z.infer<typeof expenseSchema>;

export default function Expenses() {
    const { user } = useAuth();
    const [period, setPeriod] = useState<'month_current' | 'last_30_days'>('month_current');
    const [isLoading, setIsLoading] = useState(true);
    const [expenses, setExpenses] = useState<OtherExpense[]>([]);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ExpenseSchema>({
        resolver: zodResolver(expenseSchema),
        defaultValues: {
            date: format(new Date(), 'yyyy-MM-dd'),
            description: '',
            value: '',
        }
    });

    const loadExpenses = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const now = new Date();
            let start, end;

            if (period === 'month_current') {
                start = startOfMonth(now);
                end = endOfMonth(now);
            } else {
                start = subDays(now, 30);
                end = now;
            }

            const { data, error } = await supabase
                .from('other_expenses')
                .select('*')
                .eq('user_id', user.id)
                .gte('date', format(start, 'yyyy-MM-dd'))
                .lte('date', format(end, 'yyyy-MM-dd'))
                .order('date', { ascending: false });

            if (error) throw error;
            setExpenses(data || []);
        } catch (error) {
            console.error('Error loading expenses:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadExpenses();
        trackEvent('period_changed', { period });
    }, [user, period]);

    const onSubmit = async (data: ExpenseSchema) => {
        if (!user) return;

        try {
            const val = parseFloat(data.value.replace(',', '.'));

            const { error } = await supabase
                .from('other_expenses')
                .insert({
                    user_id: user.id,
                    date: data.date,
                    description: data.description,
                    value: val,
                });

            if (error) throw error;

            trackEvent('other_expense_created', {
                description: data.description,
                value: val
            });

            reset();
            setIsDialogOpen(false);
            loadExpenses();
        } catch (error) {
            console.error('Error saving expense:', error);
            alert('Erro ao salvar despesa.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Deseja excluir esta despesa?')) return;

        try {
            const { error } = await supabase
                .from('other_expenses')
                .delete()
                .eq('id', id);

            if (error) throw error;
            loadExpenses();
        } catch (error) {
            console.error('Error deleting expense:', error);
            alert('Erro ao excluir despesa.');
        }
    };

    const totalPeriod = expenses.reduce((acc, curr) => acc + (curr.value || 0), 0);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen space-y-4">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ repeat: Infinity, repeatType: "reverse", duration: 1 }}
                >
                    <div className="w-16 h-16 rounded-full border-4 border-accent/20 border-t-accent animate-spin" />
                </motion.div>
                <p className="text-muted2 text-xs font-bold uppercase tracking-widest animate-pulse">Carregando gastos...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-24">
            <PageHeader
                title="Outros Gastos"
                description="IPVA, Seguro, Manutenções extras, etc."
                action={
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button size="icon" className="shadow-lg shadow-accent/20">
                                <Plus size={20} />
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-surface border-white/10 text-textPrimary max-w-[90vw] rounded-2xl sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle className="text-xl font-bold">Novo Gasto</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
                                <div className="space-y-2">
                                    <Label className="text-muted2 text-[10px] uppercase font-bold tracking-widest">Data</Label>
                                    <Input
                                        type="date"
                                        {...register('date')}
                                        className="bg-surface2 border-white/5"
                                    />
                                    {errors.date && <p className="text-danger text-[10px]">{errors.date.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-muted2 text-[10px] uppercase font-bold tracking-widest">Descrição</Label>
                                    <Input
                                        placeholder="Ex: Troca de Óleo"
                                        {...register('description')}
                                        className="bg-surface2 border-white/5"
                                    />
                                    {errors.description && <p className="text-danger text-[10px]">{errors.description.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-muted2 text-[10px] uppercase font-bold tracking-widest">Valor</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-3 text-[10px] font-bold text-muted2">R$</span>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            placeholder="0,00"
                                            className="pl-8 bg-surface2 border-white/5"
                                            {...register('value')}
                                        />
                                    </div>
                                    {errors.value && <p className="text-danger text-[10px]">{errors.value.message}</p>}
                                </div>

                                <DialogFooter className="pt-4 gap-2 sm:gap-0">
                                    <DialogClose asChild>
                                        <Button type="button" variant="ghost" className="text-muted hover:text-textPrimary">
                                            Cancelar
                                        </Button>
                                    </DialogClose>
                                    <Button type="submit" isLoading={isSubmitting} className="shadow-lg shadow-accent/20">
                                        Salvar Gasto
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                }
            />

            {/* Total Card */}
            <Card className="border-white/5 bg-surface shadow-lg overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                    <DollarSign size={80} />
                </div>
                <CardContent className="p-6">
                    <p className="text-[10px] font-bold text-muted2 uppercase tracking-[0.2em] mb-1">Total no Período</p>
                    <h2 className="text-3xl font-bold text-textPrimary tabular-nums">
                        <AnimatedNumber value={totalPeriod} formatter={formatCurrency} />
                    </h2>
                </CardContent>
            </Card>

            {/* Period Switcher */}
            <div className="flex justify-center">
                <div className="inline-flex rounded-full bg-surface2/50 p-1 border border-white/5 backdrop-blur-sm">
                    {(['month_current', 'last_30_days'] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={cn(
                                "px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition duration-300 relative",
                                period === p ? "text-accent" : "text-muted2 hover:text-textPrimary"
                            )}
                        >
                            {period === p && (
                                <motion.div
                                    layoutId="expense-period-bg"
                                    className="absolute inset-0 bg-surface rounded-full shadow-lg border border-white/5"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative z-10">{p === 'month_current' ? 'Mês Atual' : '30 Dias'}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Expenses List */}
            <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                    {expenses.length > 0 ? (
                        expenses.map((expense, idx) => (
                            <motion.div
                                key={expense.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95, x: -20 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <Card className="active:scale-[0.99] transition-all border-white/5 bg-surface hover:bg-surface2/50 group">
                                    <CardContent className="p-4 flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-surface2 flex items-center justify-center border border-white/5 group-hover:border-accent/30 transition">
                                                <Receipt className="w-5 h-5 text-accent" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-textPrimary capitalize">{expense.description}</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Calendar size={10} className="text-muted2" />
                                                    <p className="text-[10px] text-muted font-bold">
                                                        {format(new Date(expense.date), 'dd MMM', { locale: ptBR })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <p className="text-sm font-bold text-textPrimary tabular-nums">
                                                {formatCurrency(expense.value || 0)}
                                            </p>
                                            <button
                                                onClick={() => handleDelete(expense.id)}
                                                className="p-2 text-muted2 hover:text-danger hover:bg-danger/10 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                                                title="Excluir"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    ) : (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <Card className="p-12 text-center border-dashed bg-transparent border-white/10">
                                <CardContent className="p-0 space-y-4">
                                    <div className="bg-surface2 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 border border-white/5">
                                        <Receipt className="text-muted" />
                                    </div>
                                    <h3 className="text-base font-semibold">Nenhuma despesa extra</h3>
                                    <p className="text-xs text-muted max-w-xs mx-auto">
                                        Use o botão "+" no topo para registrar gastos eventuais como pneus, óleo ou seguros.
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
