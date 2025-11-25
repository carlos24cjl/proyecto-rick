import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-toast-container',
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999;">
      @for (toast of toastService.toasts(); track toast.id) {
        <div 
          [@slideIn]
          class="toast show mb-2" 
          [ngClass]="getToastClass(toast.type)"
          role="alert">
          <div class="toast-header">
            <i class="bi me-2" [ngClass]="getIcon(toast.type)"></i>
            <strong class="me-auto">{{ getTitle(toast.type) }}</strong>
            <button 
              type="button" 
              class="btn-close" 
              (click)="toastService.remove(toast.id)">
            </button>
          </div>
          <div class="toast-body">
            {{ toast.message }}
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast {
      min-width: 300px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .toast-success { border-left: 4px solid #198754; }
    .toast-error { border-left: 4px solid #dc3545; }
    .toast-warning { border-left: 4px solid #ffc107; }
    .toast-info { border-left: 4px solid #0dcaf0; }
  `],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ])
  ]
})
export class ToastContainerComponent {
  toastService = inject(ToastService);

  getToastClass(type: string): string {
    return `toast-${type}`;
  }

  getIcon(type: string): string {
    const icons = {
      success: 'bi-check-circle-fill text-success',
      error: 'bi-x-circle-fill text-danger',
      warning: 'bi-exclamation-triangle-fill text-warning',
      info: 'bi-info-circle-fill text-info'
    };
    return icons[type as keyof typeof icons] || icons.info;
  }

  getTitle(type: string): string {
    const titles = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Info'
    };
    return titles[type as keyof typeof titles] || 'Notification';
  }
}
