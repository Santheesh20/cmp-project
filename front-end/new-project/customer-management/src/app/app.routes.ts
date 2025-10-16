import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard';
import { AddCustomerComponent } from './add-customer/add-customer';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'add-customer', component: AddCustomerComponent }
];