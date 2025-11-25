import { Component } from '@angular/core';

@Component({
  selector: 'app-character-skeleton',
  imports: [],
  template: `
    <div class="col-md-6 col-lg-4 col-xl-3">
      <div class="card h-100 skeleton-card">
        <div class="skeleton skeleton-image"></div>
        <div class="card-body">
          <div class="skeleton skeleton-title mb-2"></div>
          <div class="skeleton skeleton-badge mb-2"></div>
          <div class="skeleton skeleton-text mb-1"></div>
          <div class="skeleton skeleton-text"></div>
        </div>
        <div class="card-footer bg-transparent">
          <div class="skeleton skeleton-button"></div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .skeleton-card {
      border: none;
      border-radius: 10px;
      overflow: hidden;
    }

    .skeleton {
      background: linear-gradient(
        90deg,
        #f0f0f0 25%,
        #e0e0e0 50%,
        #f0f0f0 75%
      );
      background-size: 200% 100%;
      animation: loading 1.5s infinite;
    }

    @keyframes loading {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .skeleton-image {
      width: 100%;
      height: 250px;
    }

    .skeleton-title {
      height: 24px;
      width: 70%;
      border-radius: 4px;
    }

    .skeleton-badge {
      height: 20px;
      width: 40%;
      border-radius: 12px;
    }

    .skeleton-text {
      height: 16px;
      width: 100%;
      border-radius: 4px;
    }

    .skeleton-button {
      height: 32px;
      width: 100%;
      border-radius: 4px;
    }
  `]
})
export class CharacterSkeletonComponent {}
