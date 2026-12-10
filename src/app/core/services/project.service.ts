import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { EMPTY, Observable, catchError, defer, finalize, of, shareReplay, tap } from 'rxjs';
import type { Project } from '../../features/projects/models/project.model';
import type { Task } from '../../features/projects/models/task.model';
import { ProjectStore } from '../../features/projects/state/project.store';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  // Une seule instance de ce service est partagée dans l'injecteur racine.
  readonly id = Math.random().toString(36).slice(2, 10);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private readonly http = inject(HttpClient);
  private readonly store = inject(ProjectStore);
  readonly projects = this.store.projects;
  private readonly url = 'http://localhost:3000/projects';
  private request$?: Observable<Project[]>;

  constructor() {
    console.log('[ProjectService] instance créée :', this.id);
  }

  getProjects(): Observable<Project[]> {
    // Réutilise les données chargées et partage une requête HTTP en cours.
    if (this.store.projectsLoaded) return of(this.projects());
    return this.request$ ??= defer(() => {
      this.loading.set(true);
      this.error.set(null);
      return this.http.get<Project[]>(this.url);
    }).pipe(
      tap(projects => {
        this.projects.set(projects);
        this.store.projectsLoaded = true;
      }),
      catchError(() => {
        this.error.set("Impossible de charger les projets. Vérifiez que l'API est démarrée.");
        return EMPTY;
      }),
      finalize(() => {
        this.loading.set(false);
        this.request$ = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
  }

  addProject(project: Omit<Project, 'id' | 'tasks'>): Observable<Project> {
    return this.saveProject(project);
  }

  updateProject(id: number, project: Omit<Project, 'id' | 'tasks'>): Observable<Project> {
    const existing = this.projects().find(item => item.id === id);
    if (!existing) { this.error.set('Projet introuvable.'); return EMPTY; }
    return this.saveProject(project, existing);
  }

  saveProject(data: Omit<Project, 'id' | 'tasks'>, existing?: Project | null): Observable<Project> {
    return defer(() => {
      this.loading.set(true);
      this.error.set(null);
      // PATCH préserve les tâches du projet ; POST crée un projet sans tâches.
      const { name, description, status, startDate, budget } = data;
      const fields = { name, description, status, startDate, budget };
      return existing
        ? this.http.patch<Project>(`${this.url}/${existing.id}`, fields)
        : this.http.post<Project>(this.url, { ...fields, tasks: [] });
    }).pipe(
      tap(saved => {
        this.projects.update(projects => existing
          ? projects.map(project => project.id === saved.id ? { ...project, ...saved } : project)
          : [...projects, saved]);
        if (this.store.selectedProject()?.id === saved.id) this.store.selectedProject.set(saved);
      }),
      catchError(() => {
        this.error.set("Impossible d'enregistrer le projet. Les champs ont été conservés pour réessayer.");
        return EMPTY;
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  // Toujours relire le projet pour le resolver, même au retour d'une route enfant.
  getProjectById(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.url}/${id}`).pipe(
      tap(project => this.projects.update(projects => projects.some(item => item.id === id)
        ? projects.map(item => item.id === id ? project : item)
        : [...projects, project])),
    );
  }

  saveTask(projectId: number, data: Omit<Task, 'id'>, taskId?: number): Observable<Project> {
    return defer(() => {
      this.loading.set(true);
      this.error.set(null);
      const project = this.projects().find(project => project.id === projectId);
      if (!project) throw new Error('Projet introuvable');
      // Identifiant unique dans l'application pour une nouvelle tâche.
      const id = taskId ?? Math.max(0, ...this.projects().flatMap(p => p.tasks.map(t => t.id))) + 1;
      const task: Task = { ...data, id };
      const tasks = taskId === undefined ? [...project.tasks, task] : project.tasks.map(t => t.id === taskId ? task : t);
      return this.http.patch<Project>(`${this.url}/${projectId}`, { tasks });
    }).pipe(
      tap(saved => {
        this.projects.update(projects => projects.map(project => project.id === saved.id ? saved : project));
        if (this.store.selectedProject()?.id === saved.id) this.store.selectedProject.set(saved);
      }),
      catchError(() => {
        this.error.set("Impossible d'enregistrer la tâche. Les champs ont été conservés.");
        return EMPTY;
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  deleteTask(projectId: number, taskId: number): Observable<Project> {
    return defer(() => {
      this.loading.set(true);
      this.error.set(null);
      const project = this.projects().find(project => project.id === projectId);
      if (!project) throw new Error('Projet introuvable');
      return this.http.patch<Project>(`${this.url}/${projectId}`, { tasks: project.tasks.filter(task => task.id !== taskId) });
    }).pipe(
      tap(saved => this.projects.update(projects => projects.map(project => project.id === saved.id ? saved : project))),
      catchError(() => { this.error.set('Impossible de supprimer la tâche.'); return EMPTY; }),
      finalize(() => this.loading.set(false)),
    );
  }

  deleteProject(id: number): Observable<unknown> {
    return defer(() => {
      this.loading.set(true);
      this.error.set(null);
      return this.http.delete(`${this.url}/${id}`);
    }).pipe(
      // Le signal partagé actualise les deux vues sans synchronisation manuelle.
      tap(() => {
        this.projects.update(projects => projects.filter(project => project.id !== id));
        if (this.store.selectedProject()?.id === id) this.store.selectedProject.set(null);
      }),
      catchError(() => {
        this.error.set('Impossible de supprimer le projet.');
        return EMPTY;
      }),
      finalize(() => this.loading.set(false)),
    );
  }
}

