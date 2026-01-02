import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Save, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase/client';
import { cn } from '../../lib/utils';

// Schema Definition
const entrySchema = z.object({
    date: z.string().min(1, 'Data é obrigatória'),
    type: z.enum(['work', 'off', 'maintenance']),

    // Work fields (Earnings)
    uber: z.string().optional(),
    nine_nine: z.string().optional(),
    indriver: z.string().optional(),

    // Metrics
    km: z.string().optional(),
    hours: z.string().optional(),

    // Costs
    fuel: z.string().optional(),
    food: z.string().optional(),

    // Maintenance fields
    maintenance_cost: z.string().optional(),
});

type EntrySchema = z.infer<typeof entrySchema>;

export default function Entry() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isChecking, setIsChecking] = useState(false);
    const [existingId, setExistingId] = useState<string | null>(null);

    const { register, handleSubmit, watch, control, setValue, formState: { errors, isSubmitting } } = useForm<EntrySchema>({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            date: format(new Date(), 'yyyy-MM-dd'),
            type: 'work',
        }
    });

    const selectedType = watch('type');

    // Check for existing entry on date change
    const handleDateBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
        const date = e.target.value;
        if (!date || !user) return;

        setIsChecking(true);
        setExistingId(null);
        try {
            const { data } = await supabase
                .from('daily_entries')
                .select('*')
                .eq('user_id', user.id)
                .eq('date', date)
                .maybeSingle();

            if (data) {
                setExistingId(data.id);
                setValue('type', data.type as any || 'work');
                setValue('uber', String(data.uber || ''));
                setValue('nine_nine', String(data.nine_nine || ''));
                setValue('indriver', String(data.private_driver || ''));
                setValue('km', String(data.km || ''));
                setValue('hours', String(data.hours || ''));
                setValue('fuel', String(data.fuel || ''));
                setValue('food', String(data.food || ''));
            }
        } catch (err) {
            console.error('Error checking date:', err);
        } finally {
            setIsChecking(false);
        }
    };

    const onSubmit = async (data: EntrySchema) => {
        if (!user) return;

        try {
            const parse = (val?: string) => val ? parseFloat(val.replace(',', '.')) : 0;

            const payload: any = {
                user_id: user.id,
                date: data.date,
                type: data.type,
                uber: parse(data.uber),
                nine_nine: parse(data.nine_nine),
                private_driver: parse(data.indriver),
                km: parse(data.km),
                hours: parse(data.hours),
                fuel: parse(data.fuel),
                food: parse(data.food),
                maintenance: parse(data.maintenance_cost)
            };

            const { error } = await supabase
                .from('daily_entries')
                .upsert(payload, { onConflict: 'user_id,date' });

            if (error) throw error;
            navigate('/dashboard');
        } catch (err) {
            console.error('Error saving entry:', err);
            alert('Erro ao salvar lançamento.');
        }
    };

    return (
        <motion.div
            className="space-y-6 pb-24"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <PageHeader
                title={existingId ? "Editar Lançamento" : "Novo Lançamento"}
                description="Registre sua jornada de hoje."
            />

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <Card className="border-white/5 bg-surface overflow-visible">
                    <CardContent className="p-5 space-y-4">
                        <div className="space-y-2">
                            <Label className="text-muted2 text-[10px] uppercase font-bold tracking-widest">Data da Atividade</Label>
                            <div className="relative">
                                <Input
                                    type="date"
                                    {...register('date')}
                                    onBlur={handleDateBlur}
                                    className={cn("bg-surface2 border-white/5", isChecking && "opacity-50")}
                                />
                                {isChecking && (
                                    <div className="absolute right-3 top-3">
                                        <Loader2 className="h-4 w-4 animate-spin text-accent" />
                                    </div>
                                )}
                            </div>
                            {existingId && !isChecking && (
                                <p className="text-accent text-[10px] font-bold uppercase tracking-tight flex items-center gap-1">
                                    <AlertCircle size={10} /> Editando registro existente
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-muted2 text-[10px] uppercase font-bold tracking-widest">Tipo de Registro</Label>
                            <Controller
                                name="type"
                                control={control}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <SelectTrigger className="bg-surface2 border-white/5">
                                            <SelectValue placeholder="Selecione o tipo" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-surface border-white/10 text-textPrimary">
                                            <SelectItem value="work">Trabalhei</SelectItem>
                                            <SelectItem value="off">Folga / Descanso</SelectItem>
                                            <SelectItem value="maintenance">Manutenção</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                    </CardContent>
                </Card>

                <AnimatePresence mode="wait">
                    {selectedType === 'work' && (
                        <motion.div
                            key="work-fields"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-6 overflow-hidden"
                        >
                            {/* Ganhos */}
                            <div className="space-y-3">
                                <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1">Ganhos Brutos</h3>
                                <Card className="border-white/5 bg-surface">
                                    <CardContent className="p-5 space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Uber</Label>
                                                <Input placeholder="0,00" {...register('uber')} className="bg-surface2 border-white/5 tabular-nums" />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] uppercase font-bold text-muted opacity-80">99 App</Label>
                                                <Input placeholder="0,00" {...register('nine_nine')} className="bg-surface2 border-white/5 tabular-nums" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Outros Ganhos / Particular</Label>
                                            <Input placeholder="0,00" {...register('indriver')} className="bg-surface2 border-white/5 tabular-nums" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Métricas */}
                            <div className="space-y-3">
                                <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1">Métricas do Dia</h3>
                                <Card className="border-white/5 bg-surface">
                                    <CardContent className="p-5 grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted opacity-80">KM Rodado</Label>
                                            <Input type="number" placeholder="0" {...register('km')} className="bg-surface2 border-white/5 tabular-nums" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Horas Lançadas</Label>
                                            <Input type="number" step="0.5" placeholder="0" {...register('hours')} className="bg-surface2 border-white/5 tabular-nums" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Gastos Variáveis */}
                            <div className="space-y-3">
                                <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1">Gastos de Hoje</h3>
                                <Card className="border-white/5 bg-surface">
                                    <CardContent className="p-5 grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Combustível</Label>
                                            <Input placeholder="0,00" {...register('fuel')} className="bg-surface2 border-white/5 tabular-nums" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Alimentação</Label>
                                            <Input placeholder="0,00" {...register('food')} className="bg-surface2 border-white/5 tabular-nums" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </motion.div>
                    )}

                    {selectedType === 'maintenance' && (
                        <motion.div
                            key="maintenance-fields"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-3 overflow-hidden"
                        >
                            <h3 className="text-[10px] font-bold text-muted2 uppercase tracking-widest px-1">Custo de Manutenção</h3>
                            <Card className="border-white/5 bg-surface">
                                <CardContent className="p-5">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] uppercase font-bold text-muted opacity-80">Valor do Serviço</Label>
                                        <Input placeholder="0,00" {...register('maintenance_cost')} className="bg-surface2 border-white/5 tabular-nums" />
                                        <p className="text-[10px] text-muted font-medium mt-1">A manutenção conta como dia não trabalhado, mas registra o custo.</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}

                    {selectedType === 'off' && (
                        <motion.div
                            key="off-fields"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-surface2/30 border border-white/5 rounded-2xl p-8 text-center"
                        >
                            <p className="text-sm text-muted font-medium">Dia de descanso! Aproveite para recarregar as energias.</p>
                            <p className="text-[10px] text-muted2 uppercase font-bold mt-2 tracking-widest">Nenhum custo variável será computado</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="pt-2">
                    <Button
                        type="submit"
                        isLoading={isSubmitting}
                        className="w-full py-6 text-base font-bold shadow-lg shadow-accent/20"
                    >
                        <Save className="mr-2" size={20} />
                        {existingId ? 'Atualizar Registro' : 'Salvar Registro'}
                    </Button>
                </div>
            </form>
        </motion.div>
    );
}
