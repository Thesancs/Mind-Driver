import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { Card, CardContent } from '../../components/ui/card';
import { AnimatedNumber } from '../ui/AnimatedNumber';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
    label: string;
    value: string;
    numericValue?: number;
    formatter?: (val: number) => string;
    subValue?: string;
    trend?: 'up' | 'down' | 'neutral';
    color?: 'primary' | 'secondary' | 'danger' | 'warning';
    comparison?: {
        value: number; // percentage
        label: string;
    };
    icon?: LucideIcon;
    delay?: number;
}

export function MetricCard({
    label,
    value,
    numericValue,
    formatter,
    subValue,
    comparison,
    color = 'primary',
    icon: Icon,
    delay = 0
}: MetricCardProps) {
    const colorStyles = {
        primary: 'text-accent',
        secondary: 'text-emerald-400',
        danger: 'text-danger',
        warning: 'text-warning',
    };

    const isPositive = comparison && comparison.value >= 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            <Card className="relative overflow-hidden group border-white/5 bg-surface h-full">
                <CardContent className="p-4 flex flex-col justify-between h-32 relative z-10">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        {Icon && <Icon size={56} className="text-textPrimary" />}
                    </div>

                    <div className="z-10 flex justify-between items-start">
                        <span className="text-muted2 text-[10px] font-bold uppercase tracking-[0.15em] shrink-0">{label}</span>
                        {comparison && (
                            <div className={cn(
                                "flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold border",
                                isPositive
                                    ? "text-emerald-400 border-emerald-400/20 bg-emerald-400/5"
                                    : "text-danger border-danger/20 bg-danger/5"
                            )}>
                                {isPositive ? '+' : ''}{comparison.value.toFixed(0)}%
                            </div>
                        )}
                    </div>

                    <div className="z-10 mt-auto">
                        <h3 className={cn("text-2xl font-bold tracking-tight tabular-nums", colorStyles[color])}>
                            {numericValue !== undefined ? (
                                <AnimatedNumber value={numericValue} formatter={formatter} />
                            ) : (
                                value
                            )}
                        </h3>
                        {subValue && (
                            <p className="text-[10px] text-muted font-medium mt-0.5 opacity-80">
                                {subValue}
                            </p>
                        )}
                    </div>
                </CardContent>

                {/* Subtle outer glow on hover */}
                <div className={cn(
                    "absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none",
                    color === 'primary' ? 'bg-accent' :
                        color === 'secondary' ? 'bg-emerald-400' :
                            color === 'danger' ? 'bg-danger' : 'bg-warning'
                )} />
            </Card>
        </motion.div>
    );
}
