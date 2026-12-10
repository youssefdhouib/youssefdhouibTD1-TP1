import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  // Simulation pédagogique uniquement : aucune authentification réelle.
  readonly isAdmin = signal(false);
  toggle(): void { this.isAdmin.update(value => !value); }
}
