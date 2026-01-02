import {
    Area,
    AreaChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    CartesianGrid
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { formatCurrency } from '../../lib/format/money';

interface ProfitByDayChartProps {
    data: {
        date: string;
        revenue: number;
        profit: number;
    }[];
}

export function ProfitByDayChart({ data }: ProfitByDayChartProps) {
    // Sort data by date
    const sortedData = [...data].sort((a, b) => a.date.localeCompare(b.date));

    // Format dates for display
    const chartData = sortedData.map(item => ({
        ...item,
        dateFormatted: format(parseISO(item.date), 'dd/MM', { locale: ptBR }),
    }));

    return (
        <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2EE59D" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#2EE59D" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
                    <XAxis
                        dataKey="dateFormatted"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#71717A', fontSize: 10 }}
                        minTickGap={20}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#71717A', fontSize: 10 }}
                        tickFormatter={(value) => `R$${value}`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#141416',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            fontSize: '12px'
                        }}
                        itemStyle={{ color: '#F4F4F5' }}
                        formatter={(value: any) => [formatCurrency(Number(value || 0)), 'Lucro']}
                        labelStyle={{ color: '#A1A1AA', marginBottom: '4px' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="profit"
                        stroke="#2EE59D"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#profitGradient)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
