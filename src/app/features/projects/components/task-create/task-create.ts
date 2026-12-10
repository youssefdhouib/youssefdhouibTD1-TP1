import { Component } from '@angular/core';
import { TaskForm } from '../../../tasks/components/task-form/task-form';
import { TaskEditor } from './task-editor';

@Component({
  selector: 'app-task-create', standalone: true, imports: [TaskForm],
  templateUrl: './task-create.html',
})
export class TaskCreate extends TaskEditor {}
