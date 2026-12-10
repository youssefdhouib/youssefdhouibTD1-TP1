import {
  ApplicationConfig,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withRouterConfig } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({
      anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled',
    }), withRouterConfig({
      paramsInheritanceStrategy: 'always',
    })),
    provideHttpClient(),
    {
      provide: LOCALE_ID,
      useValue: 'fr-FR',
    },
  ],
};
