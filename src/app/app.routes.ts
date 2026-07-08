import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/menu.component').then(m => m.MenuComponent) },
  { path: 'login', loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/register.component').then(m => m.RegisterComponent) },
  { path: 'carrello', loadComponent: () => import('./pages/cart.component').then(m => m.CartComponent) },
  { path: 'checkout', loadComponent: () => import('./pages/checkout.component').then(m => m.CheckoutComponent) },
  { path: 'ordini', canActivate: [authGuard], loadComponent: () => import('./pages/orders.component').then(m => m.OrdersComponent) },
  { path: 'badge', canActivate: [authGuard], loadComponent: () => import('./pages/badges.component').then(m => m.BadgesComponent) },
  { path: 'classifica', loadComponent: () => import('./pages/leaderboard.component').then(m => m.LeaderboardComponent) },
  { path: 'account', canActivate: [authGuard], loadComponent: () => import('./pages/account.component').then(m => m.AccountComponent) },
  { path: 'admin', canActivate: [adminGuard], loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
  { path: 'admin/ordini', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-orders.component').then(m => m.AdminOrdersComponent) },
  { path: 'admin/utenti', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-users.component').then(m => m.AdminUsersComponent) },
  { path: 'admin/impostazioni', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-settings.component').then(m => m.AdminSettingsComponent) },
  { path: '**', redirectTo: '' }
];
