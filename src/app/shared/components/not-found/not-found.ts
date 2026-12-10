import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found', standalone: true, imports: [RouterLink],
  template: `<section class="rounded-2xl bg-white px-6 py-16 text-center shadow-sm">
    <p class="text-sm font-bold uppercase tracking-widest text-blue-700">Erreur 404</p>
    <h2 class="mt-3 text-3xl font-bold text-slate-950">Page introuvable</h2>
    <p class="mt-3 text-slate-600">Cette page ou cet élément n'existe pas.</p>
    <a routerLink="/projects" class="mt-6 inline-block rounded-lg bg-blue-700 px-5 py-3 text-white">Retour aux projets</a>
  </section>`,
})
export class NotFound {}
