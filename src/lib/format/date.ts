import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatDate(date: string | Date, pattern: string = 'dd/MM/yyyy'): string {
    if (!date) return '—';
    return format(new Date(date), pattern, { locale: ptBR });
}
