export function formatNumber(value: number, decimals: number = 2): string {
    if (isNaN(value) || value === null || value === undefined) return '—';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: decimals }).format(value);
}
