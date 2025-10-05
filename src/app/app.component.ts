import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovieService } from './services/movie.service';
import { Movie } from './models/movie.model';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs/operators';
import { CacheService } from './services/cache.service';
import { NotificationService } from './services/notification.service';
import { PwaInstallComponent } from './components/pwa-install.component';
import { NearbyCinemasComponent } from './components/nearby-cinemas.component';
import { GeolocationService, GeolocationCoordinates } from './services/geolocation.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, PwaInstallComponent, NearbyCinemasComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  @ViewChild(NearbyCinemasComponent) cinemasComponent!: NearbyCinemasComponent;
  title = 'library-movie';
  
  // Propriedades para busca
  searchTerm: string = '';
  lastSearchTerm: string = '';
  movies: Movie[] = [];
  selectedMovie: Movie | null = null;
  
  // Estados da aplicação
  isLoading: boolean = false;
  searchPerformed: boolean = false;
  errorMessage: string = '';
  hideApiConfig: boolean = false;
  
  // Estados de localização
  showLocationInfo: boolean = false;
  isLoadingLocation: boolean = false;
  locationError: string = '';
  userLocationInfo: any = null;
  
  constructor(
    private movieService: MovieService,
    private swUpdate: SwUpdate,
    private cacheService: CacheService,
    private notificationService: NotificationService,
    private geolocationService: GeolocationService
  ) {
    // Testando conectividade da API ao inicializar
    this.testApiOnInit();
  }

  ngOnInit() {
    this.checkForUpdates();
    this.setupOfflineDetection();
    this.requestNotificationPermission();
    this.cacheService.clearOldCache();
  }
  
  // Verifica se a API está configurada
  get isApiConfigured(): boolean {
    return this.movieService.isApiConfigured();
  }

  // Método para testar a API ao inicializar
  private testApiOnInit(): void {
    console.log('🚀 Iniciando teste de conectividade da API...');
    console.log('📋 Informações da API:', this.movieService.getApiInfo());
    
    if (this.isApiConfigured) {
      this.movieService.testApiConnection().subscribe({
        next: (testMovie) => {
          console.log('✅ API conectada com sucesso!');
          console.log('🎬 Filme de teste recebido:', testMovie);
          this.hideApiConfig = true;
        },
        error: (error) => {
          console.error('❌ Erro ao conectar com a API:', error);
          this.errorMessage = 'Erro de conectividade com a API. Verifique sua conexão.';
        }
      });
    }
  }
  
  // ========== MÉTODOS PWA ==========
  
  // Verificar atualizações do service worker
  private checkForUpdates() {
    if (this.swUpdate.isEnabled) {
      // Verificar atualizações a cada 6 horas
      setInterval(() => {
        this.swUpdate.checkForUpdate();
      }, 6 * 60 * 60 * 1000);

      // Lidar com atualizações disponíveis
      this.swUpdate.versionUpdates
        .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
        .subscribe(() => {
          this.notificationService.notifyUpdateAvailable();
          if (confirm('Nova versão disponível! Deseja atualizar?')) {
            window.location.reload();
          }
        });
    }
  }

  // Configurar detecção de modo offline
  private setupOfflineDetection() {
    window.addEventListener('online', () => {
      console.log('🌐 Aplicação online');
    });

    window.addEventListener('offline', () => {
      console.log('📴 Aplicação offline');
      this.notificationService.notifyOfflineMode();
    });
  }

  // Solicitar permissão para notificações
  private async requestNotificationPermission() {
    const permission = await this.notificationService.requestPermission();
    if (permission) {
      console.log('🔔 Permissão para notificações concedida');
    }
  }

  // ========== FIM MÉTODOS PWA ==========

  // ========== MÉTODOS DE LOCALIZAÇÃO ==========

  // Mostrar localização do usuário
  showMyLocation() {
    this.showLocationInfo = true;
    this.isLoadingLocation = true;
    this.locationError = '';
    this.userLocationInfo = null;

    if (!this.geolocationService.isGeolocationAvailable()) {
      this.locationError = 'Geolocalização não disponível neste navegador';
      this.isLoadingLocation = false;
      return;
    }

    this.geolocationService.getCurrentPosition().subscribe({
      next: (coordinates) => {
        this.handleLocationSuccess(coordinates);
      },
      error: (error) => {
        this.locationError = error.message || 'Erro ao obter localização';
        this.isLoadingLocation = false;
        console.error('Erro de geolocalização:', error);
      }
    });
  }

  // Processar sucesso na obtenção da localização
  private handleLocationSuccess(coordinates: GeolocationCoordinates) {
    // Obter endereço da localização
    this.geolocationService.getAddressFromCoordinates(
      coordinates.latitude, 
      coordinates.longitude
    ).subscribe({
      next: (address) => {
        this.userLocationInfo = {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          accuracy: coordinates.accuracy,
          address: address
        };
        this.isLoadingLocation = false;
        
        // Notificar localização encontrada
        this.notificationService.showLocalNotification('Localização encontrada!', {
          body: `Você está em: ${address}`,
          tag: 'location-found'
        });
      },
      error: () => {
        // Mesmo se não conseguir o endereço, mostra as coordenadas
        this.userLocationInfo = {
          latitude: coordinates.latitude,
          longitude: coordinates.longitude,
          accuracy: coordinates.accuracy,
          address: `${coordinates.latitude.toFixed(4)}, ${coordinates.longitude.toFixed(4)}`
        };
        this.isLoadingLocation = false;
      }
    });
  }

  // Esconder seção de localização
  hideLocation() {
    this.showLocationInfo = false;
    this.userLocationInfo = null;
    this.locationError = '';
  }

  // Gerar link do Google Maps para a localização do usuário
  getMyLocationMapLink(): string {
    if (!this.userLocationInfo) return '';
    return `https://www.google.com/maps/search/?api=1&query=${this.userLocationInfo.latitude},${this.userLocationInfo.longitude}`;
  }

  // Compartilhar localização
  shareLocation() {
    if (!this.userLocationInfo) return;

    const locationText = `Minha localização: ${this.userLocationInfo.address}\nCoordenadas: ${this.userLocationInfo.latitude}, ${this.userLocationInfo.longitude}\nVer no mapa: ${this.getMyLocationMapLink()}`;

    if (navigator.share) {
      // API Web Share (se disponível)
      navigator.share({
        title: 'Minha Localização',
        text: locationText,
        url: this.getMyLocationMapLink()
      }).catch(error => {
        console.log('Erro ao compartilhar:', error);
        this.fallbackShare(locationText);
      });
    } else {
      this.fallbackShare(locationText);
    }
  }

  // Fallback para compartilhamento
  private fallbackShare(text: string) {
    // Copiar para clipboard
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        alert('📋 Localização copiada para a área de transferência!');
      }).catch(() => {
        this.manualShare(text);
      });
    } else {
      this.manualShare(text);
    }
  }

  // Compartilhamento manual
  private manualShare(text: string) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      alert('📋 Localização copiada para a área de transferência!');
    } catch (error) {
      alert('❌ Não foi possível copiar. Localização:\n' + text);
    }
    document.body.removeChild(textarea);
  }

  // ========== FIM MÉTODOS DE LOCALIZAÇÃO ==========

  // Mostrar cinemas próximos
  showNearbyCinemas() {
    if (this.cinemasComponent) {
      this.cinemasComponent.showNearbyCinemas();
    }
  }
  
  // Método para buscar filmes
  searchMovies(): void {
    if (!this.searchTerm.trim()) {
      return;
    }
    
    if (!this.isApiConfigured) {
      this.errorMessage = 'API não configurada. Por favor, configure a chave da API primeiro.';
      return;
    }

    // Verificar cache primeiro
    const cachedResult = this.cacheService.getCachedMovieData(this.searchTerm.trim());
    if (cachedResult) {
      console.log('📦 Dados recuperados do cache');
      this.movies = cachedResult.Search || [];
      this.searchPerformed = true;
      return;
    }
    
    this.isLoading = true;
    this.errorMessage = '';
    this.lastSearchTerm = this.searchTerm.trim();
    this.movies = [];
    this.selectedMovie = null;
    
    this.movieService.searchMovies(this.lastSearchTerm).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.searchPerformed = true;
        
        if (response.Response === 'True' && response.Search) {
          this.movies = response.Search;
          // Salvar no cache
          this.cacheService.cacheMovieData(this.lastSearchTerm, response);
          // Notificar se encontrou filmes
          if (this.movies.length > 0) {
            this.notificationService.notifyMovieFound(`${this.movies.length} filme(s) encontrado(s)`);
            // Mostrar cinemas próximos automaticamente após encontrar filmes
            setTimeout(() => {
              this.showNearbyCinemas();
            }, 1000);
          }
        } else if (response.Error) {
          this.errorMessage = response.Error;
        } else {
          this.movies = [];
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.searchPerformed = true;
        console.error('Erro ao buscar filmes:', error);
        
        if (error.status === 0) {
          this.errorMessage = 'Erro de conexão. Verificando cache local...';
          // Tentar buscar dados antigos do cache como fallback
          const oldCachedResult = this.cacheService.getCachedMovieData(this.lastSearchTerm);
          if (oldCachedResult) {
            this.movies = oldCachedResult.Search || [];
            this.errorMessage = 'Mostrando resultados em cache (offline)';
          }
        } else if (error.status === 401) {
          this.errorMessage = 'Chave da API inválida. Verifique a configuração.';
        } else {
          this.errorMessage = 'Erro ao buscar filmes. Tente novamente.';
        }
      }
    });
  }
  
  // Método para selecionar um filme e buscar detalhes
  selectMovie(movie: Movie): void {
    if (!this.isApiConfigured) {
      this.errorMessage = 'API não configurada.';
      return;
    }
    
    this.movieService.getMovieDetails(movie.imdbID).subscribe({
      next: (movieDetails) => {
        this.selectedMovie = movieDetails;
      },
      error: (error) => {
        console.error('Erro ao buscar detalhes do filme:', error);
        this.selectedMovie = movie; // Mostra pelo menos as informações básicas
      }
    });
  }
  
  // Método para fechar detalhes do filme
  closeDetails(): void {
    this.selectedMovie = null;
  }
  
  // Método para testar a conexão da API manualmente
  testApiConnection(): void {
    console.log('🧪 Testando conexão com API manualmente...');
    this.isLoading = true;
    this.errorMessage = '';
    
    this.movieService.testApiConnection().subscribe({
      next: (testMovie) => {
        this.isLoading = false;
        console.log('✅ Teste de API bem-sucedido!', testMovie);
        alert(`✅ API funcionando!\nFilme de teste: ${testMovie.Title} (${testMovie.Year})`);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('❌ Erro no teste da API:', error);
        this.errorMessage = `Erro no teste da API: ${error.message || 'Conexão falhou'}`;
      }
    });
  }

  // Método para limpar erros
  clearError(): void {
    this.errorMessage = '';
  }
  
  // Método para lidar com erro de imagem
  onImageError(event: any): void {
    event.target.src = 'https://via.placeholder.com/300x400/cccccc/666666?text=Sem+Poster';
  }
  
  // Método para configurar a API (será chamado quando você fornecer a chave)
  configureApi(apiKey: string): void {
    this.movieService.setApiKey(apiKey);
    this.hideApiConfig = true;
    this.clearError();
    console.log('API configurada com sucesso!');
  }
}