import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SalonStoreService } from '../../core/services/salon-store.service';
import { periodStart } from '../../core/services/business-date';
import { ReportSummary } from '../../core/data-access/database.types';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

type Period = 'today' | 'week' | 'month';

@Component({
  selector: 'app-employee-performance',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, IconComponent],
  template: ` <app-header title="My Performance" [showBack]="true" backUrl="/dashboard" />
    <div class="dc-content perf-page">
      <section class="perf-range" aria-label="Date range">
        <div class="perf-range-top">
          <div class="perf-range-title">
            <span class="perf-range-icon" aria-hidden="true">
              <app-icon name="calendar" [size]="18" />
            </span>
            <div>
              <h2>Date range</h2>
              <p>Choose a period to see your own work.</p>
            </div>
          </div>
          <div class="perf-chips" role="group" aria-label="Quick date ranges">
            @for (p of periods; track p.key) {
              <button
                type="button"
                class="perf-chip"
                [class.active]="activePeriod() === p.key"
                [attr.aria-pressed]="activePeriod() === p.key"
                (click)="applyPeriod(p.key)"
              >
                {{ p.label }}
              </button>
            }
          </div>
        </div>
        <div class="perf-dates">
          <label class="perf-field"
            >From
            <input
              type="date"
              name="from"
              [max]="to()"
              [ngModel]="from()"
              (ngModelChange)="from.set($event)"
            />
          </label>
          <label class="perf-field"
            >To
            <input
              type="date"
              name="to"
              [min]="from()"
              [ngModel]="to()"
              (ngModelChange)="to.set($event)"
            />
          </label>
        </div>
      </section>

      <section class="performance-card perf-card" aria-label="Performance summary">
        <div class="perf-card-head">
          <h2>Performance summary</h2>
          <p>Only your completed work is included.</p>
        </div>
        @if (loading()) {
          <p class="perf-state" role="status">Loading performance...</p>
        }
        @if (error()) {
          <p class="perf-error" role="alert">{{ error() }}</p>
        }
        @if (report(); as r) {
          <dl class="perf-kpis">
            <div class="perf-kpi primary">
              <dt>
                <span class="perf-tile" aria-hidden="true">
                  <app-icon name="rupee" [size]="18" />
                </span>
                My revenue
              </dt>
              <dd>&#8377;{{ r.revenue }}</dd>
              <p class="perf-kpi-note">Billed from your completed work</p>
            </div>
            <div class="perf-kpi">
              <dt>
                <span class="perf-tile" aria-hidden="true">
                  <app-icon name="receipt" [size]="18" />
                </span>
                My transactions
              </dt>
              <dd>{{ r.visits }}</dd>
              <p class="perf-kpi-note">Completed transactions</p>
            </div>
            <div class="perf-kpi">
              <dt>
                <span class="perf-tile" aria-hidden="true">
                  <app-icon name="scissors" [size]="18" />
                </span>
                Services completed
              </dt>
              <dd>{{ r.services }}</dd>
              <p class="perf-kpi-note">Service units in this range</p>
            </div>
            <div class="perf-kpi">
              <dt>
                <span class="perf-tile warn" aria-hidden="true">
                  <app-icon name="clock" [size]="18" />
                </span>
                Outstanding
              </dt>
              <dd>&#8377;{{ r.outstanding }}</dd>
              <p class="perf-kpi-note">Not yet collected</p>
            </div>
            @if (commission(); as c) {
              <div class="perf-kpi perf-commission">
                <dt>
                  <span class="perf-tile" aria-hidden="true">
                    <app-icon name="rupee" [size]="18" />
                  </span>
                  Estimated commission
                </dt>
                <dd>&#8377;{{ c.commission }}</dd>
                <p class="perf-kpi-note">{{ c.rate }}% of &#8377;{{ c.sales }} billed</p>
              </div>
            }
          </dl>
        }
      </section>
    </div>`,
  styleUrl: './employee-performance.component.scss',
})
export class EmployeePerformanceComponent {
  readonly store = inject(SalonStoreService);
  readonly from = signal(this.store.today());
  readonly to = signal(this.store.today());
  readonly report = signal<ReportSummary | null>(null);
  readonly commission = signal<{ rate: number; sales: number; commission: number } | null>(null);
  readonly error = signal('');
  readonly loading = signal(false);
  readonly periods: { key: Period; label: string }[] = [
    { key: 'today', label: 'Today' },
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
  ];
  readonly activePeriod = computed<Period | null>(() => {
    const today = this.store.today();
    if (this.to() !== today) return null;
    return this.periods.find((p) => periodStart(today, p.key) === this.from())?.key ?? null;
  });
  constructor() {
    effect((cleanup) => {
      const from = this.from(),
        to = this.to();
      let cancelled = false;
      cleanup(() => {
        cancelled = true;
      });
      this.report.set(null);
      this.commission.set(null);
      this.error.set('');
      this.loading.set(false);
      if (!from || !to || from > to) {
        this.error.set('Choose a valid date range.');
        return;
      }
      this.loading.set(true);
      if (this.store.canViewOwnCommission()) {
        void this.store
          .commissionSummary(from, to)
          .then((c) => {
            if (!cancelled) this.commission.set(c);
          })
          .catch(() => {
            if (!cancelled) this.commission.set(null);
          });
      }
      void this.store
        .report(from, to)
        .then((r) => {
          if (!cancelled) this.report.set(r);
        })
        .catch((e) => {
          if (!cancelled) this.error.set(this.store.message(e));
        })
        .finally(() => {
          if (!cancelled) this.loading.set(false);
        });
    });
  }
  applyPeriod(period: Period) {
    const today = this.store.today();
    this.from.set(periodStart(today, period));
    this.to.set(today);
  }
}
