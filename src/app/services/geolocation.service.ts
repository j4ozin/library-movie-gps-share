import { Injectable } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface GeolocationCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface GeolocationError {
  code: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class GeolocationService {

  constructor() {}

  // Verificar se geolocalização está disponível
  isGeolocationAvailable(): boolean {
    return 'geolocation' in navigator;
  }

  // Obter posição atual do usuário
  getCurrentPosition(): Observable<GeolocationCoordinates> {
    if (!this.isGeolocationAvailable()) {
      return of().pipe(
        map(() => {
          throw new Error('Geolocalização não disponível neste navegador');
        })
      );
    }

    return from(
      new Promise<GeolocationCoordinates>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy
            });
          },
          (error) => {
            let message = 'Erro desconhecido';
            switch (error.code) {
              case error.PERMISSION_DENIED:
                message = 'Usuário negou a solicitação de geolocalização';
                break;
              case error.POSITION_UNAVAILABLE:
                message = 'Informações de localização não disponíveis';
                break;
              case error.TIMEOUT:
                message = 'Tempo limite para obter localização excedido';
                break;
            }
            reject({ code: error.code, message });
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutos
          }
        );
      })
    ).pipe(
      catchError((error) => {
        console.error('Erro de geolocalização:', error);
        throw error;
      })
    );
  }

  // Calcular distância entre duas coordenadas (em km)
  calculateDistance(
    lat1: number, 
    lon1: number, 
    lat2: number, 
    lon2: number
  ): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  // Obter endereço aproximado das coordenadas (usando API de geocoding reverso)
  getAddressFromCoordinates(lat: number, lon: number): Observable<string> {
    // Usando uma API gratuita de geocoding reverso
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`;
    
    return from(
      fetch(url)
        .then(response => response.json())
        .then(data => {
          if (data.city && data.countryName) {
            return `${data.city}, ${data.countryName}`;
          }
          return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        })
        .catch(() => `${lat.toFixed(4)}, ${lon.toFixed(4)}`)
    );
  }
}