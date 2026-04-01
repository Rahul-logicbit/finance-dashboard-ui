import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map } from 'rxjs';

import { HeaderComponent } from '../../../../layout/header/header';
import { SummaryCardComponent } from '../../../../shared/components/summary-card/summary-card';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';
import { BalanceChartComponent } from '../../components/balance-chart/balance-chart';
import { CategoryPieChartComponent } from '../../components/category-pie-chart/category-pie-chart';
import { TransactionStore } from '../../../../store/transaction.store';

interface DashboardCardData {
  balance: number;
  income: number;
  expenses: number;
  balanceTrend: number;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    SummaryCardComponent,
    SkeletonLoaderComponent,
    BalanceChartComponent,
    CategoryPieChartComponent
  ],
  template: `
    <app-header title="Dashboard" subtitle="Your financial overview at a glance" />

    <!-- Top Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6" id="summary-cards">
      
      <!-- Skeleton Loading State -->
      <ng-container *ngIf="loading$ | async; else cardsLoaded">
        <app-skeleton-loader type="card" *ngFor="let _ of [1, 2, 3]" />
      </ng-container>

      <!-- Loaded Data State -->
      <ng-template #cardsLoaded>
        <!-- Single async subscription for the whole block is cleaner and faster -->
        <ng-container *ngIf="cardData$ | async as data">
          
          <app-summary-card
            cardId="balance"
            icon="💰"
            iconBg="rgba(59, 130, 246, 0.15)"
            label="Total Balance"
            [value]="data.balance"
            [trend]="data.balanceTrend"
            subtitle="Net balance across all months" />
            
          <app-summary-card
            cardId="income"
            icon="📈"
            iconBg="rgba(16, 185, 129, 0.15)"
            label="Total Income"
            [value]="data.income"
            colorScheme="income"
            subtitle="All income sources" />
            
          <app-summary-card
            cardId="expenses"
            icon="📉"
            iconBg="rgba(239, 68, 68, 0.15)"
            label="Total Expenses"
            [value]="data.expenses"
            colorScheme="expense"
            subtitle="All expense categories" />
            
        </ng-container>
      </ng-template>
    </div>

    <!-- Main Charts Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <app-balance-chart />
      <app-category-pie-chart />
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class DashboardPageComponent {
  // Observables exposed directly to template
  readonly loading$: Observable<boolean>;
  readonly cardData$: Observable<DashboardCardData>;

  constructor(private store: TransactionStore) {
    this.loading$ = this.store.loading$;

    // Combine multiple store streams into a single clean view-model
    this.cardData$ = combineLatest([
      this.store.totalBalance$,
      this.store.totalIncome$,
      this.store.totalExpenses$,
      this.store.insights$
    ]).pipe(
      map(([balance, income, expenses, insights]) => ({
        balance,
        income,
        expenses,
        // If expenses went down, the balance trend is effectively "positive"
        balanceTrend: insights.expenseChangePercent !== 0
          ? -insights.expenseChangePercent
          : 0
      }))
    );
  }
}
