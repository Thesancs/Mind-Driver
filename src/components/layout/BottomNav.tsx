import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Receipt, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
    { path: '/dashboard', label: 'Início', icon: LayoutDashboard },
    { path: '/entry', label: 'Lançar', icon: PlusCircle },
    { path: '/expenses', label: 'Gastos', icon: Receipt },
    { path: '/settings', label: 'Ajustes', icon: Settings },
];

export function BottomNav() {
    const location = useLocation();

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-surface/98 border-t border-white/5 backdrop-blur-xl pb-safe z-50">
            <div className="flex justify-around items-center h-16 max-w-md mx-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "relative flex flex-col items-center justify-center gap-1 w-full h-full transition-all duration-200 ease-out active:scale-[0.90]",
                                isActive ? "text-accent" : "text-muted hover:text-white"
                            )}
                        >
                            <Icon
                                size={22}
                                strokeWidth={isActive ? 2.5 : 2}
                                className={cn("transition-all", isActive ? "drop-shadow-[0_0_8px_rgba(46,229,157,0.3)]" : "opacity-70")}
                            />
                            <span className={cn(
                                "text-[11px] font-bold tracking-tight transition-colors",
                                isActive ? "text-accent" : "text-muted"
                            )}>
                                {item.label}
                            </span>
                            {isActive && (
                                <div className="absolute -top-1 w-8 h-[2px] bg-accent rounded-full animate-in fade-in zoom-in duration-300" />
                            )}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
