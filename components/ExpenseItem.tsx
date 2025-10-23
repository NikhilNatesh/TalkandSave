import React from 'react';
import { Expense } from '../types';
import { categoryIcons, categoryColors, formatCurrency } from '../utils/helpers';
import * as dateFns from 'date-fns';

interface ExpenseItemProps {
  expense: Expense;
}

const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense }) => {
  const Icon = categoryIcons[expense.category];
  const color = categoryColors[expense.category];

  return (
    <li className="flex items-center justify-between p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
      <div className="flex items-center space-x-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: color }}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <p className="font-medium text-gray-900 dark:text-gray-100">{expense.description}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {dateFns.format(new Date(expense.date), 'MMM d, yyyy')}
          </p>
        </div>
      </div>
      <p className="font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(expense.amount)}</p>
    </li>
  );
};

export default ExpenseItem;
