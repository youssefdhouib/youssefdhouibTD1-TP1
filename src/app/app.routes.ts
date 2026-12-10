import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';
import { ProjectList } from './features/projects/components/project-list/project-list';
import { ProjectCreate } from './features/projects/components/project-create/project-create';
import { ProjectEdit } from './features/projects/components/project-edit/project-edit';
import { ProjectDetails } from './features/projects/components/project-details/project-details';
import { TaskCreate } from './features/projects/components/task-create/task-create';
import { TaskEdit } from './features/projects/components/task-edit/task-edit';
import { projectResolver } from './features/projects/resolvers/project.resolver';
import { UserList } from './features/users/components/user-list/user-list';
import { UserDetails } from './features/users/components/user-details/user-details';
import { FavoritesPage } from './features/favorites/components/favorites-page/favorites-page';
import { NotFound } from './shared/components/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'projects', pathMatch: 'full' },
  { path: 'projects', component: ProjectList },
  // Les chemins fixes précèdent :id, sinon "new" serait interprété comme un identifiant.
  { path: 'projects/new', component: ProjectCreate, canDeactivate: [unsavedChangesGuard] },
  {
    path: 'projects/:id/edit', component: ProjectEdit,
    resolve: { project: projectResolver }, runGuardsAndResolvers: 'always',
    canDeactivate: [unsavedChangesGuard],
  },
  {
    path: 'projects/:id', component: ProjectDetails,
    resolve: { project: projectResolver }, runGuardsAndResolvers: 'always',
    children: [
      { path: 'tasks/new', component: TaskCreate },
      { path: 'tasks/:taskId/edit', component: TaskEdit },
    ],
  },
  { path: 'users', component: UserList },
  { path: 'users/:id', component: UserDetails },
  { path: 'favorites', component: FavoritesPage },
  {
    path: 'admin', canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then(module => module.ADMIN_ROUTES),
  },
  { path: 'not-found', component: NotFound },
  // Le joker reste en dernier : il intercepte toutes les URL inconnues.
  { path: '**', component: NotFound },
];
