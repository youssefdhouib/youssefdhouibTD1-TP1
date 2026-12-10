# Taskflow

## TP5 — Injection de dépendances et HTTP

Lancer deux terminaux à la racine du projet :

```bash
# Terminal 1 : API locale (json-server 0.17.4, compatible avec --watch)
npm run api

# Terminal 2 : application Angular
npm start
```

Application : http://localhost:4200/ — API : http://localhost:3000/projects
et http://localhost:3000/users/1.

Dans la console du navigateur, comparer les identifiants ProjectService affichés
par les composants qui le consomment : ils doivent être identiques. Le constructeur de chaque
service ne s'exécute qu'une fois par démarrage de l'application.

Les données initiales sont dans db.json. Supprimer un projet effectue une requête
DELETE et enregistre la suppression dans ce fichier. Depuis le TP7, les changements de statut et les suppressions de tâches sont également enregistrés via HTTP dans db.json.

Pour tester les erreurs, arrêter l'API avant de charger la page, puis la relancer
et cliquer sur Réessayer.

Projet de TP Angular et Tailwind CSS réalisé par **Youssef Dhouib**.

## Version 1 — Pipes

Le tag Git `v1-pipes` conserve la version du projet avant la partie directives.
Cette version comprend les vues projets et utilisateurs, les composants partagés,
les pipes intégrés Angular et les pipes personnalisés `truncate`, `initials` et `deadline`.

Pour installer les dépendances et lancer le projet :

```bash
npm ci
npm start
```

Ouvrir ensuite `http://localhost:4200/`.

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## TP7 — Routage Angular

Les formulaires du TP6 sont réutilisés dans des pages dédiées. Le routeur remplace
l'ancien affichage conditionnel des vues dans le composant racine.

| URL | Rôle |
| --- | --- |
| `/` | Redirection vers les projets |
| `/projects?q=site` | Liste et recherche conservée dans l'URL |
| `/projects/new` | Création d'un projet |
| `/projects/:id` | Détail chargé par le resolver et commentaires |
| `/projects/:id/edit` | Modification du projet |
| `/projects/:id/tasks/new` | Création d'une tâche dans le second router-outlet |
| `/projects/:id/tasks/:taskId/edit` | Modification d'une tâche |
| `/users`, `/users/:id` | Liste et profil d'un utilisateur |
| `/favorites` | Projets marqués d'une étoile |
| `/admin`, `/admin/projects`, `/admin/users` | Fonctionnalité chargée à la demande |
| Autre URL | Page 404 avec retour aux projets |

- `app.routes.ts` décrit les routes ; `app.config.ts` active la transmission aux
  inputs, l'héritage des paramètres et le défilement vers les formulaires.
- `projectResolver` charge le projet avant l'affichage, redirige les identifiants
  absents vers la 404 et se relance au retour du formulaire de tâche.
- `adminGuard` vérifie le signal de `AuthService`. Le bouton « Mode admin » est
  une simulation pédagogique en mémoire, réinitialisée au rechargement.
- `unsavedChangesGuard` demande confirmation avant de quitter un formulaire
  de projet modifié. Annuler la confirmation conserve les champs.
- Les favoris restent en mémoire pendant la navigation, comme au TP5.
- Le bonus `CommentForm` utilise un formulaire réactif, `ShowErrorDirective` et
  `emailExistsValidator`. Pour ce TP, une adresse déjà présente dans les
  utilisateurs est refusée. Une vérification indisponible bloque l'envoi.
- Les commentaires sont enregistrés dans la ressource `comments` de `db.json`.
  Les projets et leurs tâches gardent leur structure imbriquée existante.

### Vérification manuelle

1. Lancer `npm run api` et `npm start`.
2. Rechercher « mobile », actualiser : la recherche et `?q=mobile` sont conservés.
3. Ajouter une étoile et ouvrir Favoris ; retirer l'étoile pour tester l'état vide.
4. Ouvrir un projet, ajouter/modifier une tâche, enregistrer : retour au détail actualisé.
5. Modifier un formulaire de projet puis changer de page : tester les deux réponses de confirmation.
6. Ouvrir Administration sans puis avec le mode admin.
7. Tester une URL inconnue et `/projects/999999` : page 404.
8. Ajouter un commentaire avec un email disponible ; tester aussi un email utilisateur existant.
9. Dans Network, le chunk `admin-routes` apparaît à la première visite autorisée d'Administration.

`npm run build` vérifie la compilation et affiche le chunk séparé de l'administration.
`npm test -- --watch=false` exécute les tests.
