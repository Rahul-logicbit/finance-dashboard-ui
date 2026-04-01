// File: src/app/app.routes.ts

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard-page/dashboard-page')
        .then(m => m.DashboardPageComponent)
  },
  {
    path: 'transactions',
    loadComponent: () =>
      import('./features/transactions/pages/transactions-page/transactions-page')
        .then(m => m.TransactionsPageComponent)
  },
  {
    path: 'insights',
    loadComponent: () =>
      import('./features/insights/pages/insights-page/insights-page')
        .then(m => m.InsightsPageComponent)
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
