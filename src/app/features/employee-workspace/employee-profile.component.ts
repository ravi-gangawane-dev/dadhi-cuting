import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SalonStoreService } from '../../core/services/salon-store.service';
import { AppHeaderComponent } from '../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-employee-profile',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, IconComponent],
  template: ` <app-header title="My Profile" [showBack]="true" backUrl="/dashboard" />
    <div class="dc-content prof-page">
      <section class="prof-card" aria-label="Salon information">
        <div class="prof-head">
          <span class="prof-tile" aria-hidden="true">
            <app-icon name="scissors" [size]="18" />
          </span>
          <div>
            <h2>Salon information</h2>
            <p>Your salon details. This information is read-only.</p>
          </div>
        </div>
        <dl class="prof-facts">
          <div class="prof-fact">
            <dt>
              <app-icon name="home" [size]="14" />
              Salon
            </dt>
            <dd>{{ store.salon().name }}</dd>
          </div>
          <div class="prof-fact">
            <dt>
              <app-icon name="map-pin" [size]="14" />
              City
            </dt>
            <dd>{{ store.salon().city }}</dd>
          </div>
          <div class="prof-fact">
            <dt>
              <app-icon name="phone" [size]="14" />
              Phone
            </dt>
            <dd>{{ store.salon().phone }}</dd>
          </div>
          <div class="prof-fact">
            <dt>
              <app-icon name="clock" [size]="14" />
              Hours
            </dt>
            <dd>{{ store.salon().openingTime }}–{{ store.salon().closingTime }}</dd>
          </div>
          <div class="prof-fact">
            <dt>
              <app-icon name="server" [size]="14" />
              Timezone
            </dt>
            <dd>{{ store.salon().timezone }}</dd>
          </div>
        </dl>
      </section>

      @if (message()) {
        <p
          class="prof-status"
          [class.error]="statusKind() === 'error'"
          [attr.role]="statusKind() === 'error' ? 'alert' : 'status'"
        >
          {{ message() }}
        </p>
      }

      <div class="prof-grid">
        <form class="prof-card" (ngSubmit)="save()">
          <div class="prof-head">
            <span class="prof-tile" aria-hidden="true">
              <app-icon name="user" [size]="18" />
            </span>
            <div>
              <h2>Personal details</h2>
              <p>Update the name and phone linked to your account.</p>
            </div>
          </div>
          <div class="prof-fields">
            <label class="prof-field"
              >Name<input
                name="name"
                required
                autocomplete="name"
                [disabled]="busy()"
                [ngModel]="name()"
                (ngModelChange)="name.set($event)"
            /></label>
            <label class="prof-field"
              >Phone<input
                type="tel"
                name="phone"
                autocomplete="tel"
                [disabled]="busy()"
                [ngModel]="phone()"
                (ngModelChange)="phone.set($event)"
            /></label>
          </div>
          <div class="prof-actions">
            <button type="submit" class="prof-btn" [disabled]="busy()">Save profile</button>
          </div>
        </form>

        <form class="prof-card" (ngSubmit)="changePassword()">
          <div class="prof-head">
            <span class="prof-tile" aria-hidden="true">
              <app-icon name="lock" [size]="18" />
            </span>
            <div>
              <h2>Change password</h2>
              <p>Choose a new password for your sign in.</p>
            </div>
          </div>
          <div class="prof-field">
            <label class="prof-label" for="prof-password">New password</label>
            <span class="prof-input-wrap">
              <input
                id="prof-password"
                name="password"
                [type]="showPassword() ? 'text' : 'password'"
                autocomplete="new-password"
                minlength="8"
                required
                [disabled]="busy()"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
              />
              <button
                type="button"
                class="prof-eye"
                (click)="showPassword.set(!showPassword())"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
              >
                <app-icon name="eye" [size]="17" />
              </button>
            </span>
            <p class="prof-hint">Use at least 8 characters. You will use it to sign in.</p>
          </div>
          <div class="prof-actions">
            <button type="submit" class="prof-btn" [disabled]="busy()">Update password</button>
          </div>
        </form>
      </div>
    </div>`,
  styleUrl: './employee-profile.component.scss',
})
export class EmployeeProfileComponent {
  readonly store = inject(SalonStoreService);
  readonly name = signal(this.store.currentUser().name);
  readonly phone = signal(this.store.profilePhone());
  readonly password = signal('');
  readonly busy = signal(false);
  readonly message = signal('');
  readonly statusKind = signal<'ok' | 'error'>('ok');
  readonly showPassword = signal(false);
  async save() {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    try {
      await this.store.updateProfile(this.name(), this.phone());
      this.statusKind.set('ok');
      this.message.set('Profile saved.');
    } catch (e) {
      this.statusKind.set('error');
      this.message.set(this.store.message(e));
    } finally {
      this.busy.set(false);
    }
  }
  async changePassword() {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    try {
      await this.store.auth.updatePassword(this.password());
      await this.store.auth.clearMustChangePassword();
      this.password.set('');
      this.statusKind.set('ok');
      this.message.set('Password updated.');
    } catch (e) {
      this.statusKind.set('error');
      this.message.set(this.store.message(e));
    } finally {
      this.busy.set(false);
    }
  }
}
