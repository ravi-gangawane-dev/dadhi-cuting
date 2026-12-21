import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppHeaderComponent } from '../../../shared/components/app-header/app-header.component';
import { CustomDialogComponent } from '../../../shared/components/custom-dialog/custom-dialog.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-expense-categories',
  standalone: true,
  imports: [FormsModule, AppHeaderComponent, CustomDialogComponent, IconComponent],
  templateUrl: './expense-categories.component.html',
  styleUrl: './expense-categories.component.scss',
})
export class ExpenseCategoriesComponent {
  readonly store = inject(SalonStoreService);
  readonly i18n = inject(TranslationService);

  readonly newCategory = signal('');
  readonly renamingId = signal('');
  readonly renamingName = signal('');
  readonly deleting = signal<{ id: string; name: string } | null>(null);

  readonly rows = computed(() => {
    const expenses = this.store.expenses();
    return this.store.expenseCategories().map((cat) => {
      const used = expenses.filter((e) => e.category === cat.name);
      return {
        id: cat.id,
        name: cat.name,
        count: used.length,
        total: used.reduce((s, e) => s + e.amount, 0),
      };
    });
  });

  readonly usedTotal = computed(() => this.rows().reduce((s, r) => s + r.total, 0));
  readonly usedCount = computed(() => this.rows().filter((r) => r.count > 0).length);

  formatCurrency(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  async addCategory(): Promise<void> {
    if (!this.newCategory().trim()) return;
    try {
      await this.store.addExpenseCategory(this.newCategory());
      this.newCategory.set('');
    } catch {
      /* Store surfaces the error. */
    }
  }

  startRename(id: string, name: string): void {
    this.renamingId.set(id);
    this.renamingName.set(name);
  }

  async saveRename(): Promise<void> {
    if (!this.renamingId()) return;
    try {
      await this.store.renameExpenseCategory(this.renamingId(), this.renamingName());
      this.renamingId.set('');
      this.renamingName.set('');
    } catch {
      /* Store surfaces the error. */
    }
  }

  async confirmDelete(): Promise<void> {
    const category = this.deleting();
    if (!category || this.store.saving()) return;
    try {
      await this.store.deleteExpenseCategory(category.id);
      if (this.renamingId() === category.id) {
        this.renamingId.set('');
        this.renamingName.set('');
      }
      this.deleting.set(null);
    } catch {
      /* Store surfaces the error; keep the dialog open. */
    }
  }
}
