import { IconComponent } from '../../shared/components/icon/icon.component';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { ReportSummary } from '../../core/data-access/database.types';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SalonStoreService } from '../../core/services/salon-store.service';
import { TranslationService } from '../../core/services/translation.service';
import { ToastService } from '../../core/services/toast.service';
import { FeatureAccessService } from '../../core/services/feature-access.service';
import { ServiceEntry, PaymentMethod, PaymentStatus } from '../../shared/models/salon.models';

type PeriodKey = 'today' | 'yesterday' | 'week' | 'month';
const MIX_COLORS = ['#7a5236', '#c39a6b', '#2f2a24', '#9a9a94', '#d8c5b0'];
const METHOD_COLORS: Record<string, string> = { cash: '#7a4a2b', upi: '#c39a6b', card: '#d8c5b0' };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IconComponent, RouterLink, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly store = inject(SalonStoreService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly features = inject(FeatureAccessService);
  readonly i18n = inject(TranslationService);

  readonly periods: { key: PeriodKey; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'week', label: '7 Days' },
    { key: 'month', label: 'This Month' },
  ];
  readonly period = signal<PeriodKey>('today');
  readonly rangeReport = signal<ReportSummary | null>(null);
  readonly rangeLoading = signal(false);
  readonly rangeError = signal('');
  readonly metrics = computed(() => this.rangeReport() ?? {
    revenue: 0, visits: 0, services: 0, expenses: 0, outstanding: 0,
    methods: {}, chart: [], topServices: [], employees: [],
  } as ReportSummary);
  readonly collected = computed(() => Object.values(this.metrics().methods).reduce((s, n) => s + (n ?? 0), 0));
  /** Employees read their own performance, never the salon-wide report page. */
  readonly reportRoute = computed(() => (this.store.isEmployee() ? '/my/performance' : '/reports'));
  readonly canViewReport = computed(() => this.store.canAccess(this.reportRoute()));
  readonly canViewAppointments = computed(() => this.store.canAccess('/appointments'));

  async retryFeatures(): Promise<void> {
    try {
      await this.features.reload(this.store.salon().id);
    } catch {
      /* FeatureAccessService keeps the recoverable error message. */
    }
  }
  constructor() {
    effect((onCleanup) => {
      const { from, to } = this.range();
      const salon = this.store.salon().id;
      this.store.summary(); // Refresh selected totals after a service/payment mutation.
      let current = true;
      onCleanup(() => { current = false; });
      this.rangeReport.set(null);
      this.rangeError.set('');
      if (!salon) { this.rangeLoading.set(false); return; }
      this.rangeLoading.set(true);
      void this.store.report(from, to).then(report => {
        if (current) this.rangeReport.set(report);
      }).catch(error => {
        if (current) this.rangeError.set(this.store.message(error));
      }).finally(() => { if (current) this.rangeLoading.set(false); });
    });
  }

  readonly quickActions = computed(() =>
    (this.store.isEmployee()
      ? [
          { label: 'Quick Service Entry', icon: 'scissors', route: '/services/new', primary: true },
          { label: 'My Transactions', icon: 'wallet', route: '/payments', primary: false },
          { label: 'My Performance', icon: 'chart', route: '/my/performance', primary: false },
        ]
      : [
          { label: 'New Appointment', icon: 'calendar', route: '/appointments', primary: true },
          { label: 'Add Customer', icon: 'user', route: '/customers', primary: false },
          { label: 'Add Service', icon: 'scissors', route: '/catalog/services', primary: false },
          { label: 'Record Payment', icon: 'rupee', route: '/payments/collect', primary: false },
          { label: 'Add Expense', icon: 'receipt', route: '/expenses/new', primary: false },
          { label: 'View Reports', icon: 'chart', route: '/reports', primary: false },
        ]
    ).filter((a) => this.store.canAccess(a.route)),
  );

  /** The temp-password hint set by the server-side account provisioning flow. */
  readonly mustChangePassword = this.store.auth.mustChangePassword;
  readonly newPassword = signal('');
  readonly changingPassword = signal(false);

  /** Replaces the one-time password and clears the change-me hint. */
  async completePasswordChange(): Promise<void> {
    if (this.changingPassword()) return;
    this.changingPassword.set(true);
    try {
      await this.store.auth.updatePassword(this.newPassword());
      await this.store.auth.clearMustChangePassword();
      this.newPassword.set('');
      this.toast.success('Password updated. Keep it private.', 'Secure');
    } catch (e) {
      this.toast.error(this.store.message(e));
    } finally {
      this.changingPassword.set(false);
    }
  }

  /** The module a feature guard just denied, if any, from the backend verdict. */
  readonly deniedFeatureLabel = computed(() => {
    const key = this.features.lastDenied();
    if (!key) return '';
    return this.features.flags()[key]?.label ?? key;
  });

  readonly todayLabel = computed(() => {
    const day = this.store.today();
    if (!day) return '';
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(new Date(day + 'T12:00:00Z'));
  });

  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  });

  private shiftDays(iso: string, days: number): string {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  }

  readonly range = computed(() => {
    const today = this.store.today();
    switch (this.period()) {
      case 'yesterday': {
        const y = this.shiftDays(today, -1);
        return { from: y, to: y };
      }
      case 'week':
        return { from: this.shiftDays(today, -6), to: today };
      case 'month':
        return { from: today.slice(0, 8) + '01', to: today };
      default:
        return { from: today, to: today };
    }
  });

  readonly rangeLabel = computed(
    () => this.periods.find((p) => p.key === this.period())?.label ?? 'Today',
  );
  private readonly rangeText = computed(() => {
    const { from, to } = this.range();
    return from === to ? from : `${from} to ${to}`;
  });

  readonly todayEntries = computed(() =>
    this.store
      .serviceEntries()
      .filter((e) => e.businessDate === this.store.today() && e.status !== 'cancelled'),
  );
  readonly periodEntries = computed(() => {
    const { from, to } = this.range();
    return this.store
      .serviceEntries()
      .filter((e) => e.businessDate >= from && e.businessDate <= to && e.status !== 'cancelled');
  });
  readonly recentEntries = computed(() => this.periodEntries().slice(0, 5));

  money(n: number): string {
    return '₹' + Math.round(Number.isFinite(n) ? n : 0).toLocaleString('en-IN');
  }
  /** Weekday text for an ISO date label; other labels are shown as they are. */
  private dayName(label: string, style: 'short' | 'long'): string {
    if (!label || !/^\d{4}-\d{2}-\d{2}/.test(label)) return label || '';
    const d = new Date(label.slice(0, 10) + 'T12:00:00Z');
    return isNaN(d.getTime())
      ? label
      : new Intl.DateTimeFormat('en-IN', { weekday: style }).format(d);
  }
  initials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
  }
  methodLabel(m: string): string {
    return (
      (
        { cash: 'Cash', upi: 'UPI', card: 'Card', split: 'Split', pending: 'Pending' } as Record<
          string,
          string
        >
      )[m] ?? m
    );
  }
  methodIcon(m: PaymentMethod): string {
    return (
      (
        {
          cash: 'wallet',
          upi: 'phone',
          card: 'receipt',
          split: 'receipt',
          pending: 'clock',
        } as Record<string, string>
      )[m] ?? 'wallet'
    );
  }
  statusLabel(s: PaymentStatus): string {
    return (
      (
        { paid: 'Paid', partially_paid: 'Partial', pending: 'Pending', voided: 'Void' } as Record<
          string,
          string
        >
      )[s] ?? s
    );
  }
  serviceText(entry: ServiceEntry): string {
    return entry.services.map((s) => s.name).join(' + ') || '—';
  }

  readonly kpis = computed(() => [
    {
      label: 'Revenue',
      value: this.money(this.metrics().revenue),
      note: this.rangeLabel(),
      icon: 'wallet',
    },
    {
      label: 'Service units',
      value: String(this.metrics().services),
      note: this.rangeLabel(),
      icon: 'scissors',
    },
    {
      label: 'Transactions',
      value: String(this.metrics().visits),
      note: 'Transactions recorded',
      icon: 'receipt',
    },
    {
      label: 'Net income',
      value: this.money(this.metrics().revenue - this.metrics().expenses),
      note: 'After expenses',
      icon: 'trending-up',
    },
  ]);

  readonly miniStats = computed(() => [
    {
      label: 'Total employees',
      value: String(this.store.employees().filter((e) => e.active).length),
      note: 'Active staff',
      icon: 'users',
    },
    {
      label: 'Total services',
      value: String(this.store.services().filter((s) => s.active).length),
      note: 'Active services',
      icon: 'scissors',
    },
    {
      label: 'Total customers',
      value: this.store.customers().length.toLocaleString('en-IN'),
      note: 'In your salon',
      icon: 'user',
    },
    {
      label: 'Expenses',
      value: this.money(this.metrics().expenses),
      note: this.rangeLabel(),
      icon: 'receipt',
    },
    {
      label: 'Pending payments',
      value: this.money(this.metrics().outstanding),
      note: 'All outstanding invoices',
      icon: 'clock',
    },
  ]);

  readonly collections = computed(() => {
    const totals = this.metrics().methods;
    const sum = this.collected();
    return (['cash', 'upi', 'card'] as const).map((key) => {
      const amount = totals[key] ?? 0;
      return {
        key,
        label: `${this.methodLabel(key)} collection`,
        icon: this.methodIcon(key),
        color: METHOD_COLORS[key],
        amount,
        pct: sum > 0 ? Math.round((amount / sum) * 100) : 0,
        count: this.periodEntries().filter((e) => e.paymentMethod === key).length,
      };
    });
  });
  readonly reconciledLabel = computed(() =>
    this.metrics().outstanding > 0
      ? `${this.money(this.metrics().outstanding)} outstanding (all dates)`
      : 'Fully reconciled',
  );

  readonly weekly = computed(() => {
    const values = new Map(this.metrics().chart.map(r => [r.label, Number(r.value) || 0]));
    const chart: { label: string; value: number }[] = [];
    const { from, to } = this.range();
    for (let day = from; day <= to; day = this.shiftDays(day, 1))
      chart.push({ label: day, value: values.get(day) ?? 0 });
    const total = chart.reduce((s, r) => s + r.value, 0);
    const max = Math.max(...chart.map((r) => r.value), 1);
    const days = chart.length || 1;
    const best = chart.reduce(
      (b, r, i) => (r.value > (b?.value ?? -1) ? { ...r, index: i } : b),
      null as { label: string; value: number; index: number } | null,
    );
    const slot = 340 / Math.max(chart.length, 1);
    const bars = chart.map((r, i) => {
      const h = r.value > 0 ? Math.max(3, (r.value / max) * 84) : 2;
      const w = Math.min(22, slot * 0.46);
      const x = 12 + i * slot + (slot - w) / 2;
      return {
        x,
        y: 100 - h,
        w,
        h,
        cx: x + w / 2,
        cy: 100 - h,
        label: this.dayName(r.label, 'short'),
        value: r.value,
        best: i === best?.index && r.value > 0,
      };
    });
    return {
      total,
      average: total / days,
      best,
      bestLabel: best ? this.dayName(best.label, 'long') : '',
      bars,
      line: bars.map((b) => `${b.cx.toFixed(1)},${b.cy.toFixed(1)}`).join(' '),
    };
  });

  readonly todayAppointments = computed(() =>
    this.store.appointments().filter((a) => a.date === this.store.today()),
  );
  readonly todayPendingAppts = computed(
    () => this.todayAppointments().filter((a) => a.status === 'Booked').length,
  );
  readonly upcomingAppointments = computed(() => {
    const today = this.store.today();
    const end = this.shiftDays(today, 1);
    return this.store
      .appointments()
      .filter((a) => a.date >= today && a.date <= end && a.status === 'Booked')
      .slice(0, 4);
  });

  readonly serviceMix = computed(() => {
    const rows = this.metrics().topServices.filter((r) => r.count > 0);
    const top = rows.slice(0, 4);
    const rest = rows.slice(4).reduce((s, r) => s + r.count, 0);
    const items = top.map((r, i) => ({
      name: r.name,
      count: r.count,
      pct: 0,
      color: MIX_COLORS[i],
    }));
    if (rest > 0) items.push({ name: 'Other services', count: rest, pct: 0, color: MIX_COLORS[4] });
    const total = items.reduce((s, r) => s + r.count, 0);
    let acc = 0;
    const stops = items.map((r) => {
      const from = (acc / total) * 100;
      acc += r.count;
      r.pct = Math.round((r.count / total) * 100);
      return `${r.color} ${from.toFixed(1)}% ${((acc / total) * 100).toFixed(1)}%`;
    });
    return { items, total, gradient: stops.length ? `conic-gradient(${stops.join(', ')})` : '' };
  });

  readonly employeeRows = computed(() => {
    const list = this.store
      .employees()
      .filter((e) => e.active)
      .sort((a, b) => b.salesToday - a.salesToday)
      .slice(0, 4);
    const max = Math.max(...list.map((e) => e.salesToday), 1);
    return list.map((e) => ({ ...e, pct: Math.round((e.salesToday / max) * 100) }));
  });
  readonly activeStaffCount = computed(() => this.store.employees().filter((e) => e.active).length);

  dayPart(iso: string): string {
    const d = new Date(iso + 'T12:00:00Z');
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric' }).format(d);
  }
  monthPart(iso: string): string {
    const d = new Date(iso + 'T12:00:00Z');
    return new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(d).toUpperCase();
  }

  goTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  async logout(): Promise<void> {
    try {
      await this.store.logout();
      this.toast.success('आपला लॉग आउट झाले आहे', 'Logout');
      this.router.navigateByUrl('/auth/login');
    } catch (e) {
      this.toast.error(this.store.message(e));
    }
  }
}
