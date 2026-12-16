import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from './translate.pipe';
import { Icon } from './icon';

@Component({
  selector: 'app-pagination',
  imports: [Icon, TranslatePipe],
  template: `
    @if (totalPages() > 1) {
      <nav class="pagination" aria-label="Pagination">
        <button
          type="button"
          class="page-btn"
          [disabled]="page() <= 0"
          (click)="go(page() - 1)"
          aria-label="{{ 'Page précédente' | t }}"
        >
          <app-icon name="chevron-left" [size]="16" />
        </button>

        @for (item of pages(); track $index) {
          @if (item === -1) {
            <span class="page-dots">…</span>
          } @else {
            <button
              type="button"
              class="page-btn"
              [class.active]="item === page()"
              (click)="go(item)"
            >
              {{ item + 1 }}
            </button>
          }
        }

        <button
          type="button"
          class="page-btn"
          [disabled]="page() >= totalPages() - 1"
          (click)="go(page() + 1)"
          aria-label="{{ 'Page suivante' | t }}"
        >
          <app-icon name="chevron-right" [size]="16" />
        </button>
      </nav>
    }
  `,
  styles: [
    `
      .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.35rem;
        margin-top: 2.4rem;
        flex-wrap: wrap;
      }

      .page-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 40px;
        height: 40px;
        padding: 0 0.55rem;
        border: 1px solid var(--line);
        border-radius: 11px;
        background: var(--white);
        color: var(--ink-soft);
        font-weight: 700;
        font-size: 0.85rem;
        transition: all 0.18s ease;
      }

      .page-btn:hover:not(:disabled) {
        border-color: var(--pine);
        color: var(--pine);
      }

      .page-btn.active {
        background: var(--pine);
        border-color: var(--pine);
        color: var(--white);
      }

      .page-btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }

      .page-dots {
        padding: 0 0.25rem;
        color: var(--muted);
      }
    `,
  ],
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  readonly pages = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 7) {
      return Array.from({ length: total }, (_, index) => index);
    }
    const items: number[] = [0];
    const start = Math.max(1, current - 1);
    const end = Math.min(total - 2, current + 1);
    if (start > 1) {
      items.push(-1);
    }
    for (let index = start; index <= end; index++) {
      items.push(index);
    }
    if (end < total - 2) {
      items.push(-1);
    }
    items.push(total - 1);
    return items;
  });

  go(page: number): void {
    if (page >= 0 && page < this.totalPages() && page !== this.page()) {
      this.pageChange.emit(page);
    }
  }
}
