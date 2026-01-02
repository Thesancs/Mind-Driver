import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

interface PageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
    backUrl?: string;
    className?: string;
}

export function PageHeader({ title, description, action, backUrl, className }: PageHeaderProps) {
    return (
        <div className={cn("flex items-center justify-between mb-8", className)}>
            <div className="flex items-center gap-4">
                {backUrl && (
                    <Link
                        to={backUrl}
                        className="p-2 hover:bg-muted rounded-full transition-colors border border-border"
                        title="Voltar"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </Link>
                )}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                    {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
                </div>
            </div>
            {action && <div>{action}</div>}
        </div>
    );
}
