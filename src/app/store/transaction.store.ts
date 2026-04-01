import { Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, map, Observable } from 'rxjs';
import {
  Transaction,
  TransactionFilter,
  DEFAULT_FILTER,
  MonthlySummary,
  InsightMetrics,
  CategoryBreakdown,
  CATEGORY_COLORS,
  Category
} from '../models/transaction.model';
import { MockDataService } from '../services/mock-data.service';
import { StorageService } from '../core/services/storage.service';

@Injectable({ providedIn: 'root' })
export class TransactionStore {

  private readonly STORAGE_KEY = 'fd_transactions';

  // --- Internal State ---
  // Using BehaviorSubjects to hold the current source of truth.
  private transactionsSubject: BehaviorSubject<Transaction[]>;
  private filterSubject = new BehaviorSubject<TransactionFilter>({ ...DEFAULT_FILTER });
  private loadingSubject = new BehaviorSubject<boolean>(true);

  // --- Public State Observables ---
  // Exposing as pure observables so components can't accidentally call .next()
  readonly transactions$: Observable<Transaction[]>;
  readonly filter$: Observable<TransactionFilter>;
  readonly loading$: Observable<boolean>;

  // --- Derived Observables ---
  // These auto-calculate whenever their source dependencies change
  readonly filteredTransactions$: Observable<Transaction[]>;
  readonly totalIncome$: Observable<number>;
  readonly totalExpenses$: Observable<number>;
  readonly totalBalance$: Observable<number>;
  
  // Charts & Insights
  readonly monthlySummaries$: Observable<MonthlySummary[]>;
  readonly categoryBreakdown$: Observable<CategoryBreakdown[]>;
  readonly insights$: Observable<InsightMetrics>;

  constructor(
    private mockDataService: MockDataService,
    private storageService: StorageService
  ) {
    // 1. Initialize data from storage or generate mock data if empty
    const saved = this.storageService.get<Transaction[]>(this.STORAGE_KEY);
    const initialData = saved && saved.length > 0 ? saved : this.mockDataService.generateTransactions();
    
    this.transactionsSubject = new BehaviorSubject<Transaction[]>(initialData);

    // 2. Wire up public observables
    this.transactions$ = this.transactionsSubject.asObservable();
    this.filter$ = this.filterSubject.asObservable();
    this.loading$ = this.loadingSubject.asObservable();

    // 3. Auto-save to localStorage whenever transactions change
    this.transactions$.subscribe(txns => {
      this.storageService.set(this.STORAGE_KEY, txns);
    });

    // 4. Setup derived streams using RxJS pure functional operators
    this.filteredTransactions$ = combineLatest([this.transactions$, this.filter$]).pipe(
      map(([transactions, filter]) => this.applyFilter(transactions, filter))
    );

    this.totalIncome$ = this.transactions$.pipe(
      map(txns => txns.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0))
    );

    this.totalExpenses$ = this.transactions$.pipe(
      map(txns => txns.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0))
    );

    this.totalBalance$ = combineLatest([this.totalIncome$, this.totalExpenses$]).pipe(
      map(([income, expenses]) => income - expenses)
    );

    this.monthlySummaries$ = this.transactions$.pipe(
      map(txns => this.computeMonthlySummaries(txns))
    );

    this.categoryBreakdown$ = this.transactions$.pipe(
      map(txns => this.computeCategoryBreakdown(txns))
    );

    this.insights$ = combineLatest([this.transactions$, this.monthlySummaries$]).pipe(
      map(([txns, summaries]) => this.computeInsights(txns, summaries))
    );

    // Give it a tiny fake delay so users see our nice skeleton loaders 
    setTimeout(() => this.loadingSubject.next(false), 600);
  }

  // --- CRUD Operations ---

  addTransaction(txnDef: Omit<Transaction, 'id'>): void {
    // Generate a simple unique ID for local usage
    const id = `txn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newTxn: Transaction = { ...txnDef, id };
    
    const currentList = this.transactionsSubject.value;
    // Prepend so new items show up at the top
    this.transactionsSubject.next([newTxn, ...currentList]);
  }

  updateTransaction(id: string, updates: Partial<Omit<Transaction, 'id'>>): void {
    const currentList = this.transactionsSubject.value;
    const updatedList = currentList.map(t => t.id === id ? { ...t, ...updates } : t);
    
    this.transactionsSubject.next(updatedList);
  }

  deleteTransaction(id: string): void {
    const currentList = this.transactionsSubject.value;
    this.transactionsSubject.next(currentList.filter(t => t.id !== id));
  }

  // --- Filter Controls ---

  setFilter(partial: Partial<TransactionFilter>): void {
    const currentFilter = this.filterSubject.value;
    this.filterSubject.next({ ...currentFilter, ...partial });
  }

  resetFilters(): void {
    this.filterSubject.next({ ...DEFAULT_FILTER });
  }

  // --- Heavy Lifting Helpers (Pure-ish functions) ---

  private applyFilter(transactions: Transaction[], filter: TransactionFilter): Transaction[] {
    let result = [...transactions];

    // Text search against description, category, or amount
    if (filter.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      result = result.filter(t =>
        t.description.toLowerCase().includes(term) ||
        t.category.toLowerCase().includes(term) ||
        t.amount.toString().includes(term)
      );
    }

    if (filter.type !== 'all') {
      result = result.filter(t => t.type === filter.type);
    }

    if (filter.category !== 'all') {
      result = result.filter(t => t.category === filter.category);
    }

    // Sort by either date or amount
    result.sort((a, b) => {
      let comparison = 0;
      if (filter.sortBy === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
      } else {
        comparison = a.amount - b.amount;
      }
      return filter.sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }

  private computeMonthlySummaries(transactions: Transaction[]): MonthlySummary[] {
    // Group transaction totals by YYYY-MM
    const monthMap = new Map<string, { income: number; expenses: number }>();
    const monthLabels = new Map<string, string>();

    for (const txn of transactions) {
      const d = new Date(txn.date);
      const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      
      if (!monthMap.has(key)) {
        monthMap.set(key, { income: 0, expenses: 0 });
        // e.g. "Oct 2023"
        const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        monthLabels.set(key, label);
      }
      
      const entry = monthMap.get(key)!;
      if (txn.type === 'income') {
        entry.income += txn.amount;
      } else {
        entry.expenses += txn.amount;
      }
    }

    const summaries: MonthlySummary[] = [];
    // Sort chronologically
    const sortedKeys = Array.from(monthMap.keys()).sort();

    let runningBalance = 0;
    for (const key of sortedKeys) {
      const entry = monthMap.get(key)!;
      runningBalance += entry.income - entry.expenses;
      
      summaries.push({
        month: key,
        label: monthLabels.get(key)!,
        income: entry.income,
        expenses: entry.expenses,
        balance: runningBalance,
        savings: entry.income - entry.expenses
      });
    }

    return summaries;
  }

  private computeCategoryBreakdown(transactions: Transaction[]): CategoryBreakdown[] {
    const categoryMap = new Map<Category, number>();
    let totalExpenses = 0;

    for (const txn of transactions) {
      if (txn.type === 'expense') {
        categoryMap.set(txn.category, (categoryMap.get(txn.category) || 0) + txn.amount);
        totalExpenses += txn.amount;
      }
    }

    if (totalExpenses === 0) return [];

    return Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: Math.round((amount / totalExpenses) * 100),
        color: CATEGORY_COLORS[category]
      }))
      // Show biggest expense chunks first
      .sort((a, b) => b.amount - a.amount);
  }

  private computeInsights(transactions: Transaction[], summaries: MonthlySummary[]): InsightMetrics {
    // 1. Find Highest spending category
    const catTotals = new Map<Category, number>();
    let allExpenses = 0;
    for (const txn of transactions) {
      if (txn.type === 'expense') {
        catTotals.set(txn.category, (catTotals.get(txn.category) || 0) + txn.amount);
        allExpenses += txn.amount;
      }
    }

    let highestSpendingCategory: InsightMetrics['highestSpendingCategory'] = null;
    let maxCatAmount = 0;
    for (const [category, amount] of catTotals.entries()) {
      if (amount > maxCatAmount) {
        maxCatAmount = amount;
        highestSpendingCategory = { category, amount };
      }
    }

    // 2. Biggest single transaction overall
    const biggestTransaction = transactions.length > 0
      ? transactions.reduce((max, t) => t.amount > max.amount ? t : max, transactions[0])
      : null;

    // 3. Compare with last month
    const len = summaries.length;
    const currentMonthExpenses = len > 0 ? summaries[len - 1].expenses : 0;
    const previousMonthExpenses = len > 1 ? summaries[len - 2].expenses : 0;
    const currentMonthIncome = len > 0 ? summaries[len - 1].income : 0;
    const currentMonthSavings = len > 0 ? summaries[len - 1].savings : 0;

    const expenseChangePercent = previousMonthExpenses > 0
      ? Math.round(((currentMonthExpenses - previousMonthExpenses) / previousMonthExpenses) * 100)
      : 0;

    // 4. Average daily spending
    // Find absolute timespan in days between oldest and newest transaction
    const totalDays = transactions.length > 0
      ? Math.max(1, this.daysBetween(
          new Date(transactions[transactions.length - 1].date),
          new Date(transactions[0].date)
        ))
      : 1;
      
    const avgDailySpending = Math.round(allExpenses / totalDays);

    return {
      highestSpendingCategory,
      expenseChangePercent,
      biggestTransaction,
      monthlySavings: summaries,
      avgDailySpending,
      currentMonthExpenses,
      previousMonthExpenses,
      currentMonthIncome,
      currentMonthSavings
    };
  }

  private daysBetween(d1: Date, d2: Date): number {
    const diff = Math.abs(d2.getTime() - d1.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}
