import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Cinema, CinemaService } from '../services/cinema.service';
import { GeolocationService, GeolocationCoordinates } from '../services/geolocation.service';

@Component({
  selector: 'app-nearby-cinemas',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="cinemas-section" *ngIf="showCinemas">
      <div class="cinemas-header">
        <h3>🎬 Cinemas Próximos</h3>
        <div class="location-info" *ngIf="userLocation && userAddress">
          <span class="location-icon">📍</span>
          <span class="location-text">{{ userAddress }}</span>
        </div>
        <button class="close-cinemas-btn" (click)="hideCinemas()">✕</button>
      </div>

      <!-- Loading -->
      <div class="loading-cinemas" *ngIf="isLoadingCinemas">
        <div class="loading-spinner"></div>
        <p>Buscando cinemas próximos...</p>
      </div>

      <!-- Error -->
      <div class="cinemas-error" *ngIf="cinemasError">
        <p>{{ cinemasError }}</p>
        <button class="retry-btn" (click)="loadNearbyCinemas()">🔄 Tentar novamente</button>
      </div>

      <!-- Cinemas List -->
      <div class="cinemas-list" *ngIf="!isLoadingCinemas && !cinemasError && nearbyCinemas.length > 0">
        <div class="cinema-card" *ngFor="let cinema of nearbyCinemas">
          <div class="cinema-info">
            <h4 class="cinema-name">{{ cinema.name }}</h4>
            <p class="cinema-address">{{ cinema.address }}</p>
            <div class="cinema-details">
              <span class="cinema-distance" *ngIf="cinema.distance">
                📏 {{ cinema.distance | number:'1.1-1' }} km
              </span>
              <span class="cinema-rating" *ngIf="cinema.rating">
                ⭐ {{ cinema.rating | number:'1.1-1' }}
              </span>
              <span class="cinema-phone" *ngIf="cinema.phone">
                📞 {{ cinema.phone }}
              </span>
            </div>
          </div>
          <div class="cinema-actions">
            <a 
              [href]="getGoogleMapsLink(cinema)" 
              target="_blank" 
              class="map-btn"
              title="Abrir no Google Maps">
              🗺️ Mapa
            </a>
            <a 
              [href]="getDirectionsLink(cinema)" 
              target="_blank" 
              class="directions-btn"
              title="Como chegar">
              🧭 Rota
            </a>
            <a 
              [href]="cinema.website" 
              target="_blank" 
              class="website-btn"
              *ngIf="cinema.website"
              title="Site do cinema">
              🌐 Site
            </a>
          </div>
        </div>
      </div>

      <!-- No Cinemas Found -->
      <div class="no-cinemas" *ngIf="!isLoadingCinemas && !cinemasError && nearbyCinemas.length === 0">
        <p>Nenhum cinema encontrado na região 😔</p>
        <p>Tente aumentar o raio de busca ou verificar sua localização.</p>
      </div>
    </div>
  `,
  styles: [`
    .cinemas-section {
      background: linear-gradient(135deg, #fff, #f8f9fa);
      border-radius: 12px;
      padding: 1.5rem;
      margin-top: 1rem;
      border: 1px solid #e0e0e0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .cinemas-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #e69020;
    }

    .cinemas-header h3 {
      color: #e69020;
      margin: 0;
      font-size: 1.4rem;
      font-weight: 600;
    }

    .location-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #666;
      font-size: 0.9rem;
    }

    .location-icon {
      font-size: 1rem;
    }

    .close-cinemas-btn {
      background: #ff6b6b;
      color: white;
      border: none;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      cursor: pointer;
      font-size: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .close-cinemas-btn:hover {
      background: #ff5252;
    }

    .loading-cinemas {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #e69020;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .cinemas-error {
      text-align: center;
      padding: 1rem;
      color: #d32f2f;
      background: #ffebee;
      border-radius: 8px;
    }

    .retry-btn {
      background: #e69020;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      margin-top: 0.5rem;
    }

    .cinemas-list {
      display: grid;
      gap: 1rem;
    }

    .cinema-card {
      background: white;
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid #e0e0e0;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .cinema-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(0,0,0,0.15);
    }

    .cinema-name {
      color: #e69020;
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .cinema-address {
      color: #666;
      margin: 0 0 0.75rem 0;
      font-size: 0.9rem;
      line-height: 1.4;
    }

    .cinema-details {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1rem;
      font-size: 0.85rem;
      color: #555;
    }

    .cinema-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .map-btn, .directions-btn, .website-btn {
      padding: 0.4rem 0.8rem;
      border-radius: 6px;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 500;
      transition: background-color 0.2s ease;
    }

    .map-btn {
      background: #4285f4;
      color: white;
    }

    .map-btn:hover {
      background: #3367d6;
    }

    .directions-btn {
      background: #34a853;
      color: white;
    }

    .directions-btn:hover {
      background: #2d8f47;
    }

    .website-btn {
      background: #6c757d;
      color: white;
    }

    .website-btn:hover {
      background: #5a6268;
    }

    .no-cinemas {
      text-align: center;
      padding: 2rem;
      color: #666;
    }

    @media (max-width: 768px) {
      .cinemas-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .close-cinemas-btn {
        align-self: flex-end;
      }

      .cinema-actions {
        justify-content: center;
      }
    }
  `]
})
export class NearbyCinemasComponent implements OnInit {
  @Input() movieTitle: string = '';
  
  showCinemas = false;
  isLoadingCinemas = false;
  cinemasError = '';
  nearbyCinemas: Cinema[] = [];
  userLocation: GeolocationCoordinates | null = null;
  userAddress = '';

  constructor(
    private cinemaService: CinemaService,
    private geolocationService: GeolocationService
  ) {}

  ngOnInit() {}

  // Mostrar cinemas próximos
  showNearbyCinemas() {
    this.showCinemas = true;
    this.loadNearbyCinemas();
  }

  // Esconder cinemas
  hideCinemas() {
    this.showCinemas = false;
    this.nearbyCinemas = [];
    this.cinemasError = '';
  }

  // Carregar cinemas próximos
  loadNearbyCinemas() {
    this.isLoadingCinemas = true;
    this.cinemasError = '';
    this.nearbyCinemas = [];

    if (!this.geolocationService.isGeolocationAvailable()) {
      this.loadCinemasFallback();
      return;
    }

    this.geolocationService.getCurrentPosition().subscribe({
      next: (location) => {
        this.userLocation = location;
        this.getUserAddress(location);
        this.findNearbycinemas(location);
      },
      error: (error) => {
        console.error('Erro de geolocalização:', error);
        this.cinemasError = `Erro de localização: ${error.message}`;
        this.isLoadingCinemas = false;
        this.loadCinemasFallback();
      }
    });
  }

  // Buscar cinemas por localização
  private findNearbycinemas(location: GeolocationCoordinates) {
    this.cinemaService.findNearbycinemas(location, 25).subscribe({
      next: (cinemas) => {
        this.nearbyCinemas = cinemas;
        this.isLoadingCinemas = false;
        
        if (cinemas.length === 0) {
          this.cinemasError = 'Nenhum cinema encontrado em um raio de 25km';
        }
      },
      error: (error) => {
        console.error('Erro ao buscar cinemas:', error);
        this.cinemasError = 'Erro ao buscar cinemas próximos';
        this.isLoadingCinemas = false;
      }
    });
  }

  // Fallback quando geolocalização não funciona
  private loadCinemasFallback() {
    // Buscar cinemas por cidade padrão (Recife)
    this.cinemaService.findCinemasByCity('Recife').subscribe({
      next: (cinemas) => {
        this.nearbyCinemas = cinemas;
        this.isLoadingCinemas = false;
        this.userAddress = 'Recife, PE (localização padrão)';
      },
      error: (error) => {
        console.error('Erro ao buscar cinemas:', error);
        this.cinemasError = 'Erro ao buscar cinemas';
        this.isLoadingCinemas = false;
      }
    });
  }

  // Obter endereço do usuário
  private getUserAddress(location: GeolocationCoordinates) {
    this.geolocationService.getAddressFromCoordinates(
      location.latitude, 
      location.longitude
    ).subscribe({
      next: (address) => {
        this.userAddress = address;
      },
      error: () => {
        this.userAddress = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
      }
    });
  }

  // Links para Google Maps
  getGoogleMapsLink(cinema: Cinema): string {
    return this.cinemaService.getGoogleMapsLink(cinema);
  }

  getDirectionsLink(cinema: Cinema): string {
    return this.cinemaService.getDirectionsLink(cinema, this.userLocation || undefined);
  }
}