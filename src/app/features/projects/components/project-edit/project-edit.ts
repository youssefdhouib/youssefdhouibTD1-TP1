import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectForm } from '../project-form/project-form';
import { ProjectEditor } from '../project-create/project-editor';

@Component({
  selector: 'app-project-edit', standalone: true,
  imports: [ProjectForm, RouterLink], templateUrl: '../project-create/project-create.html',
})
export class ProjectEdit extends ProjectEditor {}
