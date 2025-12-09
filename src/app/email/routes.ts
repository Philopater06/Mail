import { Routes } from '@angular/router';
import { ListComponent } from './list/list';
import { DetailComponent } from './detail/detail';
import { DraftsComponent } from './drafts/drafts';

export const EMAIL_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'inbox',
    pathMatch: 'full'
  },
  {
    path: 'inbox',
    component: ListComponent
  },
  {
    path: 'folder/:folderId',
    component: ListComponent
  },
  {
    path: 'folder/:folderId/:mode',
    component: ListComponent
  },
  {
    path: 'email/:id',
    component: DetailComponent
  },
  {
    path: 'drafts',
    component: DraftsComponent
  }
];
