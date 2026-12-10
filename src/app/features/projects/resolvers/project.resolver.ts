import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProjectService } from '../../../core/services/project.service';
import type { Project } from '../models/project.model';

export const projectResolver: ResolveFn<Project> = route => {
  const router = inject(Router);
  const service = inject(ProjectService);
  const id = Number(route.paramMap.get('id'));
  const notFound = () => new RedirectCommand(router.createUrlTree(['/not-found']));
  if (!Number.isInteger(id) || id <= 0) return notFound();
  // Le resolver attend HTTP ; ProjectDetails reçoit ensuite le résultat en input.
  return service.getProjectById(id).pipe(
    catchError(error => of(error.status === 404
      ? notFound()
      : new RedirectCommand(router.createUrlTree(['/projects'], { queryParams: { loadError: '1' } })))),
  );
};
