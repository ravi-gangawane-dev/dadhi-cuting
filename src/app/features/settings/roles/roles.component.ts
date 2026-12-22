import { Component, computed, effect, inject, signal } from '@angular/core';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';
import { ToastService } from '../../../core/services/toast.service';

type SalonRole = 'owner' | 'manager' | 'receptionist' | 'accountant' | 'employee';
type AssignableRole = 'manager' | 'receptionist' | 'employee' | 'accountant';

interface RoleCard {
  key: SalonRole;
  label: string;
  icon: string;
  summary: string;
  allows: string[];
}

interface MatrixRow {
  area: string;
  owner: string;
  manager: string;
  receptionist: string;
  accountant: string;
  employee: string;
}

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [AppHeaderComponent, IconComponent],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.scss',
})
export class RolesComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);

  readonly roles: RoleCard[] = [
    {
      key: 'owner',
      label: 'Owner',
      icon: 'shield',
      summary: 'Full control of the salon, the team and every setting.',
      allows: [
        'Everything a manager can do',
        'Salon profile and settings',
        'Staff logins, roles and extra permissions',
        'Assign the accountant role',
      ],
    },
    {
      key: 'manager',
      label: 'Manager',
      icon: 'users',
      summary: 'Runs daily operations, money and staff records.',
      allows: [
        'Dashboard, customers, employees and services',
        'Payments, expenses, daily closing and reports',
        'Void invoices and reverse receipts',
      ],
    },
    {
      key: 'receptionist',
      label: 'Receptionist',
      icon: 'receipt',
      summary: 'Handles the front desk and customer payments.',
      allows: [
        'Dashboard, customers and appointments',
        'Service catalogue and new service entries',
        'Collect payments',
      ],
    },
    {
      key: 'accountant',
      label: 'Accountant',
      icon: 'chart',
      summary: 'Reads the numbers only. No edits to money records.',
      allows: ['Dashboard', 'Reports and analytics', 'Expenses (read only)'],
    },
    {
      key: 'employee',
      label: 'Employee',
      icon: 'scissors',
      summary: 'Sees the dashboard, the catalogue and their own record.',
      allows: ['Dashboard', 'Service catalogue (read only)', 'Own employee record'],
    },
  ];

  /** Fixed role rules, as enforced by the database row-level security. */
  readonly matrix: MatrixRow[] = [
    { area: 'Dashboard', owner: 'Full', manager: 'Full', receptionist: 'Full', accountant: 'Full', employee: 'Full' },
    { area: 'Customers', owner: 'Full', manager: 'Full', receptionist: 'Full', accountant: 'No', employee: 'No' },
    { area: 'Employees', owner: 'Full', manager: 'Full', receptionist: 'No', accountant: 'No', employee: 'Own record' },
    { area: 'Services', owner: 'Full', manager: 'Full', receptionist: 'Full', accountant: 'No', employee: 'Read only' },
    { area: 'Payments', owner: 'Full', manager: 'Full', receptionist: 'Full', accountant: 'No', employee: 'No' },
    { area: 'Expenses', owner: 'Full', manager: 'Full', receptionist: 'No', accountant: 'Read only', employee: 'No' },
    { area: 'Daily closing', owner: 'Full', manager: 'Full', receptionist: 'No', accountant: 'No', employee: 'No' },
    { area: 'Reports', owner: 'Full', manager: 'Full', receptionist: 'No', accountant: 'Read only', employee: 'No' },
    { area: 'Salon profile', owner: 'Full', manager: 'No', receptionist: 'No', accountant: 'No', employee: 'No' },
    { area: 'Roles & permissions', owner: 'Full', manager: 'No', receptionist: 'No', accountant: 'No', employee: 'No' },
  ];

  /** Extra capabilities the owner can grant on top of a role. */
  readonly capabilityKeys = [
    { key: 'record_services', label: 'Record visits & payments' },
    { key: 'manage_customers', label: 'Manage customers' },
    { key: 'manage_appointments', label: 'Manage appointments' },
    { key: 'manage_services', label: 'Manage services & pricing' },
    { key: 'manage_expenses', label: 'Manage expenses' },
    { key: 'apply_discounts', label: 'Apply discounts' },
    { key: 'collect_pending_payments', label: 'Collect pending payments' },
    { key: 'view_own_commission', label: 'View own commission' },
    { key: 'view_own_history', label: 'View own transaction history' },
    { key: 'share_receipts', label: 'Share customer receipts' },
    { key: 'request_corrections', label: 'Request transaction corrections' },
    { key: 'view_other_availability', label: 'View team availability' },
  ] as const;
  readonly discountLimitKey = 'max_discount';

  readonly assignableRoles: AssignableRole[] = ['manager', 'receptionist', 'employee', 'accountant'];

  readonly isOwner = computed(() => this.store.currentUser().role === 'owner');
  readonly selectedRole = signal<SalonRole>('owner');
  readonly current = computed(
    () => this.roles.find((r) => r.key === this.selectedRole()) ?? this.roles[0],
  );

  readonly staff = computed(() =>
    this.store
      .employees()
      .filter((e) => !!e.userId)
      .map((e) => {
        const status = this.store.memberStatuses().get(e.userId!);
        return {
          id: e.id,
          name: e.name,
          userId: e.userId!,
          role: (status?.role ?? '') as SalonRole | '',
          active: status?.active ?? true,
          caps: new Set(this.store.memberCapabilities().get(e.userId!) ?? []),
        };
      }),
  );

  readonly assignable = computed(() =>
    this.staff().filter((s) => s.role !== 'owner'),
  );

  readonly roleMembers = computed(() => {
    const key = this.selectedRole();
    if (key === 'owner') {
      const name = this.store.currentUser().name || 'Salon owner';
      return [{ id: 'owner', name, userId: '', role: 'owner' as SalonRole, active: true }];
    }
    return this.staff().filter((s) => s.role === key);
  });

  readonly roleCounts = computed(() => {
    const counts: Record<SalonRole, number> = {
      owner: 0,
      manager: 0,
      receptionist: 0,
      accountant: 0,
      employee: 0,
    };
    if (this.store.currentUser().role === 'owner') counts.owner = 1;
    for (const s of this.staff()) if (s.role) counts[s.role] += 1;
    return counts;
  });

  constructor() {
    effect(() => {
      const salonId = this.store.salon().id;
      if (!salonId || !this.isOwner()) return;
      void this.store.loadMemberStatuses().catch(() => {});
    });
    effect(() => {
      if (!this.isOwner()) return;
      for (const row of this.assignable()) {
        if (!this.store.memberCapabilities().has(row.userId)) {
          void this.store.loadMemberCapabilities(row.userId).catch(() => {});
        }
      }
    });
  }

  selectRole(key: SalonRole): void {
    this.selectedRole.set(key);
  }

  async assignRole(userId: string, event: Event): Promise<void> {
    const select = event.target as HTMLSelectElement;
    const role = select.value as AssignableRole;
    const member = this.staff().find((s) => s.userId === userId);
    if (!role || this.loading()) return;
    this.loading.set(true);
    try {
      await this.store.setMemberRole(userId, role);
      await this.store.loadMemberStatuses().catch(() => {});
      this.toast.success(member?.name ?? 'Staff member', 'Role updated');
    } catch (e) {
      select.value = member?.role ?? '';
      this.toast.error(this.store.message(e));
    } finally {
      this.loading.set(false);
    }
  }

  async toggleCapability(userId: string, key: string, event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const granted = input.checked;
    const member = this.staff().find((s) => s.userId === userId);
    if (!member) return;
    try {
      await this.store.setMemberCapability(userId, key, granted);
      this.toast.success(
        granted ? 'Permission granted' : 'Permission removed',
        member.name,
      );
    } catch (e) {
      input.checked = !granted;
      this.toast.error(this.store.message(e));
    }
  }

  hasCap(userId: string, key: string): boolean {
    return this.staff()
      .find((s) => s.userId === userId)
      ?.caps.has(key) ?? false;
  }

  discountLimit(userId: string): number {
    return this.store.memberPermissionLimits().get(userId)?.get(this.discountLimitKey) ?? 0;
  }

  async setDiscountLimit(userId: string, event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const value = Number(input.value);
    const member = this.staff().find((s) => s.userId === userId);
    if (!member) return;
    if (!Number.isFinite(value) || value < 0) {
      input.value = String(this.discountLimit(userId));
      this.toast.error('Enter a valid discount limit.');
      return;
    }
    try {
      await this.store.setMemberPermissionLimit(userId, this.discountLimitKey, value);
      this.toast.success(value > 0 ? 'Discount limit saved' : 'Discount limit removed', member.name);
    } catch (e) {
      input.value = String(this.discountLimit(userId));
      this.toast.error(this.store.message(e));
    }
  }
}
