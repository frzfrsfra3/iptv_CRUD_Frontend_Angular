import { Routes } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { DefaultLayout } from './layouts/default-layout/default-layout';

export const authGuard = () => {
  const router = inject(Router);
  // Check if localStorage is available (browser only)
  const isBrowser = typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  const token = isBrowser ? localStorage.getItem('token') : null;
  return token ? true : router.createUrlTree(['/login']);
};

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then(m => m.Login)
  },
  {
    path: '',
    canActivate: [authGuard],
    component: DefaultLayout,
    children: [
      { path: '', redirectTo: 'ip-tv', pathMatch: 'full' },
      {
        path: 'ip-tv',
        loadComponent: () => import('./pages/ip-tv/index/index').then(m => m.Index)
      },
      {
        path: 'ip-tv/add',
        loadComponent: () => import('./pages/ip-tv/add/add').then(m => m.Add)
      },
      {
        path: 'ip-tv/edit/:id',
        loadComponent: () => import('./pages/ip-tv/edit/edit.component').then(m => m.IpTvEditComponent)
      },
      {
        path: 'ip-tv/activate/:id',
        loadComponent: () => import('./pages/ip-tv/activate/activate.component').then(m => m.IpTvActivateComponent)
      },
      {
        path: 'ip-tv/filtered/pending',
        loadComponent: () => import('./pages/ip-tv/filtered/pending/pending').then(m => m.PendingComponent)
      },
      {
        path: 'ip-tv/profiles',
        loadComponent: () => import('./pages/ip-tv/profiles/index/index').then(m => m.ProfilesIndexComponent)
      },
      {
        path: 'ip-tv/profiles/add',
        loadComponent: () => import('./pages/ip-tv/profiles/add/add').then(m => m.ProfilesAddComponent)
      },
      {
        path: 'ip-tv/profiles/edit/:id',
        loadComponent: () => import('./pages/ip-tv/profiles/edit/edit.component').then(m => m.ProfilesEditComponent)
      },
      {
        path: 'ip-tv/streams',
        loadComponent: () => import('./pages/ip-tv/streams/index/index').then(m => m.StreamsIndexComponent)
      },
      {
        path: 'ip-tv/streams/add',
        loadComponent: () => import('./pages/ip-tv/streams/add/add').then(m => m.StreamsAddComponent)
      },
      {
        path: 'ip-tv/streams/watch',
        loadComponent: () => import('./pages/ip-tv/streams/watch/watch').then(m => m.Watch)
      }
    ]
  }
];