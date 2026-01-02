import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from 'recharts';
import { formatCurrency } from '../../lib/format/money';

interface BreakdownPieChartProps {
    revenue: number;
    workCosts: number;
    otherExpenses: number;
    profit: number;
}

export function BreakdownPieChart({ revenue, workCosts, otherExpenses, profit }: BreakdownPieChartProps) {
    const data = [
        { name: 'Lucro Líquido', value: Math.max(0, profit), color: '#2EE59D' },
        { name: 'Custos Trabalho', value: workCosts, color: '#EF4444' },
        { name: 'Outras Despesas', value: otherExpenses, color: '#F59E0B' },
    ];

    // Simple display for cases with no revenue or if profit is negative (simplified for MVP)
    if (revenue <= 0) {
        return (
            <div className="h-[200px] flex items-center justify-center text-muted2 text-xs italic">
                Sem dados financeiros para gerar gráfico.
            </div>
        );
    }

    return (
        <div className="h-[200px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                        ))}
                    </Pie>
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#141416',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            fontSize: '12px'
                        }}
                        itemStyle={{ color: '#F4F4F5' }}
                        formatter={(value: any) => [formatCurrency(Number(value || 0)), '']}
                    />
                    <Legend
                        verticalAlign="middle"
                        align="right"
                        layout="vertical"
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '11px', color: '#A1A1AA', paddingLeft: '20px' }}
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
