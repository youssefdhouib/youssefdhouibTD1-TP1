import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable } from 'rxjs';
import { ProjectService } from './project.service';
import type { Task } from '../../features/projects/models/task.model';
import type { Project } from '../../features/projects/models/project.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly projectService = inject(ProjectService);
  readonly loading = this.projectService.loading;
  readonly error = this.projectService.error;

  // Les tâches sont imbriquées dans db.json : PATCH du projet contenant tasks.
  // Réutilise le traitement HTTP/RxJS et le signal de ProjectService.
  addTask(projectId: number, task: Omit<Task, 'id'>): Observable<Project> {
    return this.projectService.saveTask(projectId, task);
  }

  updateTask(id: number, task: Omit<Task, 'id'>): Observable<Project> {
    const project = this.projectService.projects().find(project => project.tasks.some(item => item.id === id));
    if (!project) { this.error.set('Tâche introuvable.'); return EMPTY; }
    return this.projectService.saveTask(project.id, task, id);
  }
}
