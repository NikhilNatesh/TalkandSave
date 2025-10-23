
export enum Category {
  Food = 'Food',
  Travel = 'Travel',
  Shopping = 'Shopping',
  Entertainment = 'Entertainment',
  Utilities = 'Utilities',
  Health = 'Health',
  Other = 'Other',
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string; // ISO string
}

export enum FilterPeriod {
  Today = 'Today',
  Week = 'This Week',
  Month = 'This Month',
}

export type Theme = 'light' | 'dark';
