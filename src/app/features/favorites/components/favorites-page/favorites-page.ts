import { Component, OnInit, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../../../core/services/favorites.service';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { ProjectCard } from '../../../projects/components/project-card/project-card';
import type { TaskStatus } from '../../../projects/models/task.model';

@Component({
  selector: 'app-favorites-page', standalone: true, imports: [ProjectCard, RouterLink],
  template: `<h2 class="mb-2 text-2xl font-bold">Mes favoris</h2>
    <p class="mb-6 text-slate-600">Retrouvez les projets marqués d'une étoile.</p>
    @if (service.loading()) { <p role="status">Chargement...</p> }
    @if (service.error(); as message) {
      <p role="alert" class="text-red-700">{{ message }} <button (click)="load()" class="underline">Réessayer</button></p>
    }
    <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      @for (project of favorites(); track project.id) {
        <app-project-card [project]="project" (taskStatusChange)="changeStatus($event)" (taskDelete)="deleteTask($event)" />
      } @empty {
        @if (!service.loading() && !service.error()) {
          <div class="rounded-xl bg-white p-8 text-slate-600">
            <p>Aucun projet favori pour le moment.</p><a routerLink="/projects" class="mt-3 inline-block text-blue-700">Parcourir les projets</a>
          </div>
        }
      }
    </div>`,
})
export class FavoritesPage implements OnInit {
  readonly service = inject(ProjectService);
  private readonly favoriteService = inject(FavoritesService);
  private readonly tasks = inject(TaskService);
  readonly favorites = computed(() => this.service.projects().filter(project => this.favoriteService.isFavorite(project.id)));
  ngOnInit(): void { this.load(); }
  load(): void { this.service.getProjects().subscribe(); }
  changeStatus(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.tasks.changeStatus(event.projectId, event.taskId, event.status).subscribe();
  }
  deleteTask(event: { projectId: number; taskId: number }): void {
    this.tasks.deleteTask(event.projectId, event.taskId).subscribe();
  }
}
