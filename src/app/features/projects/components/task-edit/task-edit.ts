import { Component } from '@angular/core';
import { TaskForm } from '../../../tasks/components/task-form/task-form';
import { TaskEditor } from '../task-create/task-editor';

@Component({
  selector: 'app-task-edit', standalone: true, imports: [TaskForm],
  templateUrl: '../task-create/task-create.html',
})
export class TaskEdit extends TaskEditor {}
