import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  exiting?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly toastsSubject = new BehaviorSubject<Toast[]>([]);
  readonly toasts$: Observable<Toast[]> = this.toastsSubject.asObservable();

  /** 
   * Fire and forget toast message helper methods 
   */
  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  /**
   * Internal show logic. Creates a toast, pushes it to state,
   * then triggers an exit animation and removal after a delay.
   */
  private show(message: string, type: Toast['type'] = 'info'): void {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const toast: Toast = { id, message, type };

    this.toastsSubject.next([...this.toastsSubject.value, toast]);

    // Keep it up for 3 seconds before starting the exit animation
    setTimeout(() => this.triggerExit(id), 3000);
  }

  private triggerExit(id: string): void {
    const currentToasts = this.toastsSubject.value;
    const toastToExit = currentToasts.find(t => t.id === id);
    
    if (toastToExit) {
      toastToExit.exiting = true;
      // Trigger a UI update so the exit CSS animation runs
      this.toastsSubject.next([...currentToasts]);
      
      // Actually remove it from DOM after animation completes (300ms)
      setTimeout(() => this.remove(id), 300);
    }
  }

  private remove(id: string): void {
    const remainingToasts = this.toastsSubject.value.filter(t => t.id !== id);
    this.toastsSubject.next(remainingToasts);
  }
}
