import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

import { HeaderComponent } from '../../../../layout/header/header';
import { InsightCardComponent } from '../../components/insight-card/insight-card';
import { MonthlyComparisonComponent } from '../../components/monthly-comparison/monthly-comparison';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';
import { TransactionStore } from '../../../../store/transaction.store';
import { InsightMetrics } from '../../../../models/transaction.model';

@Component({
  selector: 'app-insights-page',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    InsightCardComponent,
    MonthlyComparisonComponent,
    SkeletonLoaderComponent
  ],
  template: `
    <app-header title="Insights" subtitle="Understand your financial patterns and spending habits" />

    <!-- 
      Page State Content
      Uses async pipe on the template wrapper to avoid duplicate subscriptions.
    -->
    <div class="space-y-6">
      <ng-container *ngIf="loading$ | async; else insightsLoaded">
        
        <!-- Skeleton Group -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6" aria-busy="true">
          <app-skeleton-loader type="insight" *ngFor="let _ of skeletonItems" />
        </div>
        
      </ng-container>

      <ng-template #insightsLoaded>
        <ng-container *ngIf="insights$ | async as insights">
          
          <!-- Key Metrics Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            <app-insight-card
              insightId="highest-spending"
              icon="🏆"
              label="Highest Spending"
              [value]="getHighestSpendingLabel(insights)"
              valueColor="expense"
              subtitle="Top expense category overall" />

            <app-insight-card
              insightId="expense-change"
              icon="📉"
              label="MoM Expense Change"
              [value]="getExpenseChangeLabel(insights)"
              [valueColor]="insights.expenseChangePercent <= 0 ? 'income' : 'expense'"
              [trend]="insights.expenseChangePercent"
              [subtitle]="insights.expenseChangePercent >= 0 ? 'More than last month' : 'Less than last month'" />

            <app-insight-card
              insightId="biggest-txn"
              icon="💎"
              label="Largest Transaction"
              [value]="getBiggestTxnLabel(insights)"
              valueColor="primary"
              [subtitle]="insights.biggestTransaction ? insights.biggestTransaction.description : 'Nothing logged'" />

            <app-insight-card
              insightId="monthly-savings"
              icon="🐷"
              label="Monthly Active Savings"
              [value]="formatCurrency(insights.currentMonthSavings)"
              [valueColor]="insights.currentMonthSavings >= 0 ? 'income' : 'expense'"
              [subtitle]="insights.currentMonthSavings >= 0 ? 'Saving well this month!' : 'Spending exceeds income'" />

            <app-insight-card
              insightId="avg-daily"
              icon="📅"
              label="Avg. Daily Burn"
              [value]="formatCurrency(insights.avgDailySpending)"
              valueColor="expense"
              subtitle="Average spending across all tracked days" />

            <app-insight-card
              insightId="current-income"
              icon="💰"
              label="Monthly Net Income"
              [value]="formatCurrency(insights.currentMonthIncome)"
              valueColor="income"
              subtitle="Total capital generation this month" />
              
          </div>

          <!-- Trend Map -->
          <div *ngIf="insights.monthlySavings.length > 0" class="glass-card p-5 mt-4">
            <h3 class="text-base font-semibold mb-4 text-surface-50">Trend Pulse</h3>
            
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <!-- Render small badges for each historical month's net balance -->
              <div *ngFor="let month of insights.monthlySavings"
                   class="text-center p-3 rounded-xl transition-colors min-h-[70px] flex flex-col justify-center"
                   [class.bg-income-faint]="month.savings >= 0"
                   [class.bg-expense-faint]="month.savings < 0">
                <p class="text-xs text-surface-400 mb-1" aria-label="Month">{{ month.label }}</p>
                <p class="text-sm font-bold truncate"
                   [class.text-income]="month.savings >= 0"
                   [class.text-expense]="month.savings < 0">
                  {{ month.savings >= 0 ? '+' : '' }}{{ formatCurrency(month.savings) }}
                </p>
              </div>
            </div>
            
          </div>

          <!-- Master Overview Chart -->
          <app-monthly-comparison class="block mt-6" />
          
        </ng-container>
      </ng-template>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class InsightsPageComponent {
  readonly loading$: Observable<boolean>;
  readonly insights$: Observable<InsightMetrics>;
  
  // Provide pre-sized arrays so *ngFor maps cleanly during skeleton states
  readonly skeletonItems = Array.from({ length: 6 });

  constructor(private store: TransactionStore) {
    this.loading$ = this.store.loading$;
    this.insights$ = this.store.insights$;
  }

  // --- Display Helpers ---

  /** Consistently style raw numbers, handles Indian numbering system automatically */
  formatCurrency(value: number): string {
    if (!value || isNaN(value)) return '₹0';
    
    // Always map to positive visual representation for cards, colors indicating type naturally
    const absValue = Math.abs(value);
    const formatted = absValue.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    
    return `\u20B9${formatted}`;
  }

  getHighestSpendingLabel(insights: InsightMetrics): string {
    if (!insights.highestSpendingCategory) {
      return 'N/A';
    }
    const cat = insights.highestSpendingCategory.category;
    const localizedVal = this.formatCurrency(insights.highestSpendingCategory.amount);
    
    return `${cat} \u2014 ${localizedVal}`; // em-dash visually separates 
  }

  getExpenseChangeLabel(insights: InsightMetrics): string {
    const pct = insights.expenseChangePercent;
    // Visually inject '+' since negative inherently has '-'
    return `${pct >= 0 ? '+' : ''}${pct}%`;
  }

  getBiggestTxnLabel(insights: InsightMetrics): string {
    if (!insights.biggestTransaction) {
      return 'N/A';
    }
    return this.formatCurrency(insights.biggestTransaction.amount);
  }
}
