import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { UserService } from '../../../../core/services/user.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import type { User } from '../../models/user.model';
import type { TaskStatus } from '../../../projects/models/task.model';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-details', standalone: true, imports: [UserCard, RouterLink],
  template: `<a routerLink="/users" class="mb-4 inline-block text-blue-700">← Tous les utilisateurs</a>
    <h2 class="mb-4 text-2xl font-bold">Profil utilisateur</h2>
    @if (users.loading()) { <p role="status">Chargement du profil...</p> }
    @if (projects.error(); as message) { <p role="alert" class="mb-4 text-red-700">{{ message }}</p> }
    @if (user(); as profile) {
      <app-user-card [user]="profile" [projects]="projects.projects()"
        (taskStatusChange)="changeStatus($event)" (taskDelete)="deleteTask($event)" />
    }`,
})
export class UserDetails {
  readonly id = input.required<string>();
  readonly users = inject(UserService);
  readonly projects = inject(ProjectService);
  private readonly tasks = inject(TaskService);
  private readonly router = inject(Router);
  readonly user = signal<User | undefined>(undefined);

  constructor() {
    // switchMap annule le chargement précédent si l'id de l'URL change.
    toObservable(this.id).pipe(
      switchMap(id => { this.user.set(undefined); return this.users.getUserById(Number(id)); }),
      takeUntilDestroyed(),
    ).subscribe(user => {
      this.user.set(user);
      if (!user) void this.router.navigate(['/not-found']);
    });
    this.projects.getProjects().subscribe();
  }
  changeStatus(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.tasks.changeStatus(event.projectId, event.taskId, event.status).subscribe();
  }
  deleteTask(event: { projectId: number; taskId: number }): void {
    this.tasks.deleteTask(event.projectId, event.taskId).subscribe();
  }
}
