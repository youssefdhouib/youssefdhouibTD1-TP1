import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard', standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `<section class="rounded-xl bg-white p-6 shadow-sm">
    <p class="text-sm font-semibold uppercase tracking-widest text-blue-700">Espace administration</p>
    <h2 class="mt-2 text-2xl font-bold">Tableau de bord</h2>
    <p class="mt-3 text-slate-600">Gérez les projets et consultez les utilisateurs. Accès administrateur simulé pour le TP.</p>
    <nav aria-label="Administration" class="my-6 flex flex-wrap gap-3">
      <a routerLink="/admin/projects" routerLinkActive="bg-blue-100" class="rounded-lg border px-4 py-2 text-blue-800">Projets</a>
      <a routerLink="/admin/users" routerLinkActive="bg-blue-100" class="rounded-lg border px-4 py-2 text-blue-800">Utilisateurs</a>
    </nav><router-outlet />
  </section>`,
})
export class AdminDashboard {}
