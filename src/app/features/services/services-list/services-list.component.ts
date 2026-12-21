import { CustomDialogComponent } from '../../../shared/components/custom-dialog/custom-dialog.component';
import { Component, effect, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';
import { ToastService } from '../../../core/services/toast.service';
import { StorageService } from '../../../core/data-access/storage.service';
import { SalonService } from '../../../shared/models/salon.models';

@Component({
  selector: 'app-services-list',
  standalone: true,
  imports: [CustomDialogComponent, FormsModule, AppHeaderComponent, IconComponent],
  templateUrl: './services-list.component.html',
  styleUrl: './services-list.component.scss',
})
export class ServicesListComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);
  private readonly toast = inject(ToastService);
  private readonly storage = inject(StorageService);

  readonly selectedCategory = signal('');
  readonly categoryName = signal('');
  readonly renamingId = signal('');
  readonly renamingName = signal('');
  async addCategory() {
    try {
      await this.store.addCategory(this.categoryName());
      this.categoryName.set('');
    } catch (e) {
      this.store.error.set(this.store.message(e));
    }
  }
  startRename(id: string, name: string) {
    this.renamingId.set(id);
    this.renamingName.set(name);
  }
  async saveRename() {
    if (!this.renamingId()) return;
    try {
      await this.store.updateServiceCategory(this.renamingId(), { name: this.renamingName() });
      this.renamingId.set('');
      this.renamingName.set('');
    } catch {
      /* Store surfaces the error. */
    }
  }
  async toggleCategory(id: string, active: boolean) {
    try {
      await this.store.updateServiceCategory(id, { active: !active });
    } catch {
      /* Store surfaces the error. */
    }
  }
  readonly editId = signal('');
  readonly showArchived = signal(false);
  searchQuery = signal<string>('');
  showAddModal = signal<boolean>(false);

  // Form State for new service
  newServiceName = signal<string>('');
  newServicePrice = signal<number>(250);
  newServiceDuration = signal<number>(30);
  newServiceCategory = signal<any>('Hair');
  newServiceDescription = signal<string>('');
  /** New image chosen in the form, uploaded only when the service is saved. */
  readonly pendingImage = signal<File | null>(null);
  readonly pendingImagePreview = signal('');
  readonly removeExistingImage = signal(false);
  /** Signed URLs for stored service images (keyed by service id). */
  readonly imageUrls = signal<Record<string, string>>({});

  constructor() {
    effect((cleanup) => {
      const salonId = this.store.salon().id;
      const services = this.store.services();
      let cancelled = false;
      cleanup(() => (cancelled = true));
      if (!salonId) return;
      const known = this.imageUrls();
      const missing = services.filter(
        (s) => s.imageUrl && s.imageUrl.startsWith(`${salonId}/services/`) && !known[s.id],
      );
      if (!missing.length) return;
      void Promise.all(
        missing.map(async (s) => {
          try {
            return [s.id, await this.storage.signedUrl(s.imageUrl!)] as const;
          } catch {
            return null;
          }
        }),
      ).then((pairs) => {
        if (cancelled) return;
        const next = { ...this.imageUrls() };
        for (const pair of pairs) if (pair) next[pair[0]] = pair[1];
        this.imageUrls.set(next);
      });
    });
  }

  readonly filteredServices = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q)
      return this.store
        .services()
        .filter(
          (s) =>
            (this.showArchived() || s.active) &&
            (!this.selectedCategory() || s.category === this.selectedCategory()),
        );
    return this.store
      .services()
      .filter(
        (s) =>
          (this.showArchived() || s.active) &&
          (!this.selectedCategory() || s.category === this.selectedCategory()) &&
          (s.name.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q) ||
            (s.nameMarathi && s.nameMarathi.includes(q))),
      );
  });

  openAddModal(): void {
    this.editId.set('');
    this.newServiceName.set('');
    this.newServicePrice.set(250);
    this.newServiceDuration.set(30);
    this.newServiceDescription.set('');
    this.resetImageState();
    this.showAddModal.set(true);
  }

  private resetImageState(): void {
    this.pendingImage.set(null);
    this.pendingImagePreview.set('');
    this.removeExistingImage.set(false);
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    input.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.toast.error('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      this.toast.error('Choose an image up to 5 MB.');
      return;
    }
    this.pendingImage.set(file);
    this.pendingImagePreview.set(URL.createObjectURL(file));
    this.removeExistingImage.set(false);
  }

  clearImage(): void {
    const hasStored = !!this.store.services().find((s) => s.id === this.editId())?.imageUrl;
    this.pendingImage.set(null);
    this.pendingImagePreview.set('');
    this.removeExistingImage.set(hasStored);
  }

  async saveNewService(): Promise<void> {
    if (this.store.saving()) return;
    try {
      const name = this.newServiceName().trim();
      if (!name) return;
      const description = this.newServiceDescription().trim();
      if (description.length > 500) {
        this.toast.error('Description must be 500 characters or fewer.');
        return;
      }
      const payload = {
        name,
        category: this.newServiceCategory(),
        price: Number(this.newServicePrice()),
        durationMinutes: Number(this.newServiceDuration()),
        description,
      };
      let id = this.editId();
      if (id) await this.store.updateService(id, payload);
      else {
        const created = (await this.store.addService(payload)) as { id?: string } | undefined;
        id = created?.id ?? '';
      }

      const salonId = this.store.salon().id;
      const image = this.pendingImage();
      if (id && salonId && image) {
        try {
          await this.storage.replace(salonId, 'services', id, image);
          await this.store.refresh();
        } catch (e) {
          this.toast.error(`Service saved, but image upload failed: ${this.store.message(e)}`);
        }
      } else if (id && salonId && this.removeExistingImage()) {
        try {
          await this.storage.remove(salonId, 'services', id);
          await this.store.refresh();
        } catch (e) {
          this.toast.error(`Image could not be removed: ${this.store.message(e)}`);
        }
      }

      this.showAddModal.set(false);
    } catch {
      /* Store displays the error; keep the form open. */
    }
  }
  editService(s: SalonService) {
    this.editId.set(s.id);
    this.newServiceName.set(s.name);
    this.newServicePrice.set(s.price);
    this.newServiceDuration.set(s.durationMinutes);
    this.newServiceCategory.set(s.category);
    this.newServiceDescription.set(s.description ?? '');
    this.resetImageState();
    this.showAddModal.set(true);
  }
  async archive(s: SalonService) {
    try {
      await this.store.updateService(s.id, { active: !s.active });
    } catch {}
  }
}
