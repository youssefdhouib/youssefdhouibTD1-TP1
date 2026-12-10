import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import type { Project } from '../../models/project.model';
import type { TaskStatus } from '../../models/task.model';
import { ProjectCard } from '../project-card/project-card';
import { CommentForm } from '../comment-form/comment-form';

@Component({
  selector: 'app-project-details', standalone: true,
  imports: [ProjectCard, RouterLink, RouterOutlet, CommentForm],
  templateUrl: './project-details.html',
})
export class ProjectDetails {
  readonly id = input.required<string>();
  // Injecté par resolve: { project: projectResolver }, aucun chargement ici.
  readonly project = input.required<Project>();
  readonly service = inject(ProjectService);
  readonly tasks = inject(TaskService);
  private readonly route = inject(ActivatedRoute);
  readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  readonly currentProject = computed(() => this.service.projects().find(p => p.id === this.project().id) ?? this.project());

  changeStatus(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.tasks.changeStatus(event.projectId, event.taskId, event.status).subscribe();
  }
  deleteTask(event: { projectId: number; taskId: number }): void {
    this.tasks.deleteTask(event.projectId, event.taskId).subscribe();
  }
}
