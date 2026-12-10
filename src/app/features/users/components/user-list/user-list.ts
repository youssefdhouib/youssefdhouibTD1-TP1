import {
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TaskService } from '../../../../core/services/task.service';
import { ProjectService } from '../../../../core/services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { EmptyState } from '../../../../shared/components/empty-state/empty-state';

import type { TaskStatus } from '../../../projects/models/task.model';
import { ProjectStore } from '../../../projects/state/project.store';
import type { User } from '../../models/user.model';
import { UserCard } from '../user-card/user-card';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [FormsModule, UserCard, EmptyState],
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {
  private readonly tasks = inject(TaskService);
  private readonly userService = inject(UserService);
  private readonly projectService = inject(ProjectService);
  private readonly projectStore = inject(ProjectStore);
  readonly loading = computed(() => this.projectService.loading() || this.userService.loading());
  readonly error = computed(() => this.projectService.error() || this.userService.error());

  readonly users = signal<User[]>([]);
  // Les deux vues partagent le même signal pour conserver leurs modifications.
  readonly projects = this.projectStore.projects;
  readonly searchTerm = signal('');

  readonly filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();

    return this.users().filter((user) =>
      [user.name, user.email, user.role].some((value) =>
        value.toLowerCase().includes(term),
      ),
    );
  });

  ngOnInit(): void {
    console.log('[UserList] ProjectService id :', this.projectService.id);
    this.loadData();
  }

  loadData(): void {
    this.userService.getUsers().subscribe((users) => {
      this.users.set(users);
    });

    this.projectService.getProjects().subscribe();
  }

  // Mise à jour immuable du projet et de la tâche, comme dans ProjectList.
  onTaskStatusChange(event: { projectId: number; taskId: number; status: TaskStatus }): void {
    this.tasks.changeStatus(event.projectId, event.taskId, event.status).subscribe();
  }

  onSearchTermChange(value: string): void {
    this.searchTerm.set(value);
  }

  // La suppression met aussi à jour les compteurs et l'autre vue via le store partagé.
  onTaskDelete(event: { projectId: number; taskId: number }): void {
    this.tasks.deleteTask(event.projectId, event.taskId).subscribe();
  }

}
