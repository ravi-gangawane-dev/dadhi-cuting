import { Component, computed, inject } from '@angular/core';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-closing-history',
  standalone: true,
  imports: [AppHeaderComponent, IconComponent],
  templateUrl: './closing-history.component.html',
  styleUrl: './closing-history.component.scss',
})
export class ClosingHistoryComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);

  readonly days = computed(() =>
    [...this.store.closingHistory()].sort((a, b) => b.date.localeCompare(a.date)),
  );

  readonly totalNet = computed(() => this.days().reduce((s, d) => s + d.netResult, 0));
  readonly totalVariance = computed(() => this.days().reduce((s, d) => s + d.variance, 0));
  readonly balancedDays = computed(() => this.days().filter((d) => d.variance === 0).length);

  formatCurrency(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
}
