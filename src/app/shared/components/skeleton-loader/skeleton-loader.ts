import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SkeletonType = 'card' | 'table-row' | 'chart' | 'insight';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="animate-pulse" [ngSwitch]="type" aria-busy="true" aria-label="Loading data">
      
      <!-- Big Box Skeleton (Charts, etc) -->
      <div *ngSwitchCase="'chart'" 
           class="skeleton w-full rounded-xl"
           [style.height.px]="height">
      </div>

      <!-- Small Summary Card Skeleton -->
      <div *ngSwitchCase="'card'" 
           class="glass-card p-5">
        <div class="flex justify-between mb-4">
          <div class="skeleton w-10 h-10 rounded-xl"></div>
          <div class="skeleton w-16 h-6 rounded-full"></div>
        </div>
        <div class="skeleton w-24 h-4 mb-2 rounded"></div>
        <div class="skeleton w-32 h-8 rounded-lg"></div>
      </div>

      <!-- Compact Insight Skeleton -->
      <div *ngSwitchCase="'insight'" 
           class="glass-card p-5">
        <div class="skeleton w-8 h-8 mb-4 rounded-lg"></div>
        <div class="skeleton w-24 h-3 mb-2 rounded"></div>
        <div class="skeleton w-full max-w-[120px] h-6 mb-3 rounded-lg"></div>
        <div class="skeleton w-3/4 h-3 rounded"></div>
      </div>

      <!-- Table Row Skeleton -->
      <div *ngSwitchCase="'table-row'" 
           class="flex items-center gap-4 px-5 py-4 border-b border-surface-800/30">
        <div class="skeleton w-16 h-4 rounded hidden sm:block"></div>
        <div class="skeleton w-full max-w-[200px] h-4 rounded flex-1"></div>
        <div class="skeleton w-20 h-5 rounded-md hidden sm:block"></div>
        <div class="skeleton w-24 h-4 rounded flex-1 text-right"></div>
        <div class="skeleton w-16 h-6 rounded-full hidden sm:block"></div>
      </div>

      <!-- Fallback empty box -->
      <div *ngSwitchDefault 
           class="skeleton w-full h-full rounded-lg"
           [style.minHeight.px]="height">
      </div>
      
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class SkeletonLoaderComponent {
  @Input() type: SkeletonType = 'card';
  // Optional override for custom heights, mostly useful for chart areas
  @Input() height = 200;
}
