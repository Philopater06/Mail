import { Routes } from '@angular/router';
import { ListComponent } from './list/list';
import { DetailComponent } from './detail/detail';
import { DraftsComponent } from './drafts/drafts';

export const EMAIL_ROUTES: Routes = [
  {
    // This matches 'folder/inbox', 'folder/sent', 'folder/trash', 'folder/received'
    path: 'folder/:mailbox', 
    component: ListComponent
  },
  {
    // This matches clicking on a specific email with mailbox context
    path: 'message/:mailbox/:id',
    component: DetailComponent
  }
];