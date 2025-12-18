import { Routes } from '@angular/router';
import { LabelListComponent } from './list/list';

export const labelRoutes: Routes = [
  {
    path: ':labelName',
    component: LabelListComponent
  }
];
