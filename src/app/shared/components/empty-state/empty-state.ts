import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center p-8 text-center fade-in">
      
      <!-- Big illustrative emoji / icon -->
      <div class="text-4xl mb-4 bg-surface-800/50 w-16 h-16 rounded-full flex items-center justify-center shadow-inner">
        {{ icon }}
      </div>
      
      <h3 class="text-lg font-semibold text-surface-200 mb-2">{{ title }}</h3>
      
      <p class="text-surface-500 text-sm max-w-sm mb-6">
        {{ message }}
      </p>

      <!-- Contextual Action button (if needed) -->
      <button *ngIf="actionLabel" 
              class="btn btn-ghost"
              (click)="actionSelected.emit()">
        {{ actionLabel }}
      </button>
      
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class EmptyStateComponent {
  @Input() icon = '📂';
  @Input() title = 'No data available';
  @Input() message = 'There are no items to display at the moment.';
  
  // Optional button parameters
  @Input() actionLabel = '';
  @Output() actionSelected = new EventEmitter<void>();
}
