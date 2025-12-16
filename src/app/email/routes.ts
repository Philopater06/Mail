import { Routes } from '@angular/router';
import { ListComponent } from './list/list';
import { DetailComponent } from './detail/detail';
import { DraftsComponent } from './drafts/drafts';

export const EMAIL_ROUTES: Routes = [
  {
    // This matches 'folder/inbox', 'folder/sent', 'folder/trash'
    path: 'folder/:mailbox', 
    component: ListComponent
  },
  {
    // This matches clicking on a specific email
    path: 'message/:id',
    component: DetailComponent
  }
];