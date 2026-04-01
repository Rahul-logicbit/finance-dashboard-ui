import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

import { TransactionStore } from '../../../../store/transaction.store';
import { RoleStore } from '../../../../store/role.store';
import { Transaction } from '../../../../models/transaction.model';
import { CurrencyFormatPipe } from '../../../../shared/pipes/currency-format.pipe';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-transaction-table',
  standalone: true,
  imports: [CommonModule, CurrencyFormatPipe, EmptyStateComponent, SkeletonLoaderComponent],
  template: `
    <div class="glass-card overflow-hidden" id="transaction-table">
      <!-- Table Header (Hidden on small mobile screens) -->
      <div class="hidden sm:grid grid-cols-12 gap-2 px-5 py-3 text-xs font-semibold text-surface-500 uppercase tracking-wider border-b border-surface-800/50">
        <div class="col-span-2">Date</div>
        <div class="col-span-3 lg:col-span-4">Description</div>
        <div class="col-span-2">Category</div>
        <div class="col-span-2 text-right">Amount</div>
        <div class="col-span-1">Type</div>
        
        <!-- Only show Actions column header if user is Admin -->
        <div class="col-span-2 lg:col-span-1 text-right" *ngIf="isAdmin$ | async">
          Actions
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading">
        <app-skeleton-loader type="table-row" *ngFor="let _ of skeletonRows" />
      </div>

      <!-- Data Rows Container -->
      <div *ngIf="!loading">
        
        <!-- Empty Results -->
        <div *ngIf="transactions.length === 0">
          <app-empty-state
            icon="🔍"
            title="No transactions found"
            message="Try adjusting your filters or add a new transaction manually." />
        </div>

        <!-- Render List -->
        <div *ngFor="let txn of transactions; trackBy: trackById"
             class="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-2 px-5 py-3.5 items-center table-row-hover cursor-default border-b border-surface-800/30 last:border-b-0"
             [style.border-left-color]="txn.type === 'income' ? 'var(--color-income)' : 'var(--color-expense)'">

          <!-- ============================================== -->
          <!-- MOBILE LAYOUT (Stacked rows)                   -->
          <!-- ============================================== -->
          <div class="sm:hidden flex items-center justify-between mb-1">
            <span class="text-sm font-medium">{{ txn.description }}</span>
            <span class="text-sm font-semibold"
                  [class.text-income]="txn.type === 'income'"
                  [class.text-expense]="txn.type === 'expense'">
              {{ txn.type === 'income' ? '+' : '-' }}{{ txn.amount | currencyFormat }}
            </span>
          </div>
          <div class="sm:hidden flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xs text-surface-500">{{ formatDate(txn.date) }}</span>
              <span class="badge text-[10px]"
                    [class.badge-income]="txn.type === 'income'"
                    [class.badge-expense]="txn.type === 'expense'">
                {{ txn.type }}
              </span>
            </div>
            <span class="text-xs text-surface-400">{{ txn.category }}</span>
          </div>

          <!-- ============================================== -->
          <!-- DESKTOP LAYOUT (Grid columns)                  -->
          <!-- ============================================== -->
          <div class="hidden sm:block col-span-2 text-sm text-surface-400">
            {{ formatDate(txn.date) }}
          </div>
          
          <div class="hidden sm:block col-span-3 lg:col-span-4 text-sm font-medium truncate" [title]="txn.description">
            {{ txn.description }}
          </div>
          
          <div class="hidden sm:block col-span-2">
            <span class="text-xs text-surface-400 bg-surface-800/50 px-2 py-0.5 rounded-md">
              {{ txn.category }}
            </span>
          </div>
          
          <div class="hidden sm:block col-span-2 text-right text-sm font-semibold"
               [class.text-income]="txn.type === 'income'"
               [class.text-expense]="txn.type === 'expense'">
            {{ txn.type === 'income' ? '+' : '-' }}{{ txn.amount | currencyFormat }}
          </div>
          
          <div class="hidden sm:block col-span-1">
             <span class="badge"
                  [class.badge-income]="txn.type === 'income'"
                  [class.badge-expense]="txn.type === 'expense'">
              {{ txn.type }}
            </span>
          </div>
          
          <!-- Admin Actions -->
          <div class="hidden sm:flex col-span-2 lg:col-span-1 items-center justify-end gap-1" *ngIf="isAdmin$ | async">
            <button class="w-7 h-7 rounded-lg flex items-center justify-center text-surface-500 hover:text-primary-400 hover:bg-primary-600/10 transition-colors cursor-pointer"
                    (click)="editTransaction.emit(txn)"
                    title="Edit transaction"
                    aria-label="Edit transaction">
              ✏️
            </button>
            <button class="w-7 h-7 rounded-lg flex items-center justify-center text-surface-500 hover:text-expense hover:bg-expense-faint transition-colors cursor-pointer"
                    (click)="confirmDelete(txn)"
                    title="Delete transaction"
                    aria-label="Delete transaction">
              🗑️
            </button>
          </div>
        </div>
      </div>

      <!-- Table Footer Summary -->
      <div *ngIf="!loading && transactions.length > 0"
           class="px-5 py-3 border-t border-surface-800/50 text-xs text-surface-500">
        Showing {{ transactions.length }} transaction{{ transactions.length !== 1 ? 's' : '' }}
      </div>
    </div>

    <!-- 
      Delete Confirmation Modal 
      Rendered conditionally here so we don't have to deal with complex overlay services.
    -->
    <div *ngIf="deletingTransaction"
         class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity"
         id="delete-modal"
         (click)="cancelDelete()">
         
      <!-- Stop clicks inside the modal from bubbling up and closing it -->
      <div class="glass-card p-6 max-w-sm mx-4 fade-in" (click)="$event.stopPropagation()" role="dialog" aria-modal="true">
        <h3 class="text-lg font-semibold mb-2">Delete Transaction?</h3>
        
        <p class="text-surface-400 text-sm mb-4">
          Are you sure you want to delete <strong class="text-surface-200">"{{ deletingTransaction.description }}"</strong>?
          This action cannot be undone.
        </p>
        
        <div class="flex gap-3 justify-end mt-6">
          <button class="btn btn-ghost" (click)="cancelDelete()">Cancel</button>
          <button class="btn btn-danger" (click)="doDelete()">Yes, Delete</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    
    /* Adds a sleek colored left border indicator on hover */
    .table-row-hover:hover {
      border-left-width: 3px;
      border-left-style: solid;
    }
  `]
})
export class TransactionTableComponent implements OnInit, OnDestroy {
  // Bubbles edit intent up to the parent page component who owns the form modal
  @Output() editTransaction = new EventEmitter<Transaction>();

  transactions: Transaction[] = [];
  loading = true;
  skeletonRows = [1, 2, 3, 4, 5];
  
  // Local state for the confirmation dialog
  deletingTransaction: Transaction | null = null;
  
  // Observable consumed directly by template to conditionally render action buttons
  readonly isAdmin$: Observable<boolean>;

  private subscriptions = new Subscription();

  constructor(
    private store: TransactionStore,
    private roleStore: RoleStore,
    private toast: ToastService
  ) {
    this.isAdmin$ = this.roleStore.isAdmin$;
  }

  ngOnInit(): void {
    // Collect component subscriptions for easy cleanup
    this.subscriptions.add(
      this.store.filteredTransactions$.subscribe(txns => {
        this.transactions = txns;
      })
    );
    
    this.subscriptions.add(
      this.store.loading$.subscribe(isLoading => {
        this.loading = isLoading;
      })
    );
  }

  ngOnDestroy(): void {
    // Prevent memory leaks when component is destroyed
    this.subscriptions.unsubscribe();
  }

  /** Performance optimization for ngFor */
  trackById(_: number, txn: Transaction): string {
    return txn.id;
  }

  /** Nice standard display format (e.g. 15 Oct 2023) */
  formatDate(dateStr: string): string {
    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  confirmDelete(txn: Transaction): void {
    this.deletingTransaction = txn;
  }

  cancelDelete(): void {
    this.deletingTransaction = null;
  }

  doDelete(): void {
    if (!this.deletingTransaction) return;
    
    this.store.deleteTransaction(this.deletingTransaction.id);
    this.toast.success('Transaction deleted happily.');
    
    this.deletingTransaction = null;
  }
}
