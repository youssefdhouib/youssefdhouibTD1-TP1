import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import type { User } from '../../../users/models/user.model';

@Component({
  selector: 'app-admin-users', standalone: true, imports: [RouterLink],
  template: `<h3 class="mb-4 text-xl font-semibold">Administration des utilisateurs</h3>
    @if (service.loading()) { <p role="status">Chargement...</p> }
    @if (service.error(); as message) { <p role="alert" class="text-red-700">{{ message }}</p> }
    <ul class="divide-y divide-slate-200">
      @for (user of users(); track user.id) {
        <li class="flex flex-wrap justify-between gap-3 py-3">
          <a [routerLink]="['/users', user.id]" class="font-medium text-blue-800">{{ user.name }}</a>
          <span class="text-slate-600">{{ user.role }} · {{ user.active ? 'Actif' : 'Inactif' }}</span>
        </li>
      }
    </ul>`,
})
export class AdminUsers implements OnInit {
  readonly service = inject(UserService);
  readonly users = signal<User[]>([]);
  ngOnInit(): void { this.service.getUsers().subscribe(users => this.users.set(users)); }
}
