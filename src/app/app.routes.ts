import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'inbox',
    pathMatch: 'full'
  },
  {
    path: '',
    loadChildren: () => import('./email/routes').then(m => m.EMAIL_ROUTES)
  }
];
