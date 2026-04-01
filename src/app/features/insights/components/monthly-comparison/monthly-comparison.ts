// File: src/app/features/insights/components/monthly-comparison/monthly-comparison.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { TransactionStore } from '../../../../store/transaction.store';
import { MonthlySummary } from '../../../../models/transaction.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-monthly-comparison',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, EmptyStateComponent, SkeletonLoaderComponent],
  template: `
    <div class="glass-card p-5" id="monthly-comparison-chart">
      <h3 class="text-base font-semibold mb-4">Monthly Income vs Expenses</h3>

      <div *ngIf="loading" style="height: 300px;">
        <app-skeleton-loader type="chart" [height]="270" />
      </div>

      <div *ngIf="!loading && hasData" style="height: 300px; position: relative;">
        <canvas baseChart
                [datasets]="barChartData.datasets"
                [labels]="barChartData.labels"
                [options]="barChartOptions"
                [type]="'bar'">
        </canvas>
      </div>

      <app-empty-state *ngIf="!loading && !hasData"
                       icon="📊"
                       title="No data yet"
                       message="Monthly comparison will appear here." />
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class MonthlyComparisonComponent implements OnInit, OnDestroy {
  loading = true;
  hasData = false;

  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: []
  };

  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          pointStyle: 'roundRect',
          padding: 16
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        titleFont: { family: 'Inter', weight: 'bold' },
        bodyFont: { family: 'Inter' },
        callbacks: {
          label: (ctx: any) => {
            const val = ctx.parsed.y;
            const formatted = val.toLocaleString('en-IN');
            return `${ctx.dataset.label}: ₹${formatted}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } }
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.06)' },
        ticks: {
          color: '#64748b',
          font: { family: 'Inter', size: 11 },
          callback: (value: any) => `₹${(value / 1000).toFixed(0)}K`
        }
      }
    }
  };

  private sub?: Subscription;

  constructor(private store: TransactionStore) {}

  ngOnInit(): void {
    this.sub = this.store.monthlySummaries$.subscribe(summaries => {
      this.hasData = summaries.length > 0;
      if (this.hasData) {
        this.barChartData = {
          labels: summaries.map(s => s.label),
          datasets: [
            {
              label: 'Income',
              data: summaries.map(s => s.income),
              backgroundColor: 'rgba(16, 185, 129, 0.7)',
              borderColor: '#10b981',
              borderWidth: 1,
              borderRadius: 6,
              hoverBackgroundColor: 'rgba(16, 185, 129, 0.9)'
            },
            {
              label: 'Expenses',
              data: summaries.map(s => s.expenses),
              backgroundColor: 'rgba(239, 68, 68, 0.7)',
              borderColor: '#ef4444',
              borderWidth: 1,
              borderRadius: 6,
              hoverBackgroundColor: 'rgba(239, 68, 68, 0.9)'
            },
            {
              label: 'Savings',
              data: summaries.map(s => s.savings),
              backgroundColor: 'rgba(59, 130, 246, 0.7)',
              borderColor: '#3b82f6',
              borderWidth: 1,
              borderRadius: 6,
              hoverBackgroundColor: 'rgba(59, 130, 246, 0.9)'
            }
          ]
        };
      }
    });

    this.store.loading$.subscribe(l => this.loading = l);
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
