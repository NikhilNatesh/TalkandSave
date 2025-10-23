import React from 'react';
import { Expense, FilterPeriod } from '../types';
import { getFilteredExpenses, formatCurrency } from '../utils/helpers';
import ExpenseItem from './ExpenseItem';
import CategoryPieChart from './CategoryPieChart';

interface DashboardProps {
  expenses: Expense[];
  insight: string;
}

const Dashboard: React.FC<DashboardProps> = ({ expenses, insight }) => {
  const [filter, setFilter] = React.useState<FilterPeriod>(FilterPeriod.Month);
  const filteredExpenses = getFilteredExpenses(expenses, filter);
  const total = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      {/* Insight Card */}
      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Smart Insight</h2>
        <p className="text-gray-600 dark:text-gray-400">{insight || 'Loading insight...'}</p>
      </div>

      {/* Filters and Summary */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          {Object.values(FilterPeriod).map((period) => (
            <button
              key={period}
              onClick={() => setFilter(period)}
              className={`px-3 py-1 text-sm font-medium rounded-full mr-2 transition-colors ${
                filter === period
                  ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
        <div className="text-right">
            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Spent ({filter})</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(total)}</p>
        </div>
      </div>
      
      {/* Chart */}
      <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-lg">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Spending by Category</h2>
        <CategoryPieChart expenses={filteredExpenses} />
      </div>

      {/* Expense List */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Recent Expenses</h2>
        {filteredExpenses.length > 0 ? (
          <ul className="space-y-2">
            {filteredExpenses.map((expense) => (
              <ExpenseItem key={expense.id} expense={expense} />
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <p className="text-gray-500 dark:text-gray-400">No expenses logged for this period.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
