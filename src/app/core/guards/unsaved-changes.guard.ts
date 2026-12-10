import { CanDeactivateFn } from '@angular/router';

export interface UnsavedForm { hasUnsavedChanges(): boolean; }
export const unsavedChangesGuard: CanDeactivateFn<UnsavedForm> = component =>
  !component.hasUnsavedChanges() || window.confirm('Des modifications ne sont pas enregistrées. Quitter le formulaire ?');
