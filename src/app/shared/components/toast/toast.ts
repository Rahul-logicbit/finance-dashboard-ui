// File: src/app/shared/components/toast/toast.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-6 right-6 z-50 flex flex-col gap-3" id="toast-container">
      <div *ngFor="let toast of toasts$ | async; trackBy: trackById"
           class="flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl min-w-[280px] max-w-[400px]"
           [class.toast-enter]="!toast.exiting"
           [class.toast-exit]="toast.exiting"
           [class.toast-success]="toast.type === 'success'"
           [class.toast-error]="toast.type === 'error'"
           [class.toast-info]="toast.type === 'info'">
        <span class="text-lg">{{ getIcon(toast.type) }}</span>
        <p class="text-sm font-medium flex-1">{{ toast.message }}</p>
      </div>
    </div>
  `,
  styles: [`:host { display: contents; }`]
})
export class ToastComponent {
  toasts$: Observable<Toast[]>;

  constructor(private toastService: ToastService) {
    this.toasts$ = this.toastService.toasts$;
  }

  trackById(_: number, toast: Toast): string {
    return toast.id;
  }

  getIcon(type: Toast['type']): string {
    switch (type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'info': return 'ℹ️';
    }
  }
}
