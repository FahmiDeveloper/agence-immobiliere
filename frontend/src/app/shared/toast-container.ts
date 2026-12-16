import { Component, inject } from '@angular/core';
import { NotificationService, Toast, ToastKind } from '../core/notification.service';
import { Icon } from './icon';

@Component({
  selector: 'app-toast-container',
  imports: [Icon],
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of notifications.toasts(); track toast.id) {
        <button
          type="button"
          class="toast"
          [class]="'toast-' + toast.kind"
          (click)="notifications.dismiss(toast.id)"
        >
          <span class="toast-icon">
            <app-icon [name]="iconFor(toast.kind)" [size]="18" />
          </span>
          <span>{{ toast.message }}</span>
          <app-icon class="toast-close" name="close" [size]="15" />
        </button>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        top: 1.2rem;
        right: 1.2rem;
        z-index: 200;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        width: min(380px, calc(100vw - 2rem));
        pointer-events: none;
      }

      .toast {
        display: flex;
        align-items: flex-start;
        gap: 0.7rem;
        padding: 0.9rem 1rem;
        border-radius: 14px;
        background: var(--white);
        border: 1px solid var(--line);
        box-shadow: 0 18px 40px -18px rgba(15, 43, 38, 0.4);
        color: var(--ink);
        font-size: 0.88rem;
        font-weight: 600;
        line-height: 1.45;
        text-align: left;
        animation: toast-in 0.25s ease;
        pointer-events: auto;
      }

      .toast-icon {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border-radius: 9px;
        flex-shrink: 0;
      }

      .toast-success .toast-icon {
        background: #e5f3ea;
        color: var(--success);
      }

      .toast-error .toast-icon {
        background: #fae9e7;
        color: var(--danger);
      }

      .toast-info .toast-icon {
        background: var(--pine-light);
        color: var(--pine);
      }

      .toast-close {
        margin-left: auto;
        color: var(--muted);
        flex-shrink: 0;
        margin-top: 0.2rem;
      }

      @keyframes toast-in {
        from {
          opacity: 0;
          transform: translateY(-8px) scale(0.98);
        }
      }
    `,
  ],
})
export class ToastContainer {
  readonly notifications = inject(NotificationService);

  iconFor(kind: ToastKind): string {
    if (kind === 'success') return 'check';
    if (kind === 'error') return 'alert';
    return 'info';
  }
}
