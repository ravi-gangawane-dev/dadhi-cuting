import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';

interface CustomerBalance {
  name: string;
  amount: number;
  invoices: number;
}

interface PendingRow {
  id: string;
  invoiceId: string;
  customerName: string;
  employeeName: string;
  amount: number;
  date: string;
  time: string;
}

@Component({
  selector: 'app-pending-payments',
  standalone: true,
  imports: [FormsModule, RouterLink, UpperCasePipe, AppHeaderComponent, IconComponent],
  templateUrl: './pending-payments.component.html',
  styleUrl: './pending-payments.component.scss',
})
export class PendingPaymentsComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly router = inject(Router);

  readonly query = signal('');

  readonly pendingRows = computed<PendingRow[]>(() => {
    const q = this.query().trim().toLowerCase();
    const rows: PendingRow[] = this.store.canCollectPendingPayments()
      ? this.store.employeePendingInvoices().map((r) => ({
          id: r.service_entry_id,
          invoiceId: r.service_entry_id,
          customerName: r.customer_name || 'Walk-in customer',
          employeeName: r.employee_name || 'Front desk',
          amount: Number(r.outstanding),
          date: r.service_date,
          time: r.service_date,
        }))
      : this.store
          .payments()
          .filter((p) => p.status === 'pending')
          .map((p) => ({
            id: p.id,
            invoiceId: p.invoiceId,
            customerName: p.customerName || 'Walk-in customer',
            employeeName: p.employeeName,
            amount: p.amount,
            date: p.date,
            time: p.time,
          }));
    return rows
      .filter(
        (p) =>
          !q ||
          (p.customerName + ' ' + p.employeeName + ' ' + p.date)
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  });

  readonly totalPending = computed(() =>
    this.pendingRows().reduce((s, p) => s + p.amount, 0),
  );

  readonly pendingInvoices = computed(() => this.pendingRows().length);

  readonly balances = computed<CustomerBalance[]>(() => {
    const q = this.query().trim().toLowerCase();
    const map = new Map<string, CustomerBalance>();
    for (const p of this.pendingRows()) {
      const name = p.customerName || 'Walk-in customer';
      const row = map.get(name) ?? { name, amount: 0, invoices: 0 };
      row.amount += p.amount;
      row.invoices += 1;
      map.set(name, row);
    }
    return [...map.values()]
      .filter((b) => !q || b.name.toLowerCase().includes(q))
      .sort((a, b) => b.amount - a.amount);
  });

  readonly collectionHistory = computed(() =>
    this.store
      .payments()
      .filter((p) => p.status !== 'pending')
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
      .slice(0, 10),
  );

  formatCurrency(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  collect(invoiceId: string): void {
    this.router.navigate(['/payments/collect'], { queryParams: { invoiceId } });
  }
}
