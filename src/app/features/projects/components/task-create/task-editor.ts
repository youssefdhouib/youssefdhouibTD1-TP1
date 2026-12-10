import { Directive, computed, effect, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TaskService } from '../../../../core/services/task.service';
import type { Project } from '../../models/project.model';
import { TaskForm, TaskFormData } from '../../../tasks/components/task-form/task-form';

@Directive()
export abstract class TaskEditor {
  // Paramètre id et donnée résolue hérités de ProjectDetails.
  readonly id = input.required<string>();
  readonly project = input.required<Project>();
  readonly taskId = input<string>();
  readonly service = inject(TaskService);
  readonly router = inject(Router);
  readonly editor = viewChild(TaskForm);
  readonly task = computed(() => this.project().tasks.find(task => task.id === Number(this.taskId())) ?? null);

  constructor() {
    effect(() => {
      if (this.taskId() !== undefined && !this.task()) void this.router.navigate(['/not-found']);
    });
  }

  save(data: TaskFormData): void {
    const operation = this.task()
      ? this.service.updateTask(this.task()!.id, data, this.project().id)
      : this.service.addTask(this.project().id, data);
    operation.subscribe(() => {
      this.editor()?.reset();
      void this.router.navigate(['/projects', this.project().id], { queryParams: { saved: 'task' } });
    });
  }

  cancel(): void { void this.router.navigate(['/projects', this.project().id]); }
}
