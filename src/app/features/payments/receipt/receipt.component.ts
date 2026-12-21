import { Component, computed, inject, signal, effect } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';
import { ToastService } from '../../../core/services/toast.service';
import { StorageService } from '../../../core/data-access/storage.service';
import { formatDate } from '../../../core/services/date-format';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, UpperCasePipe, RouterLink],
  templateUrl: './receipt.component.html',
  styleUrl: './receipt.component.scss',
})
export class ReceiptComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly storage = inject(StorageService);

  readonly invoiceId = signal(
    this.route.snapshot.queryParamMap.get('invoiceId') ?? this.route.snapshot.paramMap.get('id') ?? '',
  );
  readonly entry = signal<any>(null);
  readonly payments = signal<any[]>([]);
  readonly loading = signal(false);
  readonly logoUrl = signal<string | null>(null);
  private autoPrinted = false;

  /** Receipt preferences for the active salon; missing keys use safe defaults. */
  readonly prefs = computed(() => {
    const p = this.store.salon().receiptPreferences ?? {};
    return {
      includeLogo: p['includeLogo'] === true,
      includeCustomerPhone: p['includeCustomerPhone'] === true,
      includePaymentMethod: p['includePaymentMethod'] !== false,
      autoPrint: p['autoPrint'] === true,
    };
  });

  readonly customerPhone = computed(() => {
    const entry = this.entry();
    if (!entry || entry.customerId === 'cust_walkin') return '';
    return this.store.customers().find((c) => c.id === entry.customerId)?.phone ?? '';
  });

  constructor() {
    effect(() => {
      const id = this.invoiceId();
      if (!id) return;
      this.loading.set(true);
      void this.store
        .getReceipt(id)
        .then((result) => {
          this.entry.set(result.entry);
          this.payments.set(result.payments);
          this.loading.set(false);
          if (result.entry && this.prefs().autoPrint && !this.autoPrinted) {
            this.autoPrinted = true;
            setTimeout(() => this.printReceipt(), 250);
          }
        })
        .catch((e) => {
          this.store.error.set(this.store.message(e));
          this.loading.set(false);
        });
    });
    effect((cleanup) => {
      const salon = this.store.salon();
      let cancelled = false;
      cleanup(() => (cancelled = true));
      if (!salon.id || !this.prefs().includeLogo) {
        this.logoUrl.set(null);
        return;
      }
      void this.storage
        .current(salon.id, 'logo', salon.id)
        .then((url) => {
          if (!cancelled) this.logoUrl.set(url);
        })
        .catch(() => {
          // A missing/unreadable logo must not block the receipt.
          if (!cancelled) this.logoUrl.set(null);
        });
    });
  }

  printReceipt() {
    window.print();
  }

  async shareReceipt() {
    const url = window.location.href;
    const title = `Invoice ${this.invoiceId()}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, text: 'Receipt for your service', url });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        this.toast.success('Receipt link copied to clipboard.');
        return;
      }
      // Last-resort fallback for browsers without clipboard API (e.g. insecure context).
      const input = document.createElement('textarea');
      input.value = url;
      input.setAttribute('readonly', '');
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand?.('copy');
      document.body.removeChild(input);
      if (copied) this.toast.success('Receipt link copied to clipboard.');
      else this.toast.error('Sharing is not supported on this device. Use the Print button instead.');
    } catch (e) {
      // AbortError means the user closed the share sheet; other errors show a message.
      if ((e as { name?: string })?.name === 'AbortError') return;
      this.toast.error('Unable to share receipt.');
    }
  }

  getTotalPaid(): number {
    return this.payments().reduce((s, p) => s + p.amount, 0);
  }

  getOutstanding(): number {
    const entry = this.entry();
    if (!entry) return 0;
    return Math.max(0, entry.total - this.getTotalPaid());
  }

  formatCurrency(n: number) {
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  formatDate(d: string) {
    return formatDate(d, this.store.salon().dateFormat, this.store.salon().timezone);
  }
}
