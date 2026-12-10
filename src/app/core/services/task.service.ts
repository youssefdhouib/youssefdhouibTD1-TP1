import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable, switchMap } from 'rxjs';
import { ProjectService } from './project.service';
import type { Task, TaskStatus } from '../../features/projects/models/task.model';
import type { Project } from '../../features/projects/models/project.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly projectService = inject(ProjectService);
  readonly loading = this.projectService.loading;
  readonly error = this.projectService.error;

  changeStatus(projectId: number, id: number, status: TaskStatus): Observable<Project> {
    const task = this.projectService.projects().find(p => p.id === projectId)?.tasks.find(task => task.id === id);
    if (!task) { this.error.set('Tâche introuvable.'); return EMPTY; }
    return this.projectService.saveTask(projectId, { ...task, status }, id);
  }

  deleteTask(projectId: number, id: number): Observable<Project> {
    return this.projectService.deleteTask(projectId, id);
  }

  // Les tâches sont imbriquées dans db.json : PATCH du projet contenant tasks.
  // Réutilise le traitement HTTP/RxJS et le signal de ProjectService.
  addTask(projectId: number, task: Omit<Task, 'id'>): Observable<Project> {
    // Une arrivée directe par URL peut n'avoir chargé qu'un projet.
    // Charger la liste permet de choisir un id unique parmi toutes les tâches.
    return this.projectService.getProjects().pipe(
      switchMap(() => this.projectService.saveTask(projectId, task)),
    );
  }

  updateTask(id: number, task: Omit<Task, 'id'>, projectId?: number): Observable<Project> {
    const project = this.projectService.projects().find(project =>
      (projectId === undefined || project.id === projectId) && project.tasks.some(item => item.id === id));
    if (!project) { this.error.set('Tâche introuvable.'); return EMPTY; }
    return this.projectService.saveTask(project.id, task, id);
  }
}
