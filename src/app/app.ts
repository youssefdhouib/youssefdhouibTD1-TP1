import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FavoritesService } from './core/services/favorites.service';
import { AuthService } from './core/services/auth.service';
import { MultiplyPipe } from './shared/pipes/multiply-pipe';
import { ColorDirective } from './shared/directives/color.directive';

@Component({
  selector: 'app-root', standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MultiplyPipe, ColorDirective],
  styleUrl: './app.css', templateUrl: './app.html',
})
export class App {
  readonly favoritesService = inject(FavoritesService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly navigating = signal(false);

  constructor() {
    // Le routeur signale aussi le temps passé à charger le resolver et les routes lazy.
    this.router.events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationStart) this.navigating.set(true);
      if (event instanceof NavigationEnd) {
        this.navigating.set(false);
        console.log('[Navigation]', event.urlAfterRedirects);
      }
      if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.navigating.set(false);
      }
    });
  }

  toggleAdmin(): void {
    this.auth.toggle();
    if (!this.auth.isAdmin() && this.router.url.startsWith('/admin')) {
      void this.router.navigate(['/projects']);
    }
  }
}

