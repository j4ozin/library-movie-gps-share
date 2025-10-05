import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, delay } from 'rxjs/operators';
import { GeolocationService, GeolocationCoordinates } from './geolocation.service';

export interface Cinema {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
  phone?: string;
  website?: string;
  rating?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CinemaService {

  // Dados simulados de cinemas (em uma aplicação real, isso viria de uma API)
  private simulatedCinemas: Cinema[] = [
    {
      id: '1',
      name: 'Cinemark Shopping Recife',
      address: 'Rua Padre Carapuceiro, 777 - Boa Viagem, Recife - PE',
      latitude: -8.1180,
      longitude: -34.9036,
      phone: '(81) 3465-6900',
      website: 'https://www.cinemark.com.br',
      rating: 4.2
    },
    {
      id: '2',
      name: 'UCI Cinemas RioMar',
      address: 'Av. República do Líbano, 251 - Pina, Recife - PE',
      latitude: -8.0889,
      longitude: -34.8941,
      phone: '(81) 3327-8600',
      rating: 4.0
    },
    {
      id: '3',
      name: 'Moviecom Guararapes',
      address: 'Av. Barreto de Menezes, 800 - Piedade, Jaboatão dos Guararapes - PE',
      latitude: -8.1123,
      longitude: -35.0186,
      phone: '(81) 3342-4600',
      rating: 3.8
    },
    {
      id: '4',
      name: 'Cinesystem Plaza Shopping Casa Forte',
      address: 'Rua Dr. João Santos Filho, 255 - Casa Forte, Recife - PE',
      latitude: -8.0379,
      longitude: -34.9207,
      phone: '(81) 3268-1020',
      rating: 3.9
    },
    {
      id: '5',
      name: 'Cinépolis Shopping Tacaruna',
      address: 'Av. Governador Agamenon Magalhães, 153 - Santo Amaro, Recife - PE',
      latitude: -8.0356,
      longitude: -34.8987,
      phone: '(81) 3878-4200',
      rating: 4.1
    },
    {
      id: '6',
      name: 'Cinema da Fundaj',
      address: 'Rua Henrique Dias, 609 - Derby, Recife - PE',
      latitude: -8.0479,
      longitude: -34.8936,
      phone: '(81) 3073-6387',
      rating: 4.5
    }
  ];

  constructor(private geolocationService: GeolocationService) {}

  // Buscar cinemas próximos baseado na localização
  findNearbycinemas(userLocation: GeolocationCoordinates, radiusKm: number = 20): Observable<Cinema[]> {
    return of(this.simulatedCinemas).pipe(
      map(cinemas => {
        // Calcular distância e filtrar por raio
        const nearbyCinemas = cinemas
          .map(cinema => ({
            ...cinema,
            distance: this.geolocationService.calculateDistance(
              userLocation.latitude,
              userLocation.longitude,
              cinema.latitude,
              cinema.longitude
            )
          }))
          .filter(cinema => cinema.distance! <= radiusKm)
          .sort((a, b) => a.distance! - b.distance!);

        return nearbyCinemas;
      }),
      delay(500) // Simular delay de API
    );
  }

  // Buscar cinemas por cidade (fallback quando geolocalização não disponível)
  findCinemasByCity(city: string): Observable<Cinema[]> {
    return of(this.simulatedCinemas).pipe(
      map(cinemas => {
        // Filtrar cinemas que contenham a cidade no endereço
        return cinemas.filter(cinema => 
          cinema.address.toLowerCase().includes(city.toLowerCase())
        );
      }),
      delay(300)
    );
  }

  // Obter detalhes de um cinema específico
  getCinemaDetails(cinemaId: string): Observable<Cinema | null> {
    return of(this.simulatedCinemas).pipe(
      map(cinemas => cinemas.find(cinema => cinema.id === cinemaId) || null),
      delay(200)
    );
  }

  // Gerar link do Google Maps para o cinema
  getGoogleMapsLink(cinema: Cinema): string {
    return `https://www.google.com/maps/search/?api=1&query=${cinema.latitude},${cinema.longitude}`;
  }

  // Gerar link de direções no Google Maps
  getDirectionsLink(cinema: Cinema, userLocation?: GeolocationCoordinates): string {
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.latitude},${userLocation.longitude}/${cinema.latitude},${cinema.longitude}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${cinema.latitude},${cinema.longitude}`;
  }
}