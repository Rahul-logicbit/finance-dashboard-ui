import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription, debounceTime, distinctUntilChanged } from 'rxjs';

import { TransactionStore } from '../../../../store/transaction.store';
import { ALL_CATEGORIES, Category, TransactionType } from '../../../../models/transaction.model';

@Component({
  selector: 'app-transaction-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="glass-card p-4 mb-4" id="transaction-filters">
      <div class="flex flex-wrap items-center gap-3">
        
        <!-- Search Input with Debounce -->
        <div class="flex-1 min-w-[200px]">
          <input type="text"
                 class="input"
                 placeholder="Search transactions..."
                 [ngModel]="searchTerm"
                 (ngModelChange)="onSearchChange($event)"
                 id="search-input"
                 aria-label="Search items">
        </div>

        <!-- Type Filter (Income vs Expense) -->
        <select class="select"
                [ngModel]="typeFilter"
                (ngModelChange)="onTypeChange($event)"
                id="type-filter"
                aria-label="Filter by type">
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <!-- Category Filter -->
        <select class="select"
                [ngModel]="categoryFilter"
                (ngModelChange)="onCategoryChange($event)"
                id="category-filter"
                aria-label="Filter by category">
          <option value="all">All Categories</option>
          <option *ngFor="let cat of categories" [value]="cat">{{ cat }}</option>
        </select>

        <!-- Sort Ordering -->
        <select class="select"
                [ngModel]="sortValue"
                (ngModelChange)="onSortChange($event)"
                id="sort-filter"
                aria-label="Sort transactions">
          <option value="date-desc">Newest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>

        <!-- Reset Button -->
        <button *ngIf="hasActiveFilters"
                class="btn btn-ghost text-xs transition-colors hover:text-surface-100"
                (click)="resetFilters()"
                id="reset-filters"
                title="Clear all filters">
          ✕ Clear
        </button>
      </div>

      <!-- Active Filter Chips (Visual Feedback) -->
      <div *ngIf="hasActiveFilters" class="flex flex-wrap gap-2 mt-3 p-1">
        
        <span *ngIf="searchTerm" class="filter-chip filter-chip-search animate-fade-in">
          Search: "{{ searchTerm }}"
          <button (click)="clearSearch()" class="ml-1 hover:text-white cursor-pointer" aria-label="Remove search filter">✕</button>
        </span>
        
        <span *ngIf="typeFilter !== 'all'" 
              class="filter-chip animate-fade-in"
              [class.filter-chip-income]="typeFilter === 'income'"
              [class.filter-chip-expense]="typeFilter === 'expense'">
          {{ typeFilter === 'income' ? 'Income' : 'Expense' }}
          <button (click)="clearType()" class="ml-1 hover:text-white cursor-pointer" aria-label="Remove type filter">✕</button>
        </span>
        
        <span *ngIf="categoryFilter !== 'all'" class="filter-chip filter-chip-category animate-fade-in">
          {{ categoryFilter }}
          <button (click)="clearCategory()" class="ml-1 hover:text-white cursor-pointer" aria-label="Remove category filter">✕</button>
        </span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
  `]
})
export class TransactionFiltersComponent implements OnInit, OnDestroy {
  // Use constants so we don't accidentally diverge
  readonly categories = ALL_CATEGORIES;
  
  // Local UI state
  searchTerm = '';
  typeFilter: TransactionType | 'all' = 'all';
  categoryFilter: Category | 'all' = 'all';
  sortValue = 'date-desc';

  // We use a Subject for the search to allow debouncing (so we don't spam the store on every keystroke)
  private readonly searchSubject = new Subject<string>();
  private readonly subscriptions = new Subscription();

  /** Determines if we should show the "Clear" button and active chips area */
  get hasActiveFilters(): boolean {
    return this.searchTerm?.trim() !== '' 
        || this.typeFilter !== 'all' 
        || this.categoryFilter !== 'all';
  }

  constructor(private store: TransactionStore) {}

  ngOnInit(): void {
    // Debounce search input so typing is smooth and filtering is delayed until typing stops
    this.subscriptions.add(
      this.searchSubject.pipe(
        debounceTime(350), 
        distinctUntilChanged()
      ).subscribe(term => {
        this.store.setFilter({ searchTerm: term });
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.searchSubject.next(term);
  }

  onTypeChange(type: TransactionType | 'all'): void {
    this.typeFilter = type;
    this.store.setFilter({ type });
  }

  onCategoryChange(category: string): void {
    this.categoryFilter = category as Category | 'all';
    this.store.setFilter({ category: this.categoryFilter });
  }

  onSortChange(value: string): void {
    this.sortValue = value;
    // value is always formatted like `field-order`, e.g., 'amount-desc'
    const [sortBy, sortOrder] = value.split('-') as ['date' | 'amount', 'asc' | 'desc'];
    this.store.setFilter({ sortBy, sortOrder });
  }

  // --- Quick Clearing Methods ---

  resetFilters(): void {
    this.searchTerm = '';
    this.typeFilter = 'all';
    this.categoryFilter = 'all';
    this.sortValue = 'date-desc';
    
    this.store.resetFilters();
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.store.setFilter({ searchTerm: '' });
  }

  clearType(): void {
    this.typeFilter = 'all';
    this.store.setFilter({ type: 'all' });
  }

  clearCategory(): void {
    this.categoryFilter = 'all';
    this.store.setFilter({ category: 'all' });
  }
}
