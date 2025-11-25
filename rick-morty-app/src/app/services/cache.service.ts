import { Injectable } from '@angular/core';
import { Observable, of, shareReplay } from 'rxjs';

interface CacheEntry<T> {
  data: Observable<T>;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

  get<T>(key: string): Observable<T> | null {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set<T>(key: string, data: Observable<T>): Observable<T> {
    const cached = data.pipe(shareReplay(1));
    this.cache.set(key, {
      data: cached,
      timestamp: Date.now()
    });
    return cached;
  }

  clear(): void {
    this.cache.clear();
  }

  clearKey(key: string): void {
    this.cache.delete(key);
  }
}
