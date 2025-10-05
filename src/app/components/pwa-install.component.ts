import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pwa-install',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="install-banner" *ngIf="showInstallBanner">
      <div class="install-content">
        <h3>📱 Instalar Library Movie</h3>
        <p>Adicione à tela inicial para acesso rápido!</p>
        <div class="install-buttons">
          <button class="install-btn" (click)="installPwa()">✨ Instalar</button>
          <button class="dismiss-btn" (click)="dismissBanner()">Agora não</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .install-banner {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #e69020, #f4a261);
      color: white;
      padding: 1rem;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 1000;
      max-width: 90vw;
      width: 400px;
      animation: slideUp 0.3s ease-out;
    }
    
    @keyframes slideUp {
      from {
        transform: translateX(-50%) translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
      }
    }
    
    .install-content h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
      font-weight: 600;
    }
    
    .install-content p {
      margin: 0 0 1rem 0;
      font-size: 0.9rem;
      opacity: 0.9;
    }
    
    .install-buttons {
      display: flex;
      gap: 0.5rem;
    }
    
    .install-btn, .dismiss-btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    
    .install-btn {
      background: white;
      color: #e69020;
      flex: 1;
    }
    
    .install-btn:hover {
      background: #f8f9fa;
      transform: translateY(-1px);
    }
    
    .dismiss-btn {
      background: transparent;
      color: white;
      border: 1px solid rgba(255,255,255,0.5);
      flex: 1;
    }
    
    .dismiss-btn:hover {
      background: rgba(255,255,255,0.1);
    }
  `]
})
export class PwaInstallComponent implements OnInit {
  showInstallBanner = false;
  private deferredPrompt: any;

  ngOnInit() {
    // Escutar o evento de instalação PWA
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.showInstallBanner = true;
      console.log('PWA: Install prompt disponível');
    });

    // Escutar quando o app for instalado
    window.addEventListener('appinstalled', () => {
      console.log('PWA: App instalado com sucesso!');
      this.showInstallBanner = false;
    });
  }

  async installPwa() {
    if (this.deferredPrompt) {
      try {
        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
          console.log('PWA: Usuário aceitou instalar');
          this.showInstallBanner = false;
        } else {
          console.log('PWA: Usuário rejeitou instalar');
        }
        
        this.deferredPrompt = null;
      } catch (error) {
        console.error('PWA: Erro ao tentar instalar:', error);
      }
    }
  }

  dismissBanner() {
    this.showInstallBanner = false;
    console.log('PWA: Banner de instalação dispensado');
  }
}