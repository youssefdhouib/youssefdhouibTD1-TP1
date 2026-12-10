import { Component, effect, input, output, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import type { Project } from '../../models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-form.html',
})
export class ProjectForm {
  // Le parent fournit un projet pour modifier, ou null pour créer.
  readonly existingProject = input<Project | null>(null);
  readonly saving = input(false);
  readonly projectSubmit = output<Omit<Project, 'id' | 'tasks'>>();
  readonly cancelled = output<void>();
  private readonly form = viewChild<NgForm>('projectForm');
  // Le guard interroge le formulaire, sans accéder à ses détails internes.
  isDirty(): boolean { return !!this.form()?.dirty; }

  constructor() {
    effect(() => {
      const existing = this.existingProject();
      this.project = existing
        ? { name: existing.name, description: existing.description, status: existing.status, startDate: existing.startDate, budget: existing.budget }
        : { name: '', description: '', status: '', startDate: '', budget: null };
      this.resetControls();
    });
  }

  // Les valeurs de ngForm suivent les deux groupes du template.
  private resetControls(): void {
    const { budget, ...general } = this.project;
    this.form()?.resetForm({ general, financial: { budget } });
  }

  reset(): void {
    this.project = { name: '', description: '', status: '', startDate: '', budget: null };
    this.resetControls();
  }
  // ngModel synchronise les champs avec cet objet.
  project: { name: string; description: string; status: Project['status'] | ''; startDate: string; budget: number | null } = {
    name: '', description: '', status: '', startDate: '', budget: null,
  };
  // Exclut zéro tout en acceptant chaque nombre strictement positif.
  readonly minimumBudget = Number.MIN_VALUE;

  onSubmit(form: NgForm): void {
    // Protège aussi la méthode si elle est appelée sans passer par le bouton.
    if (form.invalid) {
      form.form.markAllAsTouched();
      return;
    }

    if (this.saving() || !this.project.status || this.project.budget === null) return;
    // Le parent enregistre ; le formulaire reste rempli si l'API échoue.
    console.log('Projet soumis :', { ...this.project });

    this.projectSubmit.emit({ ...this.project, status: this.project.status, budget: this.project.budget });
  }
}
