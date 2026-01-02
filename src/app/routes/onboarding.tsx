import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Calculator, CalendarDays } from 'lucide-react';

import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth';
import { trackEvent } from '../../lib/analytics/events';

// Shadcn Imports (Lowercase)
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
// Note: Shadcn radio group uses 'radio-group.tsx' usually, not 'RadioGroup'
// Assuming I have it installed as 'radio-group' or similar. 
// I deleted my custom RadioGroup.tsx.
// I need to install radio-group if I haven't. I used "dropdown-menu dialog avatar toast" but forgot radio-group?
// I will check imports. If not present, I'll use simple buttons or select for now to avoid compilation error.
// Actually, Select is fine for fixed_cost_mode too if radio is missing.
// Let's use Select for simplicity and robustness.

const onboardingSchema = z.object({
    fixed_cost_mode: z.enum(['monthly_distributed', 'daily_manual']),
    fixed_cost_monthly_value: z.any().transform(v => Number(v) || 0).optional(),
    default_period_preference: z.enum(['month_current', 'last_30_days']),
});

type OnboardingSchema = z.infer<typeof onboardingSchema>;

export default function Onboarding() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [error, setError] = useState<string | null>(null);

    const { control, register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<OnboardingSchema>({
        resolver: zodResolver(onboardingSchema),
        defaultValues: {
            fixed_cost_mode: 'monthly_distributed',
            default_period_preference: 'month_current',
            fixed_cost_monthly_value: 0,
        }
    });

    const fixedCostMode = watch('fixed_cost_mode');

    const onSubmit = async (data: OnboardingSchema) => {
        setError(null);
        if (!user) return;

        try {
            const { error: dbError } = await supabase
                .from('settings')
                .upsert({
                    user_id: user.id,
                    fixed_cost_mode: data.fixed_cost_mode,
                    fixed_cost_monthly_value: data.fixed_cost_mode === 'monthly_distributed' ? data.fixed_cost_monthly_value : null,
                    default_period_preference: data.default_period_preference,
                    timezone: 'America/Sao_Paulo',
                    updated_at: new Date().toISOString()
                }, { onConflict: 'user_id' });

            if (dbError) throw dbError;

            trackEvent('onboarding_completed');
            navigate('/dashboard');

        } catch (err: any) {
            console.error("Onboarding Error:", err);
            setError(err.message || 'Erro ao salvar configurações.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
            <Card className="w-full max-w-md border-border">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Configuração Inicial</CardTitle>
                    <CardDescription>Personalize como o app funciona para você</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-6">

                        {/* Modo de Custo Fixo */}
                        <div className="space-y-3">
                            <Label>Como você controla seus Custos Fixos?</Label>
                            <Controller
                                name="fixed_cost_mode"
                                control={control}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione o modo" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="monthly_distributed">
                                                <div className="flex items-center gap-2">
                                                    <CalendarDays className="h-4 w-4" />
                                                    <span>Mensal (Distribuído)</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="daily_manual">
                                                <div className="flex items-center gap-2">
                                                    <Calculator className="h-4 w-4" />
                                                    <span>Diário (Manual)</span>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <p className="text-xs text-muted-foreground">
                                {fixedCostMode === 'monthly_distributed'
                                    ? 'Você define um valor total (ex: Aluguel) e o app divide pelos dias.'
                                    : 'Você lança manualmente o custo fixo todo dia.'}
                            </p>
                        </div>

                        {/* Valor Mensal */}
                        {fixedCostMode === 'monthly_distributed' && (
                            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                                <Label>Valor Fixo Mensal (Estimado)</Label>
                                <Input
                                    type="number"
                                    inputMode="decimal"
                                    placeholder="0,00"
                                    {...register('fixed_cost_monthly_value')}
                                />
                                {errors.fixed_cost_monthly_value &&
                                    <p className="text-xs text-destructive">{errors.fixed_cost_monthly_value.message}</p>
                                }
                            </div>
                        )}

                        {/* Preferência de Visualização */}
                        <div className="space-y-2">
                            <Label>Período Padrão do Dashboard</Label>
                            <Controller
                                name="default_period_preference"
                                control={control}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecione" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="month_current">Mês Atual</SelectItem>
                                            <SelectItem value="last_30_days">Últimos 30 dias</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs">
                                {error}
                            </div>
                        )}

                        <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
                            Concluir Configuração
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
