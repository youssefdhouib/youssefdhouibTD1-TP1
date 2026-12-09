import { ValidatorFn } from '@angular/forms';

// required traite le champ vide ; ce validateur refuse les espaces seuls.
export const notOnlyWhitespace: ValidatorFn = control =>
  typeof control.value === 'string' && control.value.length > 0 && !control.value.trim()
    ? { whitespace: true } : null;

export const notPastDate: ValidatorFn = control => {
  if (!control.value) return null;
  // Compare les jours locaux : aujourd'hui reste valide, quelle que soit l'heure.
  const date = new Date(`${control.value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isFinite(date.getTime()) || date < today ? { pastDate: true } : null;
};

// Validation de groupe : dépend à la fois du statut et de l'échéance.
export const completedTaskNeedsDate: ValidatorFn = group =>
  group.get('status')?.value === 'Terminé' && !group.get('dueDate')?.value
    ? { completedWithoutDate: true } : null;
