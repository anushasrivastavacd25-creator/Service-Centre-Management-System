import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { JobCards } from './components/job-cards/job-cards';
import { Customers } from './components/customers/customers';
import { Vehicles } from './components/vehicles/vehicles';
import { Bookings } from './components/bookings/bookings';
import { Technicians } from './components/technicians/technicians';
import { Login } from './components/login/login';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'login', component: Login, canActivate: [guestGuard], title: 'Sign in - PitLog' },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard], title: 'Dashboard - PitLog' },
  { path: 'job-cards', component: JobCards, canActivate: [authGuard], title: 'Job cards - PitLog' },
  { path: 'customers', component: Customers, canActivate: [authGuard], title: 'Customers - PitLog' },
  { path: 'vehicles', component: Vehicles, canActivate: [authGuard], title: 'Vehicles - PitLog' },
  { path: 'bookings', component: Bookings, canActivate: [authGuard], title: 'Bookings - PitLog' },
  { path: 'technicians', component: Technicians, canActivate: [authGuard], title: 'Technicians - PitLog' },
  { path: '**', redirectTo: 'dashboard' }
];
