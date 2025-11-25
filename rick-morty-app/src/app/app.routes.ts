import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Characters } from './components/characters/characters';
import { CharacterDetail } from './components/character-detail/character-detail';
import { Episodes } from './components/episodes/episodes';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'characters', component: Characters },
  { path: 'character/:id', component: CharacterDetail },
  { path: 'episodes', component: Episodes },
  { path: '**', redirectTo: '/home' }
];
