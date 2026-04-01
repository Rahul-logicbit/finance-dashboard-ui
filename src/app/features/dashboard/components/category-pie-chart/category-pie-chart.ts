import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { Subscription } from 'rxjs';

import { TransactionStore } from '../../../../store/transaction.store';
import { CategoryBreakdown } from '../../../../models/transaction.model';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state';
import { SkeletonLoaderComponent } from '../../../../shared/components/skeleton-loader/skeleton-loader';

@Component({
  selector: 'app-category-pie-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective, EmptyStateComponent, SkeletonLoaderComponent],
  template: `
    <div class="glass-card p-5 transition-shadow duration-300 hover:shadow-lg" id="category-chart-card">
      <h3 class="text-base font-semibold mb-4 text-surface-100">Expenses by Category</h3>

      <div *ngIf="loading" style="height: 280px;">
        <app-skeleton-loader type="chart" [height]="250" />
      </div>

      <div *ngIf="!loading && hasData" style="height: 280px; position: relative;" class="fade-in">
        <canvas baseChart
                [datasets]="doughnutChartData.datasets"
                [labels]="doughnutChartData.labels"
                [options]="doughnutChartOptions"
                [type]="'doughnut'"
                aria-label="Category breakdown chart text-center">
        </canvas>
      </div>

      <app-empty-state *ngIf="!loading && !hasData"
                       icon="🥧"
                       title="No expenses"
                       message="Log some spending to see your distribution breakdown." />
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class CategoryPieChartComponent implements OnInit, OnDestroy {
  loading = true;
  hasData = false;

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{ data: [] }]
  };

  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%', // Leaves a nice thick rim for the modern doughnut look
    plugins: {
      legend: {
        display: true,
        position: 'right',
        labels: {
          color: '#cbd5e1',
          font: { family: 'Inter', size: 11 },
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20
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
        bodyFont: { family: 'Inter', size: 13 },
        callbacks: {
          label: (ctx: any) => {
            const raw = ctx.raw || 0;
            return ` ₹${raw.toLocaleString('en-IN')}`;
          }
        }
      }
    },
    elements: {
      arc: { borderWidth: 0, hoverOffset: 4 } // Removes harsh white borders between slices
    }
  };

  private subscriptions = new Subscription();

  constructor(private store: TransactionStore) {}

  ngOnInit(): void {
    this.subscriptions.add(
      this.store.categoryBreakdown$.subscribe(breakdown => {
        this.updateChart(breakdown);
      })
    );

    this.subscriptions.add(
      this.store.loading$.subscribe(l => this.loading = l)
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private updateChart(breakdown: CategoryBreakdown[]): void {
    this.hasData = breakdown.length > 0;
    
    if (!this.hasData) return;

    this.doughnutChartData = {
      labels: breakdown.map(b => b.category),
      datasets: [{
        data: breakdown.map(b => b.amount),
        backgroundColor: breakdown.map(b => b.color),
        hoverBackgroundColor: breakdown.map(b => b.color)
      }]
    };
  }
}
