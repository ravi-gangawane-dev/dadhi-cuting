import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SalonStoreService } from '../../core/services/salon-store.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-required-password',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `<div class="rp-page">
    <section class="rp-card" aria-labelledby="rp-title">
      <header class="rp-head">
        <p class="rp-brand">
          <app-icon name="scissors" [size]="18" />
          <span>DADHICUTING</span>
        </p>
        <span class="rp-mark" aria-hidden="true">
          <app-icon name="shield" [size]="18" />
        </span>
      </header>

      <div class="rp-intro">
        <span class="rp-tile" aria-hidden="true">
          <app-icon name="lock" [size]="22" />
        </span>
        <div>
          <h1 id="rp-title">Choose your password</h1>
          <p class="rp-lead">Replace your temporary password to access your workspace.</p>
        </div>
      </div>

      <form class="rp-form" (ngSubmit)="save()">
        <div class="rp-field">
          <label class="rp-label" for="rp-password">New password</label>
          <div class="rp-input-wrap">
            <input
              id="rp-password"
              name="password"
              [type]="showPassword() ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Enter a new password"
              required
              minlength="8"
              [disabled]="busy()"
              [ngModel]="password()"
              (ngModelChange)="password.set($event)"
            />
            <button
              type="button"
              class="rp-eye"
              (click)="showPassword.set(!showPassword())"
              [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
            >
              <app-icon name="eye" [size]="17" />
            </button>
          </div>
          <p class="rp-hint">Use at least 8 characters. You will use it to sign in.</p>
        </div>

        @if (error()) {
          <p class="rp-error" role="alert">{{ error() }}</p>
        }

        <button type="submit" class="rp-submit" [disabled]="busy()">
          <span>{{ busy() ? 'Updating…' : 'Update password' }}</span>
          @if (!busy()) {
            <app-icon name="arrow-right" [size]="16" />
          }
        </button>
      </form>

      <footer class="rp-foot">
        <span class="rp-or" aria-hidden="true"><span></span>or<span></span></span>
        <button type="button" class="rp-logout" [disabled]="busy()" (click)="logout()">
          <app-icon name="logout" [size]="16" />
          <span>Log out</span>
        </button>
      </footer>
    </section>

    <p class="rp-copyright">© DADHICUTING · Your salon data stays private to your account.</p>
  </div>`,
  styleUrl: './required-password.component.scss',
})
export class RequiredPasswordComponent {
  private readonly store = inject(SalonStoreService);
  private readonly router = inject(Router);
  readonly password = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);
  async save() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      await this.store.auth.updatePassword(this.password());
      await this.store.auth.clearMustChangePassword();
      this.password.set('');
      this.store.clear();
      await this.router.navigateByUrl('/dashboard');
    } catch (error) { this.error.set(this.store.message(error)); }
    finally { this.busy.set(false); }
  }
  async logout() {
    try { await this.store.logout(); await this.router.navigateByUrl('/auth/login'); }
    catch (error) { this.error.set(this.store.message(error)); }
  }
}
