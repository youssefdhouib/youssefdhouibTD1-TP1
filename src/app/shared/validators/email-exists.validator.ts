import { AsyncValidatorFn } from '@angular/forms';
import { catchError, defaultIfEmpty, map, of, switchMap, timer } from 'rxjs';
import { UserService } from '../../core/services/user.service';

// Pour ce bonus, une adresse déjà utilisée par un utilisateur est refusée.
export function emailExistsValidator(users: UserService): AsyncValidatorFn {
  return control => timer(300).pipe(
    switchMap(() => users.getUsers()),
    map(list => list.some(user => user.email.toLowerCase() === String(control.value).trim().toLowerCase())
      ? { emailExists: true } : null),
    defaultIfEmpty({ validationUnavailable: true }),
    catchError(() => of({ validationUnavailable: true })),
  );
}
