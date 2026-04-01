// File: src/app/layout/header/header.ts

import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoleStore } from '../../store/role.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="flex items-center justify-between mb-6" id="page-header">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">{{ title }}</h1>
        <p class="text-surface-500 text-sm mt-0.5">{{ subtitle }}</p>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-xs px-3 py-1.5 rounded-full font-semibold uppercase tracking-wider"
              [class.role-badge-admin]="isAdmin$ | async"
              [class.role-badge-viewer]="!(isAdmin$ | async)">
          {{ (isAdmin$ | async) ? '🔑 Admin' : '👁️ Viewer' }}
        </span>
      </div>
    </header>
  `,
  styles: [`:host { display: block; }`]
})
export class HeaderComponent {
  @Input() title = 'Dashboard';
  @Input() subtitle = '';

  isAdmin$: Observable<boolean>;

  constructor(private roleStore: RoleStore) {
    this.isAdmin$ = this.roleStore.isAdmin$;
  }
}
