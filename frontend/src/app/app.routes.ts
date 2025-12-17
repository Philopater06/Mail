import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { RegisterComponent } from './register/register';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: 'inbox',
    redirectTo: 'folder/inbox',
    pathMatch: 'full'
  },
  {
    path: '',
    loadChildren: () => import('./email/routes').then(m => m.EMAIL_ROUTES)
  }
];
