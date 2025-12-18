import { Routes } from '@angular/router';
import { ListComponent } from './list/list';
import { DetailComponent } from './detail/detail';
import { DraftsComponent } from './drafts/drafts';

export const EMAIL_ROUTES: Routes = [
  {

    path: 'folder/:mailbox', 
    component: ListComponent
  },
  {

    path: 'message/:mailbox/:id',
    component: DetailComponent
  },
  {

    path: 'label',
    loadChildren: () => import('../label/routes').then(m => m.labelRoutes)
  },
  {

    path: 'email/label/:labelName/:id',
    component: DetailComponent
  }
];