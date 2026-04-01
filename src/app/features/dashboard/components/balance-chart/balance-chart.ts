import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { Subscription } from 'rxjs';

import { TransactionStore } from '../../../../store/transaction.store';
import { MonthlySummary } from '../../../../models/transaction.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';

@Component({
  selector: 'app-balance-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, EmptyStateComponent, SkeletonLoaderComponent],
  template: `
    <div class="glass-card p-5 transition-shadow duration-300 hover:shadow-lg" id="balance-chart-card">
      <h3 class="text-base font-semibold mb-4 text-surface-100">Balance Trend</h3>

      <!-- Loading State -->
      <div *ngIf="loading" style="height: 280px;" aria-busy="true">
        <app-skeleton-loader type="chart" [height]="250" />
      </div>

      <!-- Chart Ready -->
      <div *ngIf="!loading && hasData" style="height: 280px; position: relative;" class="fade-in">
        <canvas baseChart
                [datasets]="lineChartData.datasets"
                [labels]="lineChartData.labels"
                [options]="lineChartOptions"
                [type]="'line'"
                aria-label="Balance trend chart">
        </canvas>
      </div>

      <!-- Empty State -->
      <app-empty-state *ngIf="!loading && !hasData"
                       icon="📈"
                       title="No data yet"
                       message="Transaction data will appear here as a beautifully rendered trend line once you start logging your finances." />
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class BalanceChartComponent implements OnInit, OnDestroy {
  loading = true;
  hasData = false;

  lineChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: []
  };

  // Pre-configured Chart.js options tweaked for a dark, glowing fintech aesthetic
  lineChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#94a3b8',
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          pointStyle: 'circle',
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
            // Native format to generic en-IN grouping (e.g., 1,00,000)
            const formatted = Math.abs(val).toLocaleString('en-IN');
            return `${ctx.dataset.label}: ₹${formatted}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.06)' },
        ticks: { color: '#64748b', font: { family: 'Inter', size: 11 } }
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.06)' },
        ticks: {
          color: '#64748b',
          font: { family: 'Inter', size: 11 },
          // Format raw massive values to 'K' shorthands explicitly on the axis
          callback: (value: any) => `₹${(value / 1000).toFixed(0)}K`
        }
      }
    },
    elements: {
      line: { tension: 0.4, borderWidth: 2 }, // Smooth curves
      point: { radius: 4, hoverRadius: 7, borderWidth: 2 }
    }
  };

  // We bundle all active subscriptions to cleanly tear them down on destroy
  private subscriptions = new Subscription();

  constructor(private store: TransactionStore) {}

  ngOnInit(): void {
    // 1. Listen for summary data changes to re-render the chart
    this.subscriptions.add(
      this.store.monthlySummaries$.subscribe(summaries => {
        this.updateChart(summaries);
      })
    );

    // 2. Track global loading state
    this.subscriptions.add(
      this.store.loading$.subscribe(l => this.loading = l)
    );
  }

  ngOnDestroy(): void {
    // Prevent memory leaks
    this.subscriptions.unsubscribe();
  }

  /**
   * Transforms raw domain-model summaries into Chart.js friendly dataset arrays.
   */
  private updateChart(summaries: MonthlySummary[]): void {
    this.hasData = summaries.length > 0;
    
    // Quick exit if we have nothing to render
    if (!this.hasData) {
      return;
    }

    this.lineChartData = {
      labels: summaries.map(s => s.label),
      datasets: [
        {
          label: 'Balance',
          data: summaries.map(s => s.balance),
          borderColor: '#3b82f6', // Tailwinds blue-500
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          pointBackgroundColor: '#3b82f6'
        },
        {
          label: 'Income',
          data: summaries.map(s => s.income),
          borderColor: '#10b981', // Tailwind emerald-500
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          fill: false,
          pointBackgroundColor: '#10b981'
        },
        {
          label: 'Expenses',
          data: summaries.map(s => s.expenses),
          borderColor: '#ef4444', // Tailwind red-500
          backgroundColor: 'rgba(239, 68, 68, 0.05)',
          fill: false,
          pointBackgroundColor: '#ef4444'
        }
      ]
    };
  }
}
