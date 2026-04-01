import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';

@Component({
  selector: 'app-summary-card',
  standalone: true,
  imports: [CommonModule, CurrencyFormatPipe],
  template: `
    <div class="glass-card p-5 cursor-default transition-all duration-300 hover:shadow-lg" [id]="'card-' + cardId">
      
      <!-- Card Header: Icon + Trend indicator -->
      <div class="flex items-center justify-between mb-3">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
             [style.background]="iconBg"
             aria-hidden="true">
          {{ icon }}
        </div>
        
        <!-- Only show trend if not null/undefined -->
        <div *ngIf="trend !== null && trend !== undefined"
             class="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full transition-colors"
             [class.bg-income-subtle]="trend >= 0"
             [class.text-income]="trend >= 0"
             [class.bg-expense-subtle]="trend < 0"
             [class.text-expense]="trend < 0"
             [attr.aria-label]="trend >= 0 ? 'Positive trend' : 'Negative trend'">
          <span>{{ trend >= 0 ? '&#x2191;' : '&#x2193;' }}</span>
          <span>{{ absValue(trend) }}%</span>
        </div>
      </div>
      
      <!-- Content: Labels and large values -->
      <p class="text-surface-400 text-sm mb-1 font-medium">{{ label }}</p>
      
      <p class="text-2xl font-bold tracking-tight"
         [class.text-income]="colorScheme === 'income'"
         [class.text-expense]="colorScheme === 'expense'">
        {{ value | currencyFormat }}
      </p>
      
      <!-- Optional tiny subtitle description -->
      <p *ngIf="subtitle" class="text-surface-500 text-xs mt-1">{{ subtitle }}</p>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class SummaryCardComponent {
  @Input() cardId = 'summary';
  @Input() icon = '💰';
  @Input() iconBg = 'rgba(59, 130, 246, 0.15)'; // faint blue by default
  @Input() label = 'Total';
  @Input() value = 0;
  
  // Can be null if we don't want to show a trend pill
  @Input() trend: number | null = null;
  @Input() subtitle = '';
  
  // Semantic hints for coloring the big number text
  @Input() colorScheme: 'default' | 'income' | 'expense' = 'default';

  /** Safely return absolute percentage so we don't render "↓ -5%" */
  absValue(n: number): number {
    return Math.abs(n);
  }
}
