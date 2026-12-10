import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./features/landing/landing'), title: 'NexaBank — Banking, beautifully simple' },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login'), title: 'Log in · NexaBank' },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./features/auth/register'), title: 'Open an account · NexaBank' },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell'),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard'), title: 'Dashboard · NexaBank', data: { title: 'nav.dashboard' } },
      { path: 'accounts', loadComponent: () => import('./features/accounts/accounts'), title: 'Accounts · NexaBank', data: { title: 'nav.accounts' } },
      { path: 'transfers', loadComponent: () => import('./features/transfers/transfers'), title: 'Transfers · NexaBank', data: { title: 'nav.transfers' } },
      { path: 'upi', loadComponent: () => import('./features/upi/upi'), title: 'UPI · NexaBank', data: { title: 'nav.upi' } },
      { path: 'bills', loadComponent: () => import('./features/bills/bills'), title: 'Bill Payments · NexaBank', data: { title: 'nav.bills' } },
      { path: 'cards', loadComponent: () => import('./features/cards/cards'), title: 'Cards · NexaBank', data: { title: 'nav.cards' } },
      { path: 'savings', loadComponent: () => import('./features/savings/savings'), title: 'Savings & Goals · NexaBank', data: { title: 'nav.savings' } },
      { path: 'analytics', loadComponent: () => import('./features/analytics/analytics'), title: 'Analytics · NexaBank', data: { title: 'nav.analytics' } },
      { path: 'assistant', loadComponent: () => import('./features/assistant/assistant'), title: 'Nexa AI · NexaBank', data: { title: 'nav.assistant' } },
      { path: 'help', loadComponent: () => import('./features/help/help'), title: 'Help Center · NexaBank', data: { title: 'nav.help' } },
      { path: 'settings', loadComponent: () => import('./features/settings/settings'), title: 'Settings · NexaBank', data: { title: 'nav.settings' } },
    ],
  },
  { path: 'kit', loadComponent: () => import('./features/kit/kit'), title: 'Design system · NexaBank' },
  { path: '**', loadComponent: () => import('./features/not-found/not-found'), title: 'Page not found · NexaBank' },
];
