import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private readonly CACHE_NAME = 'library-movie-cache-v1';
  private readonly MOVIES_CACHE = 'movies-data';

  constructor() {}

  // Cache para dados de filmes
  async cacheMovieData(key: string, data: any): Promise<void> {
    try {
      localStorage.setItem(`${this.MOVIES_CACHE}-${key}`, JSON.stringify({
        data,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.warn('Erro ao salvar no cache:', error);
    }
  }

  // Recuperar dados do cache
  getCachedMovieData(key: string): any | null {
    try {
      const cached = localStorage.getItem(`${this.MOVIES_CACHE}-${key}`);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        // Cache válido por 1 hora
        if (Date.now() - timestamp < 60 * 60 * 1000) {
          return data;
        }
      }
    } catch (error) {
      console.warn('Erro ao recuperar do cache:', error);
    }
    return null;
  }

  // Limpar cache antigo
  clearOldCache(): void {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(this.MOVIES_CACHE)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const { timestamp } = JSON.parse(cached);
            // Remove cache mais antigo que 24 horas
            if (Date.now() - timestamp > 24 * 60 * 60 * 1000) {
              localStorage.removeItem(key);
            }
          }
        } catch {
          localStorage.removeItem(key);
        }
      }
    });
  }
}