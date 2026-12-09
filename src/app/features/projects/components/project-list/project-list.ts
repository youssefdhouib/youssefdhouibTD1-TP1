import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProjectService } from '../../../../core/services/project.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';
import type { Project } from '../../models/project.model';
import type { TaskStatus } from '../../models/task.model';
import { ProjectStore } from '../../state/project.store';
import { ProjectCard } from '../project-card/project-card';
import { ProjectForm } from '../project-form/project-form';

@Component({
  selector: 'app-project-list',
  standalone: true,
  // FormsModule enables [(ngModel)] on the search input.
  imports: [ProjectCard, ProjectForm, EmptyState, FormsModule],
  templateUrl: './project-list.html',
})
export class ProjectList implements OnInit {
  // The service supplies data; the store holds shared application state.
  private readonly projectService = inject(ProjectService);
  private readonly projectStore = inject(ProjectStore);
  readonly loading = this.projectService.loading;
  readonly error = this.projectService.error;

  // ngModel reads and updates this signal when the user types.
  readonly searchTerm = signal('');
  readonly projects = this.projectStore.projects;
  readonly selectedProject = this.projectStore.selectedProject;
  readonly editingProject = signal<Project | null>(null);
  readonly projectFormOpen = signal(false);
  readonly formMessage = signal('');

  saveProject(data: Omit<Project, 'id' | 'tasks'>, editor: ProjectForm): void {
    const existing = this.editingProject();
    const operation = existing ? this.projectService.updateProject(existing.id, data) : this.projectService.addProject(data);
    operation.subscribe(() => {
      this.editingProject.set(null);
      editor.reset();
      this.projectFormOpen.set(false);
      this.formMessage.set('Projet enregistré avec succès.');
    });
  }

  // Recalculates automatically when the search text or project list changes.
  openProjectForm(project: Project | null = null): void {
    this.editingProject.set(project);
    this.formMessage.set('');
    this.projectFormOpen.set(true);
  }

  readonly filteredProjects = computed(() => {
    // Ignore surrounding spaces and differences in letter case.
    const term = this.searchTerm().trim().toLowerCase();

    // Every name includes an empty string, so clearing the search shows all projects.
    return this.projects().filter(project =>
      project.name.toLowerCase().includes(term)
    );
  });

  ngOnInit(): void {
    console.log('[ProjectList] ProjectService id :', this.projectService.id);
    this.loadProjects();
  }

  loadProjects(): void {
    // Le service HTTP remplit le signal partagé ; le composant déclenche la requête.
    this.projectService.getProjects().subscribe();
  }

  deleteProject(id: number): void {
    this.projectService.deleteProject(id).subscribe();
  }

  // Receives the ProjectCard output event and records the selected project.
  // Seul le parent modifie les données : nouveaux objets, sans mutation des entrées.
  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.projects.update(projects => projects.map(project =>
      project.id === event.projectId
        ? {
            ...project,
            tasks: project.tasks.map(task => task.id === event.taskId
              ? { ...task, status: event.status }
              : task),
          }
        : project
    ));
  }

  onProjectSelected(project: Project): void {
    this.projectStore.selectProject(project);
    console.log(project);
  }

  // Retire la tâche du projet concerné en créant un nouveau tableau.
  onTaskDelete(event: { projectId: number; taskId: number }): void {
    this.projects.update(projects => projects.map(project =>
      project.id === event.projectId
        ? { ...project, tasks: project.tasks.filter(task => task.id !== event.taskId) }
        : project
    ));
  }
}
