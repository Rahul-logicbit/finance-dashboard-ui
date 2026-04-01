// File: src/app/app.ts

import { Component } from '@angular/core';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { ToastComponent } from './shared/components/toast/toast';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MainLayoutComponent, ToastComponent],
  template: `
    <app-main-layout />
    <app-toast />
  `,
  styles: [`:host { display: block; }`]
})
export class App {}
