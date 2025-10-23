
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Expense, Category } from '../types';
import { categoryColors, formatCurrency } from '../utils/helpers';

interface ChartData {
  name: Category;
  value: number;
}

interface CategoryPieChartProps {
  expenses: Expense[];
}

const CategoryPieChart: React.FC<CategoryPieChartProps> = ({ expenses }) => {
  const data: ChartData[] = Object.values(Category).map(category => ({
    name: category,
    value: expenses
      .filter(e => e.category === category)
      .reduce((acc, curr) => acc + curr.amount, 0),
  })).filter(item => item.value > 0);

  if (data.length === 0) {
    return (
        <div className="flex items-center justify-center h-64 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <p className="text-gray-500 dark:text-gray-400">No expense data for this period.</p>
        </div>
    );
  }

  return (
    <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={categoryColors[entry.name]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    </div>
  );
};

export default CategoryPieChart;
