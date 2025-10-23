// FIX: Replaced JSX with React.createElement to support icons in a .ts file.
import React from 'react';
import { Expense, FilterPeriod, Category } from '../types';
// FIX: Changed date-fns import to namespace to resolve module export errors.
import * as dateFns from 'date-fns';

export const getFilteredExpenses = (
  expenses: Expense[],
  period: FilterPeriod
): Expense[] => {
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case FilterPeriod.Today:
      startDate = dateFns.startOfDay(now);
      break;
    case FilterPeriod.Week:
      startDate = dateFns.startOfWeek(now, { weekStartsOn: 1 }); // Monday
      break;
    case FilterPeriod.Month:
      startDate = dateFns.startOfMonth(now);
      break;
    default:
      return expenses;
  }

  return expenses
    .filter((expense) => dateFns.isAfter(new Date(expense.date), startDate))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const categoryColors: { [key in Category]: string } = {
  [Category.Food]: '#34D399', // Emerald 400
  [Category.Travel]: '#60A5FA', // Blue 400
  [Category.Shopping]: '#F472B6', // Pink 400
  [Category.Entertainment]: '#A78BFA', // Violet 400
  [Category.Utilities]: '#FBBF24', // Amber 400
  [Category.Health]: '#FB7185', // Rose 400
  [Category.Other]: '#9CA3AF', // Gray 400
};

const svgProps = (className?: string) => ({
  className,
  xmlns: "http://www.w3.org/2000/svg",
  fill: "none",
  viewBox: "0 0 24 24",
  strokeWidth: 1.5,
  stroke: "currentColor"
});

const pathProps = (d: string) => ({
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  d,
});

export const categoryIcons: { [key in Category]: React.ComponentType<{ className?: string }> } = {
  [Category.Food]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.343 1.087-.835l.383-1.437M7.5 14.25L5.106 5.165A2.25 2.25 0 017.22 2.625h9.56a2.25 2.25 0 012.114 2.54l-2.39 9.09M7.5 14.25a3 3 0 00-3 3h15.75m-15.75 0h3v-3"))),
  [Category.Travel]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"))),
  [Category.Shopping]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.658-.463 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"))),
  [Category.Entertainment]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z"))),
  [Category.Utilities]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.311a15.045 15.045 0 01-7.5 0C4.508 19.64 2.25 12.174 2.25 8.25c0-1.106.894-2 2-2h15c1.106 0 2 .894 2 2 0 3.924-2.258 11.39-6.75 12.79z"))),
  [Category.Health]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"))),
  [Category.Other]: ({ className }) => React.createElement('svg', svgProps(className), React.createElement('path', pathProps("M9.594 3.94c.09-.542.56-1.008 1.11-1.008h2.592c.55 0 1.02.466 1.11 1.008l.093.558a1.875 1.875 0 001.945 1.505l.558-.094c.554-.09.99.29 1.11.843l.093.558c.11.554-.29.99-.843 1.11l-.558.093a1.875 1.875 0 00-1.505 1.945l.094.558c.09.554-.29.99-.843 1.11l-.558.093a1.875 1.875 0 00-1.945-1.505l-.558.094c-.554.09-.99-.29-1.11-.843l-.093-.558a1.875 1.875 0 00-1.505-1.945l-.558-.093c-.554-.09-.99.29-1.11.843l-.093.558a1.875 1.875 0 001.505 1.945l.558.093c.554.09.99-.29 1.11-.843l.093-.558c.11-.554.29-1.11.843-1.11h.093c.554 0 1.11.29 1.11.843l.093.558a1.875 1.875 0 001.945 1.505l.558-.093c.554-.09.99.29 1.11.843l.093.558a1.875 1.875 0 001.505 1.945l.558.093c.554.09.99-.29 1.11-.843l.093-.558c.11-.554-.29-.99-.843-1.11l-.558-.093a1.875 1.875 0 00-1.505-1.945l.094-.558c.09-.554.29-1.11.843-1.11h.093c.554 0 1.11-.29 1.11-.843l-.093-.558a1.875 1.875 0 00-1.945-1.505l-.558.093c-.554.09-.99-.29-1.11.843l-.093.558zM12 15.75a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z"))),
};
