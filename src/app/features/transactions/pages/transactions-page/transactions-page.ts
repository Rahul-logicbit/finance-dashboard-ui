import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

import { HeaderComponent } from '../../../../layout/header/header';
import { TransactionFiltersComponent } from '../../components/transaction-filters/transaction-filters';
import { TransactionTableComponent } from '../../components/transaction-table/transaction-table';
import { TransactionFormComponent, TransactionFormData } from '../../components/transaction-form/transaction-form';
import { TransactionStore } from '../../../../store/transaction.store';
import { RoleStore } from '../../../../store/role.store';
import { Transaction } from '../../../../models/transaction.model';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-transactions-page',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    TransactionFiltersComponent,
    TransactionTableComponent,
    TransactionFormComponent
  ],
  template: `
    <app-header title="Transactions" subtitle="Manage and track all your financial history">
    </app-header>

    <!-- Top Action Bar (Admin Only) -->
    <div *ngIf="isAdmin$ | async" class="flex justify-end mb-4 fade-in">
      <button class="btn btn-primary shadow-sm hover:shadow-md transition-shadow" 
              (click)="openAddForm()" 
              id="add-transaction-btn"
              aria-label="Add a new transaction manually">
        ➕ New Transaction
      </button>
    </div>

    <!-- Active Filters -->
    <app-transaction-filters />

    <!-- Data Table -->
    <app-transaction-table (editTransaction)="openEditForm($event)" />

    <!-- Bottom Actions -->
    <div class="flex justify-end mt-4">
      <button class="btn btn-ghost text-xs transition-colors hover:text-primary-400" 
              (click)="exportCSV()" 
              id="export-csv-btn"
              title="Download currently filtered transactions as CSV file">
        📥 Export CSV
      </button>
    </div>

    <!-- Transaction Form Overlay -->
    <app-transaction-form
      *ngIf="showForm"
      [editingTransaction]="editingTransaction"
      (close)="closeForm()"
      (save)="onSave($event)" />
  `,
  styles: [`:host { display: block; }`]
})
export class TransactionsPageComponent implements OnDestroy {
  // Modal state
  showForm = false;
  editingTransaction: Transaction | null = null;
  
  // Public observable for UI role gates
  readonly isAdmin$: Observable<boolean>;
  
  private subscriptions = new Subscription();

  constructor(
    private store: TransactionStore,
    private roleStore: RoleStore,
    private toast: ToastService
  ) {
    this.isAdmin$ = this.roleStore.isAdmin$;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // --- Modal Management ---

  openAddForm(): void {
    this.editingTransaction = null;
    this.showForm = true;
  }

  openEditForm(txn: Transaction): void {
    this.editingTransaction = txn;
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingTransaction = null;
  }

  // --- Store Operations ---

  onSave(data: TransactionFormData): void {
    if (this.editingTransaction) {
      this.store.updateTransaction(this.editingTransaction.id, data);
      this.toast.success('Transaction cleanly updated.');
    } else {
      this.store.addTransaction(data);
      this.toast.success('New transaction recorded.');
    }
    
    // Auto-close modal after successful save
    this.closeForm();
  }

  // --- Exports ---

  exportCSV(): void {
    // Generate CSV only on current active filtered transactions
    this.subscriptions.add(
      this.store.filteredTransactions$.subscribe(txns => {
        
        if (!txns || txns.length === 0) {
          this.toast.info('There are no transactions matching your filters to export.');
          return;
        }

        // CSV Structure
        const headers = ['Date', 'Description', 'Amount', 'Type', 'Category'];
        const rows = txns.map(t => [
          t.date,
          `"${t.description.replace(/"/g, '""')}"`, // Escape quotes safely
          t.type === 'expense' ? -t.amount : t.amount, // Represent natively
          t.type,
          t.category
        ]);

        const csvString = [
          headers.join(','), 
          ...rows.map(row => row.join(','))
        ].join('\n');
        
        // Browser download sequence utilizing memory blob URLs
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        
        a.href = url;
        a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        
        // Programmatic click triggered
        a.click();
        
        // Garbage collect immediately to prevent memory leak
        URL.revokeObjectURL(url);
        
        // UI Feedback
        this.toast.success('CSV Downloaded!');
      })
    );
  }
}
