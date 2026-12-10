import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectForm } from '../project-form/project-form';
import { ProjectEditor } from './project-editor';

@Component({
  selector: 'app-project-create', standalone: true,
  imports: [ProjectForm, RouterLink], templateUrl: './project-create.html',
})
export class ProjectCreate extends ProjectEditor {}
