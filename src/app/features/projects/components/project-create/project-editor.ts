import { Directive, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../../../core/services/project.service';
import type { Project } from '../../models/project.model';
import { ProjectForm } from '../project-form/project-form';

// Logique commune aux deux pages ; le formulaire existant du TP6 reste réutilisé.
@Directive()
export abstract class ProjectEditor {
  readonly project = input<Project | null>(null);
  readonly service = inject(ProjectService);
  readonly router = inject(Router);
  readonly editor = viewChild(ProjectForm);
  private saved = false;

  hasUnsavedChanges(): boolean { return !this.saved && !!this.editor()?.isDirty(); }

  save(data: Omit<Project, 'id' | 'tasks'>): void {
    const existing = this.project();
    const operation = existing ? this.service.updateProject(existing.id, data) : this.service.addProject(data);
    operation.subscribe(saved => {
      this.saved = true;
      this.editor()?.reset();
      void this.router.navigate(['/projects', saved.id], { queryParams: { saved: 'project' } });
    });
  }

  cancel(): void {
    void this.router.navigate(this.project() ? ['/projects', this.project()!.id] : ['/projects']);
  }
}
