// File: src/app/layout/main-layout/main-layout.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent],
  template: `
    <div class="flex min-h-screen" id="main-layout">
      <app-sidebar />
      <main class="flex-1 ml-[240px] p-6 pb-8 overflow-x-hidden">
        <div class="max-w-7xl mx-auto fade-in">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    @media (max-width: 768px) {
      main {
        margin-left: 0 !important;
        padding-bottom: 80px !important;
      }
    }
  `]
})
export class MainLayoutComponent {}
