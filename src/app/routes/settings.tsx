import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    LogOut,
    Calendar,
    Calculator,
    Check,
    Loader2,
    User,
    Map
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '../../components/ui/select';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase/client';
import { cn } from '../../lib/utils';
import { trackEvent } from '../../lib/analytics/events';

const settingsSchema = z.object({
    fixed_cost_mode: z.enum(['monthly_distributed', 'daily_manual']),
    fixed_cost_monthly_value: z.string().optional(),
    default_period_preference: z.enum(['month_current', 'last_30_days']),
    timezone: z.string(),
});

type SettingsSchema = z.infer<typeof settingsSchema>;

export default function Settings() {
    const navigate = useNavigate();
    const { user, signOut } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    const { register, handleSubmit, control, watch, setValue } = useForm<SettingsSchema>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            fixed_cost_mode: 'monthly_distributed',
            default_period_preference: 'month_current',
            timezone: 'America/Sao_Paulo',
        }
    });

    const fixedCostMode = watch('fixed_cost_mode');

    useEffect(() => {
        if (!user) return;

        const userId = user.id;

        async function loadSettings() {
            try {
                const { data } = await supabase
                    .from('settings')
                    .select('*')
                    .eq('user_id', userId)
                    .maybeSingle();

                if (user && data) {
                    setValue('fixed_cost_mode', data.fixed_cost_mode);
                    setValue('fixed_cost_monthly_value', data.fixed_cost_monthly_value?.toString() || '');
                    setValue('default_period_preference', data.default_period_preference);
                    setValue('timezone', data.timezone || 'America/Sao_Paulo');
                }
            } catch (error) {
                console.error('Error loading settings:', error);
            } finally {
                setIsLoading(false);
            }
        }

        loadSettings();
    }, [user, setValue]);

    const onSubmit = async (data: SettingsSchema) => {
        if (!user) return;
        setIsSaving(true);
        setSuccess(false);

        try {
            const payload = {
                user_id: user.id,
                fixed_cost_mode: data.fixed_cost_mode,
                fixed_cost_monthly_value: parseFloat(data.fixed_cost_monthly_value?.replace(',', '.') || '0'),
                default_period_preference: data.default_period_preference,
                timezone: data.timezone,
                updated_at: new Date().toISOString(),
            };

            const { error } = await supabase
                .from('settings')
                .upsert(payload, { onConflict: 'user_id' });

            if (error) throw error;

            trackEvent('onboarding_completed', { context: 'settings_update' });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error('Error saving settings:', error);
            alert('Erro ao salvar configurações.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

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
                <p className="text-muted2 text-xs font-bold uppercase tracking-widest animate-pulse">Carregando ajustes...</p>
            </div>
        );
    }

    return (
        <motion.div
            className="space-y-6 pb-24"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <PageHeader
                title="Ajustes"
                description="Configure seu perfil e custos fixos."
            />

            {/* Profile Summary */}
            <Card className="border-white/5 bg-surface2/30">
                <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center border border-accent/30 text-accent">
                        <User size={24} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-textPrimary">{user?.email}</p>
                        <p className="text-[10px] text-muted2 uppercase font-bold tracking-tight">Motorista Parceiro</p>
                    </div>
                </CardContent>
            </Card>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Finance Section */}
                <div className="space-y-3">
                    <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1 flex items-center gap-2">
                        <Calculator size={12} className="text-accent" />
                        Custos Fixos
                    </h3>
                    <Card className="border-white/5 bg-surface">
                        <CardContent className="p-4 space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Modo de Avaliação</Label>
                                <Controller
                                    name="fixed_cost_mode"
                                    control={control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="bg-surface2 border-white/5">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-surface border-white/10 text-textPrimary">
                                                <SelectItem value="monthly_distributed">Mensal Distribuído</SelectItem>
                                                <SelectItem value="daily_manual">Diário Manual</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>

                            <AnimatePresence>
                                {fixedCostMode === 'monthly_distributed' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="space-y-2 overflow-hidden"
                                    >
                                        <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Valor Mensal Fixo (Aluguel, Seguro, etc)</Label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-3 text-[10px] font-bold text-muted2">R$</span>
                                            <Input
                                                {...register('fixed_cost_monthly_value')}
                                                placeholder="0,00"
                                                className="pl-8 bg-surface2 border-white/5 tabular-nums"
                                            />
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </div>

                {/* Preferences Section */}
                <div className="space-y-3">
                    <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1 flex items-center gap-2">
                        <Calendar size={12} className="text-accent" />
                        Preferências
                    </h3>
                    <Card className="border-white/5 bg-surface">
                        <CardContent className="p-4 space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Período Padrão do Dashboard</Label>
                                <Controller
                                    name="default_period_preference"
                                    control={control}
                                    render={({ field }) => (
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <SelectTrigger className="bg-surface2 border-white/5">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-surface border-white/10 text-textPrimary">
                                                <SelectItem value="month_current">Mês Atual</SelectItem>
                                                <SelectItem value="last_30_days">Últimos 30 Dias</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-bold text-muted opacity-80 px-1 flex items-center gap-1">
                                    <Map size={10} /> Timezone
                                </Label>
                                <Input
                                    {...register('timezone')}
                                    disabled
                                    className="bg-surface2/50 border-white/5 text-muted2"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-3 pt-4">
                    <Button
                        type="submit"
                        disabled={isSaving}
                        className="w-full py-6 text-base font-bold shadow-lg shadow-accent/20 relative"
                    >
                        {isSaving ? (
                            <Loader2 className="animate-spin" />
                        ) : success ? (
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="flex items-center gap-2"
                            >
                                <Check size={20} /> Ajustes Salvos
                            </motion.div>
                        ) : (
                            'Salvar Alterações'
                        )}
                    </Button>

                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleLogout}
                        className="w-full text-danger hover:bg-danger/10 hover:text-danger font-bold text-[11px] uppercase tracking-widest"
                    >
                        <LogOut className="mr-2" size={16} />
                        Sair da Conta
                    </Button>
                </div>
            </form>
        </motion.div>
    );
}
