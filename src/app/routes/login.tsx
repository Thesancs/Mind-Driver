import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../components/ui/card';
import { Label } from '../../components/ui/label';

const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type LoginSchema = z.infer<typeof loginSchema>;

export default function Login() {
    const { signIn, loading, user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginSchema>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginSchema) => {
        try {
            await signIn(data.email, data.password);
        } catch (error) {
            console.error(error);
            alert('Erro ao fazer login. Verifique suas credenciais.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-bg antialiased">
            <Card className="w-full max-w-md border-white/5 bg-surface shadow-2xl shadow-black/50">
                <CardHeader className="space-y-4 text-center">
                    <div className="flex justify-center">
                        <div className="p-4 bg-accentBg rounded-3xl border border-accent/10">
                            <ShieldCheck className="w-10 h-10 text-accent" />
                        </div>
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold tracking-tight">Bem-vindo de volta</CardTitle>
                        <CardDescription className="text-muted mt-1">
                            Acesse sua conta para gerenciar seus ganhos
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
                            <div className="flex items-center justify-between px-1">
                                <Label htmlFor="password" className="text-muted2 font-semibold uppercase text-[10px] tracking-widest">Senha</Label>
                                <Link to="/reset-password" intrinsic-title="Esqueci minha senha" className="text-[10px] font-bold text-accent hover:underline uppercase tracking-wider">
                                    Esqueci?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="******"
                                className="bg-surface2"
                                {...register('password')}
                            />
                            {errors.password && <p className="text-[11px] text-danger font-medium pl-1">{errors.password.message}</p>}
                        </div>

                        <Button type="submit" className="w-full h-12 text-base font-bold" isLoading={loading}>
                            Entrar agora
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4 text-center pb-8">
                    <div className="relative w-full">
                        <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5"></span></div>
                        <div className="relative flex justify-center text-[10px] uppercase font-bold"><span className="bg-surface px-2 text-muted2 tracking-widest">Ou</span></div>
                    </div>
                    <p className="text-sm text-muted">
                        Novo por aqui?{' '}
                        <Link to="/signup" className="text-accent hover:underline font-bold transition-colors">
                            Criar conta grátis
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
