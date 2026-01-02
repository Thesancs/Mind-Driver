import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase/client';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';

const resetSchema = z.object({
    email: z.string().email('Email inválido'),
});

type ResetSchema = z.infer<typeof resetSchema>;

export default function ResetPassword() {
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<ResetSchema>({
        resolver: zodResolver(resetSchema),
    });

    const onSubmit = async (data: ResetSchema) => {
        setLoading(true);
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
                redirectTo: window.location.origin + '/update-password',
            });
            if (error) throw error;
            setSuccess(true);
        } catch (error) {
            console.error(error);
            alert('Erro ao enviar email de recuperação.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
            <Card className="w-full max-w-md border-border">
                <CardHeader className="space-y-1 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-primary/10 rounded-full">
                            <Mail className="w-8 h-8 text-primary" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold">Recuperar Senha</CardTitle>
                    <CardDescription>
                        Receba um link no seu e-mail para redefinir sua senha
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {success ? (
                        <div className="bg-green-500/10 border border-green-500/20 text-green-200 p-4 rounded-lg text-sm text-center">
                            <p className="font-semibold mb-1">Email enviado!</p>
                            <p>Verifique sua caixa de entrada (e spam) para redefinir a senha.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="seu@email.com"
                                    {...register('email')}
                                />
                                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                            </div>

                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? 'Enviando...' : 'Enviar Link'}
                            </Button>
                        </form>
                    )}
                </CardContent>
                <CardFooter className="flex justify-center text-sm text-muted-foreground">
                    <Link to="/login" className="text-primary hover:underline underline-offset-4 font-medium flex items-center gap-2">
                        Voltar para Login
                    </Link>
                </CardFooter>
            </Card>
        </div>
    );
}
