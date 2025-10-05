import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor() {}

  async requestPermission(): Promise<boolean> {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Erro ao solicitar permissão:', error);
      return false;
    }
  }

  showLocalNotification(title: string, options?: NotificationOptions): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: 'assets/icons/icon-192x192.png',
        badge: 'assets/icons/icon-72x72.png',
        ...options
      });
    }
  }

  // Notificar quando um filme for encontrado
  notifyMovieFound(movieTitle: string): void {
    this.showLocalNotification('Filme encontrado!', {
      body: `"${movieTitle}" foi encontrado na sua busca.`,
      tag: 'movie-found'
    });
  }

  // Notificar quando a aplicação estiver offline
  notifyOfflineMode(): void {
    this.showLocalNotification('Modo Offline', {
      body: 'Você está navegando no modo offline. Algumas funcionalidades podem estar limitadas.',
      tag: 'offline-mode'
    });
  }

  // Notificar atualização disponível
  notifyUpdateAvailable(): void {
    this.showLocalNotification('Atualização disponível', {
      body: 'Uma nova versão do Library Movie está disponível!',
      tag: 'update-available'
    });
  }
}