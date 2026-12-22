import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { CustomDialogComponent } from '../../../shared/components/custom-dialog/custom-dialog.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';
import { ToastService } from '../../../core/services/toast.service';
import { SalonService, Employee, Customer } from '../../../shared/models/salon.models';

@Component({
  selector: 'app-add-service',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, CustomDialogComponent, IconComponent],
  templateUrl: './add-service.component.html',
  styleUrl: './add-service.component.scss',
})
export class AddServiceComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly activeEmployees = computed(() =>
    this.store
      .employees()
      .filter(
        (e) => e.active && (!this.store.isEmployee() || e.id === this.store.ownEmployee()?.id),
      ),
  );
  readonly serviceQuery = signal('');
  readonly activeServices = computed(() =>
    this.store
      .services()
      .filter(
        (s) =>
          s.active &&
          (s.name + ' ' + s.category).toLowerCase().includes(this.serviceQuery().toLowerCase()),
      ),
  );
  // Form State
  selectedEmployeeId = signal<string>('');
  selectedCustomerId = signal<string>('cust_walkin');
  selectedServices = signal<SalonService[]>([]);
  discount = signal<number>(0);

  // Selector Modals
  showStaffModal = signal<boolean>(false);
  showCustomerModal = signal<boolean>(false);
  readonly customerQuery = signal('');
  readonly customerPage = signal(0);
  readonly customerResults = signal<Customer[]>([]);
  readonly customerLoading = signal(false);
  readonly customerError = signal('');
  readonly chosenCustomer = signal<Customer | null>(null);

  readonly requestId = crypto.randomUUID();
  constructor() {
    effect((cleanup) => {
      const open = this.showCustomerModal(), query = this.customerQuery(), page = this.customerPage();
      let cancelled = false;
      cleanup(() => { cancelled = true; });
      this.customerResults.set([]);
      this.customerError.set('');
      this.customerLoading.set(false);
      if (!open) return;
      this.customerLoading.set(true);
      void this.store.searchPosCustomers(query, page * 50).then(rows => {
        if (!cancelled) this.customerResults.set(rows);
      }).catch(error => {
        if (!cancelled) this.customerError.set(this.store.message(error));
      }).finally(() => { if (!cancelled) this.customerLoading.set(false); });
    });
    effect(() => {
      if (this.store.isEmployee()) this.selectedEmployeeId.set(this.store.ownEmployee()?.id ?? '');
      else if (!this.selectedEmployeeId())
        this.selectedEmployeeId.set(this.activeEmployees()[0]?.id ?? '');
    });
    // No default service is billed.
    const defaultSrv = this.store.services().find((s) => s.id === 'srv_3');
    if (defaultSrv) {
      this.selectedServices.set([defaultSrv]);
    }
  }

  readonly selectedEmployee = computed(() => {
    return this.store.employees().find((e) => e.id === this.selectedEmployeeId());
  });

  readonly selectedCustomer = computed(() => {
    if (this.selectedCustomerId() === 'cust_walkin') {
      return { name: 'Walk-in customer', phone: 'Anonymous guest' };
    }
    return (
      this.store.customers().find((c) => c.id === this.selectedCustomerId()) || this.chosenCustomer() || {
        name: 'Walk-in customer',
        phone: '',
      }
    );
  });

  readonly discountMax = computed(() =>
    this.store.isEmployee() ? this.store.ownDiscountLimit() : Number.POSITIVE_INFINITY,
  );

  readonly estimatedTotal = computed(() => {
    const subtotal = this.selectedServices().reduce((sum, s) => sum + s.price, 0);
    const discount = this.store.canApplyDiscounts() ? Math.max(0, Number(this.discount()) || 0) : 0;
    return Math.max(0, subtotal - discount);
  });

  isServiceSelected(serviceId: string): boolean {
    return this.selectedServices().some((s) => s.id === serviceId);
  }

  toggleService(service: SalonService): void {
    const list = this.selectedServices();
    if (this.isServiceSelected(service.id)) {
      this.selectedServices.set(list.filter((s) => s.id !== service.id));
    } else {
      this.selectedServices.set([...list, service]);
    }
  }

  chooseStaff(emp: Employee): void {
    if (this.store.isEmployee()) return;
    this.selectedEmployeeId.set(emp.id);
    this.showStaffModal.set(false);
  }

  chooseCustomer(cust: Customer | null): void {
    this.chosenCustomer.set(cust);
    if (cust) {
      this.selectedCustomerId.set(cust.id);
    } else {
      this.selectedCustomerId.set('cust_walkin');
    }
    this.showCustomerModal.set(false);
  }

  readonly newCustomerName = signal('');
  readonly newCustomerPhone = signal('');
  async createCustomer(): Promise<void> {
    if (this.store.saving()) return;
    try {
      const id = await this.store.createPosCustomer(
        this.newCustomerName(),
        this.newCustomerPhone(),
      );
      this.selectedCustomerId.set(id);
      this.chosenCustomer.set({ name: this.newCustomerName(), phone: this.newCustomerPhone() } as Customer);
      this.newCustomerName.set('');
      this.newCustomerPhone.set('');
      this.showCustomerModal.set(false);
    } catch (e) {
      this.toast.error(this.store.message(e));
    }
  }
  async continueToPayment(): Promise<void> {
    if (this.store.saving()) return;
    try {
      if (this.selectedServices().length === 0) {
        this.toast.error('कृपया किमान एक सेवा निवडा', 'सेवा निवडणे आवश्यक');
        return;
      }

      const discount = this.store.canApplyDiscounts() ? Math.max(0, Number(this.discount()) || 0) : 0;
      if (this.store.isEmployee() && discount > this.store.ownDiscountLimit())
        throw new Error('Discount exceeds the allowed limit.');
      // Save service entry to store
      const entry = await this.store.createServiceEntry(
        {
          employeeId: this.store.isEmployee()
            ? (this.store.ownEmployee()?.id ?? '')
            : this.selectedEmployeeId(),
          customerId: this.selectedCustomerId(),
          customerName: this.selectedCustomer().name,
          selectedServices: this.selectedServices(),
          discount,
          paymentMethod: 'pending',
        },
        this.requestId,
      );

      // Navigate to Collect Payment with invoice details
      this.router.navigate(['/payments/collect'], {
        queryParams: {
          serviceId: entry.id,
          invoiceId: entry.invoiceId,
          amount: entry.total,
          serviceName: entry.services.map((s) => s.name).join(' + '),
          employeeName: entry.employeeName,
          customerName: entry.customerName,
        },
      });
    } catch (e) {
      this.toast.error(this.store.message(e));
    }
  }
}
