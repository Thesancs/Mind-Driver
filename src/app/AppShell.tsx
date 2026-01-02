import { useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { TopBar } from '../components/layout/TopBar';
import { BottomNav } from '../components/layout/BottomNav';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase/client';

export function AppShell() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        if (!user) return;

        async function checkSettings() {
            try {
                const { data, error } = await supabase
                    .from('settings')
                    .select('user_id')
                    .eq('user_id', user!.id)
                    .maybeSingle();

                if (error) {
                    console.error("Error checking settings:", error);
                }

                if (!data && location.pathname !== '/onboarding') {
                    navigate('/onboarding', { replace: true });
                }
            } catch (err) {
                console.error("Auth check failed:", err);
            } finally {
                setIsChecking(false);
            }
        }

        checkSettings();
    }, [user, navigate, location.pathname]);

    if (isChecking) {
        return (
            <div className="min-h-screen bg-bg flex items-center justify-center">
                <Loader2 className="animate-spin text-accent" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-bg text-textPrimary font-sans pb-20 antialiased">
            <TopBar />
            <main className="flex-1 p-4 max-w-lg mx-auto w-full overflow-y-auto">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        <Outlet />
                    </motion.div>
                </AnimatePresence>
            </main>
            <BottomNav />
        </div>
    );
}
