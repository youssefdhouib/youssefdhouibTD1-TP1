import { Routes } from '@angular/router';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';
import { AdminProjects } from './components/admin-projects/admin-projects';
import { AdminUsers } from './components/admin-users/admin-users';
import { adminGuard } from '../../core/guards/admin.guard';

// Ce fichier n'est importé qu'à la première visite de /admin.
export const ADMIN_ROUTES: Routes = [
  { path: '', component: AdminDashboard, canActivateChild: [adminGuard], children: [
    { path: 'projects', component: AdminProjects },
    { path: 'users', component: AdminUsers },
  ] },
];
