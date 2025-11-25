import { Injectable, signal, effect } from '@angular/core';
import { Character } from '../models/character.model';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private readonly STORAGE_KEY = 'rick-morty-favorites';
  public favorites = signal<Character[]>(this.loadFromStorage());
  public favoriteIds = signal<Set<number>>(new Set());

  constructor() {
    // Inicializar IDs de favoritos
    this.favoriteIds.set(new Set(this.favorites().map(c => c.id)));
    
    // Auto-guardar cuando cambian los favoritos
    effect(() => {
      const favs = this.favorites();
      this.saveToStorage(favs);
    });
  }

  toggleFavorite(character: Character): void {
    const currentFavs = this.favorites();
    const index = currentFavs.findIndex(c => c.id === character.id);
    
    if (index > -1) {
      // Remover
      const newFavs = currentFavs.filter(c => c.id !== character.id);
      this.favorites.set(newFavs);
      const newIds = new Set(this.favoriteIds());
      newIds.delete(character.id);
      this.favoriteIds.set(newIds);
    } else {
      // Agregar
      this.favorites.set([...currentFavs, character]);
      const newIds = new Set(this.favoriteIds());
      newIds.add(character.id);
      this.favoriteIds.set(newIds);
    }
  }

  isFavorite(id: number): boolean {
    return this.favoriteIds().has(id);
  }

  getFavorites(): Character[] {
    return this.favorites();
  }

  clearFavorites(): void {
    this.favorites.set([]);
    this.favoriteIds.set(new Set());
  }

  private loadFromStorage(): Character[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(favorites: Character[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  }
}
