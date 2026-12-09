import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  KeyValuePipe,
  NgStyle,
  PercentPipe,
  UpperCasePipe,
} from '@angular/common';
import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ProjectService } from '../../../../core/services/project.service';
import { TaskService } from '../../../../core/services/task.service';
import { TaskForm, TaskFormData } from '../../../tasks/components/task-form/task-form';
import type { Task } from '../../models/task.model';
import { FavoritesService } from '../../../../core/services/favorites.service';
import type { Project } from '../../models/project.model';
import type { TaskStatus } from '../../models/task.model';
import { TaskList } from '../task-list/task-list';
import { HighlightDirective } from '../../../../shared/directives/highlight.directive';

@Component({
  selector: 'app-project-card',
  standalone: true,
  // Les pipes Angular utilisés dans le template doivent être importés
  // car ce composant est standalone.
  imports: [
    TaskList,
    TaskForm,
    UpperCasePipe,
    DatePipe,
    CurrencyPipe,
    PercentPipe,
    DecimalPipe,
    KeyValuePipe,
    NgStyle,
    HighlightDirective,
  ],
  templateUrl: './project-card.html',
  host: { class: 'block h-full' },
})
export class ProjectCard {
  readonly projectService = inject(ProjectService);
  readonly taskService = inject(TaskService);
  readonly taskMessage = signal('');
  readonly projectEdit = output<Project>();
  readonly taskFormOpen = signal(false);
  readonly editingTask = signal<Task | null>(null);

  openTaskForm(task: Task | null = null): void {
    this.taskMessage.set('');
    this.editingTask.set(task);
    this.taskFormOpen.set(true);
  }

  saveTask(data: TaskFormData, editor: TaskForm): void {
    // Le parent traite l'output de TaskForm et ferme le formulaire après succès.
    const existing = this.editingTask();
    const operation = existing ? this.taskService.updateTask(existing.id, data) : this.taskService.addTask(this.project().id, data);
    operation.subscribe(() => {
      editor.reset();
      this.taskFormOpen.set(false);
      this.editingTask.set(null);
      this.taskMessage.set('Tâche enregistrée avec succès.');
    });
  }
  readonly favoritesService = inject(FavoritesService);
  // Required input: ProjectList passes one project with [project].
  readonly project = input.required<Project>();
  // Output event: sends the selected Project object back to ProjectList.
  readonly projectSelected = output<Project>();
  readonly taskDelete = output<{ projectId: number; taskId: number }>();

  readonly taskStatusChange = output<{ projectId: number; taskId: number; status: TaskStatus }>();

  // Transmet l'événement à ProjectList en précisant le projet concerné.
  onTaskStatusChange(event: { taskId: number; status: TaskStatus }): void {
    this.taskStatusChange.emit({ ...event, projectId: this.project().id });
  }

  // Recompte automatiquement les tâches terminées quand le projet change.
  readonly completedTaskCount = computed(() =>
    this.project().tasks.filter(task => task.status === 'Terminé').length
  );

  // Le taux dépend du compteur computed, lui-même dépendant du signal project.
  // La valeur 0 évite une division par zéro pour un projet sans tâche.
  readonly completionRate = computed(() => {
    const tasks = this.project().tasks;
    if (tasks.length === 0) {
      return 0;
    }

    return this.completedTaskCount() / tasks.length;
  });

  // L'accesseur choisit la couleur de la barre à partir du pourcentage réel.
  get barColor(): string {
    const percentage = this.completionRate() * 100;
    if (percentage < 34) {
      return '#ef4444';
    }
    if (percentage <= 66) {
      return '#f59e0b';
    }
    return '#22c55e';
  }

  // Calcule le coût moyen d'une tâche à partir du budget du projet.
  readonly averageTaskCost = computed(() => {
    const project = this.project();
    return project.tasks.length === 0 ? 0 : project.budget / project.tasks.length;
  });

  // Regroupe le nombre de tâches par priorité pour l'affichage avec keyvalue.
  readonly tasksByPriority = computed(() => {
    const counts = { Haute: 0, Moyenne: 0, Basse: 0 };

    for (const task of this.project().tasks) {
      counts[task.priority]++;
    }

    return counts;
  });

  // Called by the button click; read the input signal with project() and emit it.
  selectProject(): void {
    this.projectSelected.emit(this.project());
  }
}
