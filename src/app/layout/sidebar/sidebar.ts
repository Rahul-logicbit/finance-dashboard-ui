// File: src/app/layout/sidebar/sidebar.ts

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { RoleStore } from '../../store/role.store';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar" id="sidebar">
      <!-- Brand -->
      <div class="px-5 py-6 border-b border-surface-800">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm">
            F
          </div>
          <div>
            <h1 class="text-base font-bold text-surface-100 tracking-tight">FinDash</h1>
            <p class="text-[10px] text-surface-500 uppercase tracking-widest">Finance Dashboard</p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-4">
        <p class="text-[10px] text-surface-500 uppercase tracking-widest px-3 mb-3">Menu</p>
        <ul class="space-y-1">
          <li>
            <a routerLink="/dashboard" routerLinkActive="nav-active" id="nav-dashboard"
               class="nav-link">
              <span class="nav-icon">📊</span>
              <span>Dashboard</span>
            </a>
          </li>
          <li>
            <a routerLink="/transactions" routerLinkActive="nav-active" id="nav-transactions"
               class="nav-link">
              <span class="nav-icon">💳</span>
              <span>Transactions</span>
            </a>
          </li>
          <li>
            <a routerLink="/insights" routerLinkActive="nav-active" id="nav-insights"
               class="nav-link">
              <span class="nav-icon">💡</span>
              <span>Insights</span>
            </a>
          </li>
        </ul>
      </nav>

      <!-- Bottom Controls -->
      <div class="px-4 py-4 border-t border-surface-800 space-y-3">
        <!-- Role Switcher -->
        <div class="flex items-center justify-between" id="role-switcher">
          <div class="flex items-center gap-2">
            <span class="text-sm">{{ (isAdmin$ | async) ? '🔑' : '👁️' }}</span>
            <span class="text-xs text-surface-400">
              {{ (isAdmin$ | async) ? 'Admin' : 'Viewer' }}
            </span>
          </div>
          <button (click)="toggleRole()"
                  class="relative w-10 h-5 rounded-full transition-colors duration-200 cursor-pointer"
                  [class.bg-primary-600]="isAdmin$ | async"
                  [class.bg-surface-700]="!(isAdmin$ | async)"
                  id="role-toggle">
            <span class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200"
                  [class.translate-x-5]="isAdmin$ | async"></span>
          </button>
        </div>

        <!-- Theme Toggle -->
        <div class="flex items-center justify-between" id="theme-switcher">
          <div class="flex items-center gap-2">
            <span class="text-sm" id="theme-icon">🌙</span>
            <span class="text-xs text-surface-400">Dark Mode</span>
          </div>
          <button (click)="toggleTheme()"
                  class="relative w-10 h-5 rounded-full bg-primary-600 cursor-pointer transition-colors duration-200"
                  id="theme-toggle">
            <span class="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 translate-x-5"
                  id="theme-toggle-knob"></span>
          </button>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      height: 100vh;
      position: fixed;
      top: 0;
      left: 0;
      display: flex;
      flex-direction: column;
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(20px);
      border-right: 1px solid rgba(148, 163, 184, 0.08);
      z-index: 40;
      transition: background 0.3s ease;
    }

    :host-context(body.light-mode) .sidebar {
      background: rgba(255, 255, 255, 0.95);
      border-right-color: rgba(226, 232, 240, 0.8);
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      color: var(--color-surface-400);
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .nav-link:hover {
      color: var(--color-surface-100);
      background: rgba(148, 163, 184, 0.08);
    }

    :host-context(body.light-mode) .nav-link:hover {
      color: var(--color-surface-900);
      background: rgba(148, 163, 184, 0.1);
    }

    .nav-link.nav-active {
      color: var(--color-primary-400);
      background: rgba(59, 130, 246, 0.1);
    }

    :host-context(body.light-mode) .nav-link.nav-active {
      color: var(--color-primary-600);
      background: rgba(59, 130, 246, 0.08);
    }

    .nav-icon {
      font-size: 18px;
      width: 24px;
      text-align: center;
    }

    @media (max-width: 768px) {
      .sidebar {
        width: 100%;
        height: auto;
        position: fixed;
        top: auto;
        bottom: 0;
        left: 0;
        flex-direction: row;
        border-right: none;
        border-top: 1px solid rgba(148, 163, 184, 0.08);
        padding: 0;
      }

      .sidebar > div:first-child,
      .sidebar > div:last-child {
        display: none;
      }

      nav {
        width: 100%;
        padding: 0 !important;
      }

      nav > p { display: none; }

      nav ul {
        display: flex;
        justify-content: space-around;
        padding: 8px 0;
      }

      nav ul li { flex: 1; }

      .nav-link {
        flex-direction: column;
        gap: 2px;
        padding: 8px 4px;
        font-size: 11px;
        text-align: center;
        justify-content: center;
      }
    }
  `]
})
export class SidebarComponent {
  isAdmin$: Observable<boolean>;
  private isDark = true;

  constructor(private roleStore: RoleStore) {
    this.isAdmin$ = this.roleStore.isAdmin$;
  }

  toggleRole(): void {
    this.roleStore.toggleRole();
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    document.body.classList.toggle('light-mode', !this.isDark);

    // Update the theme icon and toggle knob
    const icon = document.getElementById('theme-icon');
    const knob = document.getElementById('theme-toggle-knob');
    const toggle = document.getElementById('theme-toggle');
    if (icon) icon.textContent = this.isDark ? '🌙' : '☀️';
    if (knob) {
      if (this.isDark) {
        knob.classList.add('translate-x-5');
      } else {
        knob.classList.remove('translate-x-5');
      }
    }
    if (toggle) {
      if (this.isDark) {
        toggle.classList.add('bg-primary-600');
        toggle.classList.remove('bg-surface-700');
      } else {
        toggle.classList.remove('bg-primary-600');
        toggle.classList.add('bg-surface-700');
      }
    }

    localStorage.setItem('fd_theme', this.isDark ? 'dark' : 'light');
  }

  ngOnInit(): void {
    const saved = localStorage.getItem('fd_theme');
    if (saved === 'light') {
      this.isDark = false;
      document.body.classList.add('light-mode');
    }
  }
}
