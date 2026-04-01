// File: src/app/features/insights/components/insight-card/insight-card.ts

import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-insight-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="glass-card p-5 cursor-default" [id]="'insight-' + insightId">
      <div class="text-2xl mb-3">{{ icon }}</div>
      <p class="text-xs text-surface-500 uppercase tracking-wider mb-1">{{ label }}</p>
      <p class="text-xl font-bold mb-1"
         [class.text-income]="valueColor === 'income'"
         [class.text-expense]="valueColor === 'expense'"
         [class.text-primary-400]="valueColor === 'primary'">
        {{ value }}
      </p>
      <div class="flex items-center gap-1.5 mt-2" *ngIf="subtitle">
        <span *ngIf="trend !== null"
              class="text-xs font-semibold"
              [class.text-income]="isTrendPositive()"
              [class.text-expense]="!isTrendPositive()">
          {{ getTrendArrow() }} {{ absValue(trend!) }}%
        </span>
        <span class="text-xs text-surface-500">{{ subtitle }}</span>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class InsightCardComponent {
  @Input() insightId = 'insight';
  @Input() icon = '📊';
  @Input() label = '';
  @Input() value = '';
  @Input() valueColor: 'default' | 'income' | 'expense' | 'primary' = 'default';
  @Input() subtitle = '';
  @Input() trend: number | null = null;

  absValue(n: number): number {
    return Math.abs(n);
  }

  isTrendPositive(): boolean {
    return this.trend !== null && this.trend >= 0;
  }

  getTrendArrow(): string {
    return this.isTrendPositive() ? '\u2191' : '\u2193';
  }
}
