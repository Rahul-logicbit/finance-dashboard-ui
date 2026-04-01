// File: src/app/models/transaction.model.ts

export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Salary'
  | 'Freelance'
  | 'Investments'
  | 'Refunds'
  | 'Rent'
  | 'Groceries'
  | 'Utilities'
  | 'Entertainment'
  | 'Transport'
  | 'Healthcare'
  | 'Shopping'
  | 'Dining';

export const INCOME_CATEGORIES: Category[] = ['Salary', 'Freelance', 'Investments', 'Refunds'];
export const EXPENSE_CATEGORIES: Category[] = ['Rent', 'Groceries', 'Utilities', 'Entertainment', 'Transport', 'Healthcare', 'Shopping', 'Dining'];
export const ALL_CATEGORIES: Category[] = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export interface Transaction {
  id: string;
  date: string; // ISO date string
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
}

export interface TransactionFilter {
  searchTerm: string;
  type: TransactionType | 'all';
  category: Category | 'all';
  sortBy: 'date' | 'amount';
  sortOrder: 'asc' | 'desc';
}

export interface MonthlySummary {
  month: string; // 'YYYY-MM'
  label: string; // 'Nov 2025'
  income: number;
  expenses: number;
  balance: number;
  savings: number;
}

export interface InsightMetrics {
  highestSpendingCategory: { category: Category; amount: number } | null;
  expenseChangePercent: number;
  biggestTransaction: Transaction | null;
  monthlySavings: MonthlySummary[];
  avgDailySpending: number;
  currentMonthExpenses: number;
  previousMonthExpenses: number;
  currentMonthIncome: number;
  currentMonthSavings: number;
}

export interface CategoryBreakdown {
  category: Category;
  amount: number;
  percentage: number;
  color: string;
}

export const DEFAULT_FILTER: TransactionFilter = {
  searchTerm: '',
  type: 'all',
  category: 'all',
  sortBy: 'date',
  sortOrder: 'desc'
};

export const CATEGORY_COLORS: Record<Category, string> = {
  Salary: '#10b981',
  Freelance: '#34d399',
  Investments: '#6ee7b7',
  Refunds: '#a7f3d0',
  Rent: '#ef4444',
  Groceries: '#f97316',
  Utilities: '#eab308',
  Entertainment: '#a855f7',
  Transport: '#3b82f6',
  Healthcare: '#ec4899',
  Shopping: '#f43f5e',
  Dining: '#f59e0b'
};
