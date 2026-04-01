import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { StorageService } from '../core/services/storage.service';

export type UserRole = 'viewer' | 'admin';

@Injectable({ providedIn: 'root' })
export class RoleStore {
  private readonly STORAGE_KEY = 'fd_user_role';

  // Keep the source of truth private to prevent random components from calling .next()
  private readonly roleSubject: BehaviorSubject<UserRole>;

  // Expose public observables for components to consume via async pipe
  readonly role$;
  readonly isAdmin$;

  constructor(private storage: StorageService) {
    // Load previously selected role from storage, defaulting to 'viewer' for safety
    const savedRole = this.storage.get<UserRole>(this.STORAGE_KEY);
    this.roleSubject = new BehaviorSubject<UserRole>(savedRole ?? 'viewer');
    
    this.role$ = this.roleSubject.asObservable();
    
    // Derived observable so templates can just do `*ngIf="isAdmin$ | async"`
    this.isAdmin$ = this.role$.pipe(map(role => role === 'admin'));
  }

  /** Gets the current role synchronously. Use sparingly. */
  get currentRole(): UserRole {
    return this.roleSubject.value;
  }

  setRole(role: UserRole): void {
    this.roleSubject.next(role);
    this.storage.set(this.STORAGE_KEY, role);
  }

  /** Easily flip roles between viewer and admin (typically wired to a toggle) */
  toggleRole(): void {
    const nextRole: UserRole = this.currentRole === 'admin' ? 'viewer' : 'admin';
    this.setRole(nextRole);
  }
}
