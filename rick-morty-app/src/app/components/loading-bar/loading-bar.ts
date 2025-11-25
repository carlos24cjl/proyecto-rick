import { Component, inject } from '@angular/core';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-loading-bar',
  imports: [],
  template: `
    @if (loadingService.isLoading()) {
      <div class="loading-bar"></div>
    }
  `,
  styles: [`
    .loading-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(
        90deg,
        #FF41F8,
        #CC26D5,
        #7702FF
      );
      animation: loading 1.5s infinite;
      z-index: 10000;
    }

    @keyframes loading {
      0% {
        transform: translateX(-100%);
      }
      50% {
        transform: translateX(0);
      }
      100% {
        transform: translateX(100%);
      }
    }
  `]
})
export class LoadingBarComponent {
  loadingService = inject(LoadingService);
}
