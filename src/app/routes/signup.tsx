import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';

const signupSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
    confirmPassword: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
}).refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
});

type SignupSchema = z.infer<typeof signupSchema>;

export default function Signup() {
    const { signUp, loading, user } = useAuth();
    const [isSuccess, setIsSuccess] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    const { register, handleSubmit, formState: { errors } } = useForm<SignupSchema>({
        resolver: zodResolver(signupSchema),
    });

    const onSubmit = async (data: SignupSchema) => {
        try {
            await signUp(data.email, data.password);
            setIsSuccess(true);
        } catch (error: any) {
            console.error(error);
            alert(error.message || 'Erro ao criar conta. Tente novamente.');
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-bg antialiased">
                <Card className="w-full max-w-md border-white/5 bg-surface shadow-2xl shadow-black/50 overflow-hidden">
                    <div className="h-1.5 w-full bg-emerald-500"></div>
                    <CardHeader className="space-y-4 text-center pt-10">
                        <div className="flex justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full"></div>
                                <div className="p-5 bg-emerald-500/10 rounded-full border border-emerald-500/20 relative">
                                    <Mail className="w-12 h-12 text-emerald-400" />
                                    <div className="absolute -top-1 -right-1 bg-emerald-500 p-1 rounded-full border-2 border-surface">
                                        <CheckCircle2 className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <CardTitle className="text-2xl font-bold tracking-tight">Verifique seu e-mail</CardTitle>
                            <CardDescription className="text-muted text-base">
                                Enviamos um link de confirmação para sua caixa de entrada.
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="text-center px-8 pb-4">
                        <p className="text-sm text-muted2 leading-relaxed">
                            Por segurança, você precisa confirmar seu e-mail para ativar sua conta no <span className="text-textPrimary font-bold">Mind Driver</span>.
                        </p>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 pb-10 px-8">
                        <Button
                            variant="outline"
                            className="w-full border-white/5 hover:bg-white/5 font-bold"
                            onClick={() => setIsSuccess(false)}
                        >
                            Voltar para o cadastro
                        </Button>
                        <Link to="/login" className="text-sm text-accent hover:underline font-bold">
                            Já confirmou? Faça login
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-bg antialiased">
            <Card className="w-full max-w-md border-white/5 bg-surface shadow-2xl shadow-black/50 overflow-hidden">
                <div className="h-1.5 w-full bg-accent"></div>
                <CardHeader className="space-y-4 text-center pt-8">
                    <div className="flex justify-center pb-2">
                        <img src="/icons/mind_driver_logo.svg" alt="Mind Driver" className="h-20 w-auto object-contain" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold tracking-tight">Comece agora</CardTitle>
                        <CardDescription className="text-muted mt-1">
                            Crie sua conta e tome o controle da sua rotina
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-muted2 font-semibold uppercase text-[10px] tracking-widest pl-1">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="seu@email.com"
                                className="bg-surface2"
                                {...register('email')}
                            />
                            {errors.email && <p className="text-[11px] text-danger font-medium pl-1">{errors.email.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-muted2 font-semibold uppercase text-[10px] tracking-widest pl-1">Senha</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="******"
                                className="bg-surface2"
                                {...register('password')}
                            />
                            {errors.password && <p className="text-[11px] text-danger font-medium pl-1">{errors.password.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="text-muted2 font-semibold uppercase text-[10px] tracking-widest pl-1">Confirmar Senha</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="******"
                                className="bg-surface2"
                                {...register('confirmPassword')}
                            />
                            {errors.confirmPassword && <p className="text-[11px] text-danger font-medium pl-1">{errors.confirmPassword.message}</p>}
                        </div>

                        <Button type="submit" className="w-full h-12 text-base font-bold mt-2" isLoading={loading}>
                            Criar minha conta
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center text-sm text-muted pb-8 italic">
                    <p>
                        Já faz parte do Mind Driver?{' '}
                        <Link to="/login" className="text-accent hover:underline font-bold not-italic">
                            Entrar
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
