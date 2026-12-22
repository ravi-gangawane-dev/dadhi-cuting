import { UpperCasePipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StorageService } from '../../../core/data-access/storage.service';
import { formatDate } from '../../../core/services/date-format';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { ToastService } from '../../../core/services/toast.service';
import { TranslationService } from '../../../core/services/translation.service';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { CustomDialogComponent } from '../../../shared/components/custom-dialog/custom-dialog.component';

@Component({
  selector: 'app-receipt',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, CustomDialogComponent, UpperCasePipe, RouterLink],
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
  readonly showCorrection = signal(false);
  readonly correctionReason = signal('');
  readonly correctionMessage = signal('');
  readonly correctionError = signal('');
  readonly correctionBusy = signal(false);
  readonly existingRequest = computed(
    () => this.store.correctionRequests().find((r) => r.service_entry_id === this.invoiceId()) ?? null,
  );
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
    effect(() => {
      if (this.store.canRequestCorrections() && this.invoiceId()) {
        void this.store.loadCorrectionRequests().catch(() => { });
      }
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

  openCorrection(): void {
    if (!this.store.canRequestCorrections()) return;
    this.correctionReason.set('');
    this.correctionError.set('');
    this.correctionMessage.set('');
    this.showCorrection.set(true);
  }

  async submitCorrection(): Promise<void> {
    if (this.correctionBusy() || this.store.saving()) return;
    const reason = this.correctionReason().trim();
    if (reason.length < 3) {
      this.correctionError.set('Enter a reason of 3 to 500 characters.');
      return;
    }
    this.correctionBusy.set(true);
    this.correctionError.set('');
    try {
      await this.store.requestCorrection(this.invoiceId(), reason);
      this.showCorrection.set(false);
      this.correctionMessage.set('Correction request sent to the owner.');
      this.correctionReason.set('');
    } catch (e) {
      this.correctionError.set(this.store.message(e));
    } finally {
      this.correctionBusy.set(false);
    }
  }

  async shareReceipt() {
    if (!this.store.canShareReceipts()) {
      this.toast.error('Sharing receipts is not enabled for your account.');
      return;
    }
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
