import { HttpClient } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { catchError, finalize, of, switchMap } from 'rxjs';
import { toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserService } from '../../../../core/services/user.service';
import { emailExistsValidator } from '../../../../shared/validators/email-exists.validator';
import { ShowErrorDirective } from '../../../../shared/directives/show-error.directive';

interface ProjectComment { id?: number; projectId: number; author: string; email: string; content: string; createdAt: string; }

@Component({
  selector: 'app-comment-form', standalone: true,
  imports: [ReactiveFormsModule, ShowErrorDirective, DatePipe],
  templateUrl: './comment-form.html',
})
export class CommentForm {
  readonly projectId = input.required<number>();
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);
  private readonly users = inject(UserService);
  readonly comments = signal<ProjectComment[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly form = this.fb.nonNullable.group({
    author: ['', Validators.required],
    email: this.fb.nonNullable.control('', {
      validators: [Validators.required, Validators.email],
      asyncValidators: [emailExistsValidator(this.users)],
    }),
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    toObservable(this.projectId).pipe(
      switchMap(id => {
        this.loading.set(true); this.error.set(''); this.success.set(''); this.form.reset();
        return this.http.get<ProjectComment[]>('http://localhost:3000/comments', { params: { projectId: id } }).pipe(
          catchError(() => { this.error.set('Impossible de charger les commentaires.'); return of([]); }),
          finalize(() => this.loading.set(false)),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe(comments => this.comments.set(comments));
  }

  submit(): void {
    if (this.form.invalid || this.form.pending || this.saving()) { this.form.markAllAsTouched(); return; }
    this.saving.set(true); this.error.set(''); this.success.set('');
    const data = { ...this.form.getRawValue(), projectId: this.projectId(), createdAt: new Date().toISOString() };
    this.http.post<ProjectComment>('http://localhost:3000/comments', data).pipe(
      finalize(() => this.saving.set(false)),
    ).subscribe({
      next: comment => {
        this.comments.update(comments => [...comments, comment]);
        this.form.reset();
        this.success.set('Commentaire ajouté.');
      },
      error: () => this.error.set('Impossible d’ajouter le commentaire. Vos données sont conservées.'),
    });
  }
}
