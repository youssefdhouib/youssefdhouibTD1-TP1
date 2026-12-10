import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import type { TaskStatus } from '../../models/task.model';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list', standalone: true,
  imports: [ProjectCard, EmptyState, FormsModule, RouterLink],
  templateUrl: './project-list.html',
})
export class ProjectList implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly tasks = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly loading = this.projectService.loading;
  readonly error = this.projectService.error;
  readonly projects = this.projectService.projects;
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  // L'URL est la source de la recherche : actualiser la page conserve ?q=...
  readonly searchTerm = computed(() => this.query().get('q') ?? '');
  readonly resolverError = computed(() => this.query().has('loadError'));
  readonly filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    return this.projects().filter(project => project.name.toLowerCase().includes(term));
  });

  ngOnInit(): void { this.loadProjects(); }
  loadProjects(): void { this.projectService.getProjects().subscribe(); }
  onSearchTermChange(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route, queryParams: { q: value || null, loadError: null },
      queryParamsHandling: 'merge', replaceUrl: true,
    });
  }
  deleteProject(id: number): void { this.projectService.deleteProject(id).subscribe(); }
  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.tasks.changeStatus(event.projectId, event.taskId, event.status).subscribe();
  }
  onTaskDelete(event: { projectId: number; taskId: number }): void {
    this.tasks.deleteTask(event.projectId, event.taskId).subscribe();
  }
}
