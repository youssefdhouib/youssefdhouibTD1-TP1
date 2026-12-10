import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';

@Component({
  selector: 'app-admin-projects', standalone: true, imports: [RouterLink],
  template: `<h3 class="mb-4 text-xl font-semibold">Administration des projets</h3>
    @if (service.loading()) { <p role="status">Chargement...</p> }
    @if (service.error(); as message) { <p role="alert" class="text-red-700">{{ message }}</p> }
    <a routerLink="/projects/new" class="mb-4 inline-block text-blue-700">Nouveau projet</a>
    <ul class="divide-y divide-slate-200">
      @for (project of service.projects(); track project.id) {
        <li class="flex flex-wrap items-center justify-between gap-3 py-3">
          <a [routerLink]="['/projects', project.id]" class="font-medium text-blue-800">{{ project.name }}</a>
          <div class="flex gap-4">
            <a [routerLink]="['/projects', project.id, 'edit']" class="text-blue-700">Modifier</a>
            <button (click)="remove(project.id)" [disabled]="service.loading()" class="text-red-700">Supprimer</button>
          </div>
        </li>
      } @empty { <li>Aucun projet.</li> }
    </ul>`,
})
export class AdminProjects implements OnInit {
  readonly service = inject(ProjectService);
  ngOnInit(): void { this.service.getProjects().subscribe(); }
  remove(id: number): void { this.service.deleteProject(id).subscribe(); }
}
