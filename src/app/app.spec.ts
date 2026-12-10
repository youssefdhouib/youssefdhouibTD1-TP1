import { HttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideRouter, Router, withComponentInputBinding, withRouterConfig } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { firstValueFrom, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';
import { ProjectService } from './core/services/project.service';
import { UserService } from './core/services/user.service';
import { ProjectCreate } from './features/projects/components/project-create/project-create';
import type { Project } from './features/projects/models/project.model';
import { emailExistsValidator } from './shared/validators/email-exists.validator';

const seed: Project[] = [
  { id: 1, name: 'Projet Alpha', description: 'Premier projet de test', status: 'En cours',
    startDate: '2026-09-01', budget: 1000,
    tasks: [{ id: 1, title: 'Tâche Alpha', priority: 'Haute', status: 'En attente', dueDate: '2099-01-01' }] },
  { id: 2, name: 'Projet Beta', description: 'Deuxième projet de test', status: 'En attente',
    startDate: '2026-09-10', budget: 2000, tasks: [] },
];

describe('TP7 — navigation et protections', () => {
  let harness: RouterTestingHarness;
  let projects: ReturnType<typeof signal<Project[]>>;
  let getProjectById: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    projects = signal(structuredClone(seed));
    getProjectById = vi.fn((id: number) => {
      const project = projects().find(item => item.id === id);
      return project ? of(project) : throwError(() => ({ status: 404 }));
    });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes, withComponentInputBinding(), withRouterConfig({ paramsInheritanceStrategy: 'always' })),
        { provide: ProjectService, useValue: {
          projects, loading: signal(false), error: signal(null),
          getProjects: () => of(projects()), getProjectById,
        } },
        { provide: UserService, useValue: {
          loading: signal(false), error: signal(null),
          getUsers: () => of([{ id: 1, name: 'Amira Ben Salah', email: 'amira@taskflow.tn', role: 'Développeur', active: true }]),
          getUserById: (id: number) => of({ id, name: 'Utilisateur ' + id, email: 'user@example.com', role: 'Testeur', active: true }),
        } },
        // Seuls les commentaires font encore appel à HTTP dans ces tests de navigation.
        { provide: HttpClient, useValue: { get: () => of([]) } },
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.restoreAllMocks());

  it('affiche la navigation dans la racine', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('TaskFlow');
    expect(page.querySelector('nav a[href="/favorites"]')?.textContent).toContain('Favoris (0)');
    expect(page.querySelector('router-outlet')).toBeTruthy();
    expect(page.querySelector('app-view-toggle')).toBeNull();
  });

  it('redirige la racine vers la liste des projets', async () => {
    await harness.navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/projects');
    expect(harness.routeNativeElement?.querySelectorAll('app-project-card').length).toBe(2);
  });

  it('restaure la recherche depuis le query param et gère zéro résultat', async () => {
    await harness.navigateByUrl('/projects?q=beta');
    expect(harness.routeNativeElement?.querySelectorAll('app-project-card').length).toBe(1);
    expect(harness.routeNativeElement?.textContent).toContain('PROJET BETA');
    await harness.navigateByUrl('/projects?q=inconnu');
    expect(harness.routeNativeElement?.textContent).toContain('Aucun projet ne correspond');
  });

  it('traite new comme un chemin fixe et non comme un id', async () => {
    await harness.navigateByUrl('/projects/new', ProjectCreate);
    expect(harness.routeNativeElement?.querySelector('app-project-form')).toBeTruthy();
    expect(getProjectById).not.toHaveBeenCalled();
  });

  it('actualise le détail quand le paramètre id change', async () => {
    await harness.navigateByUrl('/projects/1');
    expect(harness.routeNativeElement?.textContent).toContain('PROJET ALPHA');
    await harness.navigateByUrl('/projects/2');
    expect(harness.routeNativeElement?.textContent).toContain('PROJET BETA');
    expect(harness.routeNativeElement?.textContent).not.toContain('Tâche Alpha');
    expect(getProjectById).toHaveBeenCalledWith(1);
    expect(getProjectById).toHaveBeenCalledWith(2);
  });

  it('hérite du projet et préremplit le formulaire de tâche dans le second outlet', async () => {
    await harness.navigateByUrl('/projects/1/tasks/1/edit');
    const page = harness.routeNativeElement!;
    expect(page.querySelector('app-project-card')).toBeTruthy();
    expect(page.querySelector('app-task-form')).toBeTruthy();
    expect(page.querySelector<HTMLInputElement>('app-task-form input[formControlName="title"]')?.value).toBe('Tâche Alpha');
    await harness.navigateByUrl('/projects/1');
    expect(page.querySelector('app-task-form')).toBeNull();
    expect(getProjectById.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it('redirige les projets absents et les URL inconnues vers la 404', async () => {
    await harness.navigateByUrl('/projects/999999');
    expect(harness.routeNativeElement?.textContent).toContain('Page introuvable');
    await harness.navigateByUrl('/page-inconnue');
    expect(harness.routeNativeElement?.textContent).toContain('Page introuvable');
  });

  it('bloque administration puis autorise son chargement après activation', async () => {
    await harness.navigateByUrl('/admin');
    expect(TestBed.inject(Router).url).toBe('/projects');
    TestBed.inject(AuthService).isAdmin.set(true);
    await harness.navigateByUrl('/admin/users');
    expect(harness.routeNativeElement?.textContent).toContain('Administration des utilisateurs');
  });

  it('conserve un formulaire modifié si la sortie est refusée, puis autorise la sortie confirmée', async () => {
    await harness.navigateByUrl('/projects/new', ProjectCreate);
    const input = harness.routeNativeElement!.querySelector<HTMLInputElement>('input')!;
    input.value = 'Projet non enregistré';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    harness.detectChanges();
    await harness.fixture.whenStable();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await harness.navigateByUrl('/users');
    expect(confirm).toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/projects/new');
    expect(input.value).toBe('Projet non enregistré');
    confirm.mockReturnValue(true);
    await harness.navigateByUrl('/users');
    expect(TestBed.inject(Router).url).toBe('/users');
  });
});

describe('TP7 — validation asynchrone des commentaires', () => {
  it('refuse une adresse existante sans tenir compte de la casse', async () => {
    const users = { getUsers: () => of([{ email: 'amira@taskflow.tn' }]) } as unknown as UserService;
    const result = emailExistsValidator(users)(new FormControl('AMIRA@taskflow.tn'));
    expect(await firstValueFrom(result as import('rxjs').Observable<unknown>)).toEqual({ emailExists: true });
  });

  it('accepte une adresse disponible et bloque une vérification indisponible', async () => {
    const available = { getUsers: () => of([]) } as unknown as UserService;
    const failed = { getUsers: () => throwError(() => new Error('API arrêtée')) } as unknown as UserService;
    const control = new FormControl('test@example.com');
    expect(await firstValueFrom(emailExistsValidator(available)(control) as import('rxjs').Observable<unknown>)).toBeNull();
    expect(await firstValueFrom(emailExistsValidator(failed)(control) as import('rxjs').Observable<unknown>))
      .toEqual({ validationUnavailable: true });
  });
});

