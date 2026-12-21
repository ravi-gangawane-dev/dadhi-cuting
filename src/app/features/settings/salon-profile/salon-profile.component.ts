import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { StorageService } from '../../../core/data-access/storage.service';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-salon-profile',
  standalone: true,
  imports: [AppHeaderComponent, IconComponent, ReactiveFormsModule],
  templateUrl: './salon-profile.component.html',
  styleUrl: './salon-profile.component.scss',
})
export class SalonProfileComponent implements OnInit {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly toast = inject(ToastService);
  private readonly storage = inject(StorageService);
  private readonly fb = inject(FormBuilder);

  readonly isSaving = signal<boolean>(false);
  readonly selectedLanguage = signal<'en' | 'mr'>('en');
  readonly logoUrl = signal('');
  readonly logoBusy = signal(false);
  readonly logoError = signal('');
  readonly holidayOpen = signal(false);
  readonly weekDays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  readonly hourRanges = [
    { value: '09:00|21:00', label: '09:00 AM - 09:00 PM' },
    { value: '08:00|20:00', label: '08:00 AM - 08:00 PM' },
    { value: '09:00|20:00', label: '09:00 AM - 08:00 PM' },
    { value: '10:00|21:00', label: '10:00 AM - 09:00 PM' },
    { value: '10:00|22:00', label: '10:00 AM - 10:00 PM' },
    { value: '11:00|22:00', label: '11:00 AM - 10:00 PM' },
  ];

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+91\s?\d{5}\s?\d{5}$/)]],
    city: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    timezone: ['', [Validators.required]],
    openingTime: ['09:00', [Validators.required]],
    closingTime: ['21:00', [Validators.required]],
    businessInfoEditable: [true],
  });

  private readonly formValue = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  readonly holidays = signal<string[]>([]);
  readonly nameLength = computed(() => (this.formValue().name ?? '').length);
  readonly descriptionLength = computed(() => (this.formValue().description ?? '').length);
  readonly hoursValue = computed(
    () => `${this.formValue().openingTime}|${this.formValue().closingTime}`,
  );
  readonly hoursOptions = computed(() => {
    const current = this.hoursValue();
    const options = [...this.hourRanges];
    if (!options.some((o) => o.value === current)) {
      const [opening = '09:00', closing = '21:00'] = current.split('|');
      options.unshift({ value: current, label: `${this.formatTime(opening)} - ${this.formatTime(closing)}` });
    }
    return options;
  });

  readonly previewName = computed(() => this.formValue().name?.trim() || 'Your salon name');
  readonly previewDescription = computed(() => this.formValue().description?.trim() || '');
  readonly previewAddress = computed(() => this.formValue().city?.trim() || '');
  readonly previewPhone = computed(() => this.formValue().phone?.trim() || '');
  readonly previewEmail = computed(() => this.formValue().email?.trim() || '');
  readonly previewHours = computed(
    () =>
      `${this.formatTime(this.formValue().openingTime ?? '09:00')} - ${this.formatTime(this.formValue().closingTime ?? '21:00')}`,
  );
  readonly previewInitials = computed(
    () =>
      this.previewName()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || 'DC',
  );
  readonly holidaysText = computed(() =>
    this.holidays().length ? this.holidays().join(', ') : 'None',
  );

  ngOnInit(): void {
    const salon = this.store.salon();
    this.form.patchValue({
      name: salon.name,
      description: salon.tagline ?? '',
      phone: salon.phone,
      city: salon.city,
      email: salon.email || this.store.auth.session()?.user.email || '',
      timezone: salon.timezone,
      openingTime: salon.openingTime,
      closingTime: salon.closingTime,
      businessInfoEditable: salon.businessInfoEditable !== false,
    });
    this.selectedLanguage.set(salon.language);
    this.holidays.set([...(salon.weeklyHolidays ?? [])]);
    if (salon.id) {
      void this.storage
        .current(salon.id, 'logo', salon.id)
        .then((url) => {
          if (url) this.logoUrl.set(url);
        })
        .catch(() => {});
    }
  }

  formatTime(value: string): string {
    const [hStr = '0', m = '00'] = (value || '').split(':');
    const hour24 = Number(hStr);
    const suffix = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${m} ${suffix}`;
  }

  onHoursChange(event: Event): void {
    const [opening = '09:00', closing = '21:00'] = (
      event.target as HTMLSelectElement
    ).value.split('|');
    this.form.patchValue({ openingTime: opening, closingTime: closing });
  }

  toggleHoliday(day: string): void {
    this.holidays.update((list) => {
      const next = list.includes(day) ? list.filter((d) => d !== day) : [...list, day];
      return this.weekDays.filter((d) => next.includes(d));
    });
  }

  removeHoliday(day: string): void {
    this.holidays.update((list) => list.filter((d) => d !== day));
  }

  isHoliday(day: string): boolean {
    return this.holidays().includes(day);
  }

  async uploadLogo(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || this.logoBusy()) return;
    this.logoBusy.set(true);
    this.logoError.set('');
    try {
      const url = await this.storage.replace(
        this.store.salon().id,
        'logo',
        this.store.salon().id,
        file,
      );
      this.logoUrl.set(url);
      this.toast.show({ type: 'success', message: 'Salon logo updated.' });
    } catch (e) {
      this.logoError.set(this.store.message(e));
    } finally {
      this.logoBusy.set(false);
      input.value = '';
    }
  }

  async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.isSaving()) return;
    this.isSaving.set(true);
    try {
      const vals = this.form.getRawValue();
      await this.store.updateSalonProfile({
        name: vals.name.trim(),
        tagline: vals.description.trim(),
        phone: vals.phone.trim(),
        city: vals.city.trim(),
        email: vals.email.trim(),
        timezone: vals.timezone,
        openingTime: vals.openingTime,
        closingTime: vals.closingTime,
        language: this.selectedLanguage(),
        weeklyHolidays: this.holidays(),
        businessInfoEditable: vals.businessInfoEditable,
      });
      this.toast.show({ type: 'success', message: 'Salon profile updated successfully!' });
    } catch {
      this.toast.show({ type: 'error', message: 'Failed to save. Please try again.' });
    } finally {
      this.isSaving.set(false);
    }
  }

  onVisitSalonPage(): void {
    this.toast.show({
      type: 'info',
      title: 'Salon page',
      message: 'The public salon page is not available yet.',
    });
  }

  hasError(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && ctrl.touched);
  }
}
