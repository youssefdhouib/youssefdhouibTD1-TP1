import { Component, OnInit, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { notOnlyWhitespace, notPastDate, completedTaskNeedsDate } from '../../../../shared/validators/task.validators';
import { UserService } from '../../../../core/services/user.service';
import type { User } from '../../../users/models/user.model';
import type { Task, TaskPriority, TaskStatus } from '../../../projects/models/task.model';

export type TaskFormData = Omit<Task, 'id'>;

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
})
export class TaskForm implements OnInit {
  readonly task = input<Task | null>(null);
  readonly saving = input(false);
  readonly taskSubmit = output<TaskFormData>();
  readonly cancelled = output<void>();
  private readonly fb = inject(FormBuilder);
  readonly userService = inject(UserService);
  readonly users = signal<User[]>([]);

  // FormBuilder construit un FormGroup typé contenant les FormControl.
  readonly form = this.fb.group({
    title: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3), notOnlyWhitespace]),
    description: this.fb.nonNullable.control('', Validators.maxLength(200)),
    priority: this.fb.nonNullable.control<TaskPriority>('Moyenne', Validators.required),
    status: this.fb.nonNullable.control<TaskStatus>('En attente', Validators.required),
    dueDate: this.fb.nonNullable.control('', [Validators.required, notPastDate]),
    assigneeId: this.fb.control<number | null>(null),
  }, { validators: completedTaskNeedsDate });

  constructor() {
    effect(() => {
      const task = this.task();
      this.form.reset();
      // patchValue préremplit le formulaire sans modifier la tâche reçue.
      if (task) this.form.patchValue({ ...task, description: task.description ?? '', dueDate: task.dueDate ?? '', assigneeId: task.assigneeId ?? null });
    });
  }

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    this.userService.getUsers().subscribe(users => this.users.set(users));
  }

  invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  onSubmit(): void {
    if (this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { assigneeId, ...values } = this.form.getRawValue();
    const data: TaskFormData = { ...values, title: values.title.trim(), ...(assigneeId === null ? {} : { assigneeId }) };
    console.log('Tâche soumise :', data);
    // Le parent enregistre ; le reset n'intervient qu'après succès HTTP.
    this.taskSubmit.emit(data);
  }

  reset(): void { this.form.reset(); }
}
