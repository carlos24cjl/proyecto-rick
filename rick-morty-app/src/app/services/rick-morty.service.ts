import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Character, CharacterResponse } from '../models/character.model';
import { Episode, EpisodeResponse } from '../models/episode.model';
import { CacheService } from './cache.service';

@Injectable({
  providedIn: 'root'
})
export class RickMortyService {
  private apiUrl = 'https://rickandmortyapi.com/api';
  private http = inject(HttpClient);
  private cache = inject(CacheService);

  // Obtener todos los personajes con paginación y filtros
  getCharacters(page: number = 1, filters?: {
    status?: string;
    species?: string;
    gender?: string;
  }): Observable<CharacterResponse> {
    let url = `${this.apiUrl}/character?page=${page}`;
    
    if (filters?.status) url += `&status=${filters.status}`;
    if (filters?.species) url += `&species=${filters.species}`;
    if (filters?.gender) url += `&gender=${filters.gender}`;

    const cacheKey = `characters-${page}-${JSON.stringify(filters)}`;
    const cached = this.cache.get<CharacterResponse>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const request = this.http.get<CharacterResponse>(url);
    return this.cache.set(cacheKey, request);
  }

  // Buscar personajes por nombre
  searchCharacters(name: string, page: number = 1): Observable<CharacterResponse> {
    const url = `${this.apiUrl}/character?name=${name}&page=${page}`;
    return this.http.get<CharacterResponse>(url);
  }

  // Obtener un personaje por ID
  getCharacterById(id: number): Observable<Character> {
    const cacheKey = `character-${id}`;
    const cached = this.cache.get<Character>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const request = this.http.get<Character>(`${this.apiUrl}/character/${id}`);
    return this.cache.set(cacheKey, request);
  }

  // Obtener episodios
  getEpisodes(page: number = 1): Observable<EpisodeResponse> {
    const cacheKey = `episodes-${page}`;
    const cached = this.cache.get<EpisodeResponse>(cacheKey);
    
    if (cached) {
      return cached;
    }

    const request = this.http.get<EpisodeResponse>(`${this.apiUrl}/episode?page=${page}`);
    return this.cache.set(cacheKey, request);
  }

  // Obtener episodio por ID
  getEpisodeById(id: number): Observable<Episode> {
    return this.http.get<Episode>(`${this.apiUrl}/episode/${id}`);
  }

  // Obtener episodio por URL
  getEpisodeByUrl(url: string): Observable<Episode> {
    return this.http.get<Episode>(url);
  }
}
