import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  Transaction, 
  TransactionType, 
  Category, 
  INCOME_CATEGORIES, 
  EXPENSE_CATEGORIES 
} from '../../../../models/transaction.model';

export interface TransactionFormData {
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
}

@Component({
  selector: 'app-transaction-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Modal Backdrop -->
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity"
         id="transaction-form-modal"
         (click)="close.emit()"
         aria-modal="true" role="dialog">

      <!-- Form Box -->
      <div class="glass-card p-6 w-full max-w-md mx-4 fade-in shadow-2xl border border-surface-700/50" 
           (click)="$event.stopPropagation()">
           
        <!-- Header -->
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-xl font-bold text-surface-50 tracking-tight">
            {{ editingTransaction ? 'Edit Transaction' : 'New Transaction' }}
          </h2>
          <button class="w-8 h-8 rounded-lg flex items-center justify-center text-surface-500 hover:text-surface-100 hover:bg-surface-800 transition-colors cursor-pointer"
                  (click)="close.emit()"
                  aria-label="Close modal">
            ✕
          </button>
        </div>

        <form (ngSubmit)="onSubmit()" class="space-y-4">
          
          <!-- Income vs Expense Toggle -->
          <div>
            <label class="text-xs text-surface-500 uppercase tracking-wider mb-1.5 block font-semibold">Type</label>
            <div class="grid grid-cols-2 gap-2">
              <button type="button"
                      class="py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm hover:shadow-md"
                      [class.bg-income]="formData.type === 'income'"
                      [class.text-white]="formData.type === 'income'"
                      [class.bg-surface-800]="formData.type !== 'income'"
                      [class.text-surface-400]="formData.type !== 'income'"
                      (click)="setType('income')">
                📈 Income
              </button>
              <button type="button"
                      class="py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm hover:shadow-md"
                      [class.bg-expense]="formData.type === 'expense'"
                      [class.text-white]="formData.type === 'expense'"
                      [class.bg-surface-800]="formData.type !== 'expense'"
                      [class.text-surface-400]="formData.type !== 'expense'"
                      (click)="setType('expense')">
                📉 Expense
              </button>
            </div>
          </div>

          <!-- Description Input -->
          <div>
            <label class="text-xs text-surface-500 uppercase tracking-wider mb-1.5 block font-semibold">Description</label>
            <input type="text"
                   class="input"
                   placeholder="e.g., Monthly Salary or Groceries"
                   [(ngModel)]="formData.description"
                   name="description"
                   required
                   autocomplete="off"
                   id="form-description">
          </div>

          <!-- Amount Box -->
          <div>
            <label class="text-xs text-surface-500 uppercase tracking-wider mb-1.5 block font-semibold">Amount (₹)</label>
            <input type="number"
                   class="input font-medium"
                   placeholder="0"
                   [(ngModel)]="formData.amount"
                   name="amount"
                   required
                   min="1"
                   step="any"
                   id="form-amount">
          </div>

          <!-- Category Selection (Dynamic based on Type) -->
          <div>
            <label class="text-xs text-surface-500 uppercase tracking-wider mb-1.5 block font-semibold">Category</label>
            <select class="select w-full"
                    [(ngModel)]="formData.category"
                    name="category"
                    required
                    id="form-category">
              <option value="" disabled>Select a category</option>
              <option *ngFor="let cat of availableCategories" [value]="cat">{{ cat }}</option>
            </select>
          </div>

          <!-- Date Picker -->
          <div>
            <label class="text-xs text-surface-500 uppercase tracking-wider mb-1.5 block font-semibold">Date</label>
            <input type="date"
                   class="input"
                   [(ngModel)]="formData.date"
                   name="date"
                   required
                   id="form-date">
          </div>

          <!-- Footer Actions -->
          <div class="flex gap-3 pt-4 border-t border-surface-800/50 mt-6">
            <button type="button" class="btn btn-ghost flex-1 py-2.5" (click)="close.emit()">
              Cancel
            </button>
            <button type="submit"
                    class="btn btn-primary flex-1 py-2.5"
                    [disabled]="!isValid()"
                    [class.opacity-50]="!isValid()"
                    id="form-submit">
              {{ editingTransaction ? 'Update' : 'Save' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class TransactionFormComponent implements OnChanges {
  // If provided, we are in "Edit" mode. Otherwise, "Add" mode.
  @Input() editingTransaction: Transaction | null = null;
  
  // Emits when user wishes to close the modal without saving
  @Output() close = new EventEmitter<void>();
  
  // Emits the validated form data to parent so parent can direct the store
  @Output() save = new EventEmitter<TransactionFormData>();

  // Default initial form state
  formData: TransactionFormData = {
    date: new Date().toISOString().split('T')[0], // yyyy-mm-dd
    description: '',
    amount: 100, // Pre-fill with a reasonable non-zero amount
    type: 'expense',
    category: 'Shopping' // Safe default
  };

  /** Dynamically populates the dropdown so users can't pick income categories for expenses */
  get availableCategories(): Category[] {
    return this.formData.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Populate form data if we entered edit mode
    if (changes['editingTransaction'] && this.editingTransaction) {
      this.formData = {
        date: this.editingTransaction.date,
        description: this.editingTransaction.description,
        amount: this.editingTransaction.amount,
        type: this.editingTransaction.type,
        category: this.editingTransaction.category
      };
    }
  }

  /** Switches mode and guarantees that the selected category is valid for the new type */
  setType(type: TransactionType): void {
    if (this.formData.type === type) return; // No change
    
    this.formData.type = type;
    
    const validCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    
    // Auto-select the first valid category if current one mismatches the type
    if (!validCategories.includes(this.formData.category)) {
      this.formData.category = validCategories[0];
    }
  }

  /** Basic validation logic requiring all fields to have distinct real values */
  isValid(): boolean {
    return !!(
      this.formData.description.trim() &&
      this.formData.amount > 0 &&
      this.formData.category &&
      this.formData.date
    );
  }

  onSubmit(): void {
    if (this.isValid()) {
      // Clean up whitespace locally before emitting
      const cleanedPackage = {
        ...this.formData,
        description: this.formData.description.trim()
      };
      
      this.save.emit(cleanedPackage);
    }
  }
}
