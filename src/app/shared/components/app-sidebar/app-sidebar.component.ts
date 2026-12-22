import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { SalonStoreService } from '../../../core/services/salon-store.service';
import { UiStateService } from '../../../core/services/ui-state.service';
import { FeatureAccessService } from '../../../core/services/feature-access.service';
import { IconComponent } from '../icon/icon.component';
import { NotificationItem } from '../../../shared/models/salon.models';

import { employeeNavigation } from '../../../core/services/employee-navigation';

interface NavItem {
  key: string;
  label: string;
  route: string;
  query?: Record<string, string>;
  basePath: string;
  feature?: string;
}

@Component({
  selector: 'app-shell-nav',
  standalone: true,
  imports: [RouterLink, IconComponent],
  templateUrl: './app-sidebar.component.html',
  styleUrl: './app-sidebar.component.scss',
})
export class AppSidebarComponent {
  private readonly router = inject(Router);
  readonly store = inject(SalonStoreService);
  readonly uiState = inject(UiStateService);
  readonly flags = inject(FeatureAccessService);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects || e.url),
    ),
    { initialValue: this.router.url },
  );

  readonly search = signal('');
  readonly searchOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly notifOpen = signal(false);

  /** Most recent notifications shown in the topbar bell panel. */
  readonly recentNotifications = computed(() => this.store.notifications().slice(0, 6));

  readonly menuIcons: Record<string, string> = {
    dashboard: 'home',
    employees: 'users',
    customers: 'user',
    services: 'scissors',
    pos: 'plus',
    payments: 'wallet',
    expenses: 'receipt',
    closing: 'check',
    reports: 'chart',
    authentication: 'lock',
    'salon-profile': 'scissors',
    roles: 'shield',
    settings: 'settings',
    appointments: 'calendar',
    profile: 'user',
  };

  readonly menuGroups = computed(() =>
    (this.store.isEmployee()
      ? [{ label: 'My workspace', keys: employeeNavigation.map((i) => i.key) }]
      : [
          { label: 'Workspace', keys: ['dashboard', 'pos', 'customers', 'employees', 'services'] },
          { label: 'Business', keys: ['payments', 'expenses', 'closing', 'reports'] },
          { label: 'Administration', keys: ['roles', 'settings', 'authentication'] },
        ]
    )
      .map((group) => ({
        label: group.label,
        items: group.keys.flatMap((key) => this.visibleItems().filter((item) => item.key === key)),
      }))
      .filter((group) => group.items.length > 0),
  );

  /** Sidebar order follows the Figma workspace navigation. */
  private readonly navItems: NavItem[] = [
    {
      key: 'authentication',
      label: 'Authentication',
      route: '/settings',
      query: { section: 'account' },
      basePath: '/settings',
    },
    {
      key: 'salon-profile',
      label: 'Salon Profile',
      route: '/settings/salon',
      basePath: '/settings/salon',
    },
    { key: 'dashboard', label: 'Dashboard', route: '/dashboard', basePath: '/dashboard' },
    {
      key: 'employees',
      label: 'Employee Management',
      route: '/employees',
      basePath: '/employees',
      feature: 'employees',
    },
    {
      key: 'customers',
      label: 'Customer Management',
      route: '/customers',
      basePath: '/customers',
      feature: 'customers',
    },
    {
      key: 'services',
      label: 'Service Management',
      route: '/catalog/services',
      basePath: '/catalog/services',
      feature: 'services',
    },
    {
      key: 'pos',
      label: 'POS / Service Entry',
      route: '/services/new',
      basePath: '/services/new',
      feature: 'services',
    },
    {
      key: 'payments',
      label: 'Payment Management',
      route: '/payments',
      basePath: '/payments',
      feature: 'payments',
    },
    {
      key: 'expenses',
      label: 'Expense Management',
      route: '/expenses',
      basePath: '/expenses',
      feature: 'expenses',
    },
    {
      key: 'closing',
      label: 'Daily Closing',
      route: '/closing',
      basePath: '/closing',
      feature: 'daily_closing',
    },
    {
      key: 'reports',
      label: 'Reports & Analytics',
      route: '/reports',
      basePath: '/reports',
      feature: 'reports',
    },
    {
      key: 'roles',
      label: 'Role Management',
      route: '/settings/roles',
      basePath: '/settings/roles',
    },
    { key: 'settings', label: 'Settings', route: '/settings', basePath: '/settings' },
  ];

  readonly visibleItems = computed<NavItem[]>(() =>
    (this.store.isEmployee()
      ? employeeNavigation.map((i) => ({ ...i, basePath: i.route }))
      : this.navItems
    ).filter((item) => {
      if (item.feature && this.flags.flags()[item.feature]?.available === false) return false;
      return this.store.canAccess(item.basePath);
    }),
  );

  readonly searchResults = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return [];
    return this.visibleItems()
      .filter((item) => item.label.toLowerCase().includes(q))
      .slice(0, 6);
  });

  private readonly activeKey = computed(() => {
    const tree = this.router.parseUrl(this.currentUrl() || '');
    const primary = tree.root.children['primary'];
    const path = '/' + (primary?.segments ?? []).map((s) => s.path).join('/');
    const query = tree.queryParams;
    if (path === '/dashboard' || path === '/') return 'dashboard';
    if (path === '/my/profile') return 'profile';
    if (path === '/my/performance') return 'reports';
    if (path === '/appointments') return 'appointments';
    if (path.startsWith('/settings/salon')) return 'salon-profile';
    if (path.startsWith('/settings/roles')) return 'roles';
    if (path.startsWith('/employees')) return 'employees';
    if (path.startsWith('/customers')) return 'customers';
    if (path === '/catalog/services') return 'services';
    if (path.startsWith('/services/new')) return 'pos';
    if (path.startsWith('/payments/collect')) return 'payments';
    if (path.startsWith('/payments') || path.startsWith('/receipts')) return 'payments';
    if (path.startsWith('/expenses')) return 'expenses';
    if (path.startsWith('/closing')) return 'closing';
    if (path.startsWith('/reports')) return 'reports';
    if (path.startsWith('/settings')) {
      if (query['section'] === 'account') return 'authentication';
      if (query['section'] === 'roles') return 'roles';
      return 'settings';
    }
    return '';
  });

  constructor() {
    // A navigation closes the quick-search results.
    effect(() => {
      this.currentUrl();
      this.searchOpen.set(false);
      this.search.set('');
      this.userMenuOpen.set(false);
      this.notifOpen.set(false);
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeUserMenu();
    this.closeNotif();
  }

  isActive(key: string): boolean {
    return this.activeKey() === key;
  }

  openMenu(): void {
    this.uiState.toggleMoreMenu();
  }

  toggleUserMenu(): void {
    this.searchOpen.set(false);
    this.notifOpen.set(false);
    this.userMenuOpen.update((open) => !open);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  toggleNotif(): void {
    this.searchOpen.set(false);
    this.userMenuOpen.set(false);
    this.notifOpen.update((open) => !open);
  }

  closeNotif(): void {
    this.notifOpen.set(false);
  }

  async markAllRead(): Promise<void> {
    try {
      await this.store.markAllNotificationsRead();
    } catch {
      /* Store displays errors. */
    }
  }

  async markNotifRead(notif: NotificationItem): Promise<void> {
    if (notif.isRead) return;
    try {
      await this.store.markNotificationRead(notif.id);
    } catch {
      /* Store displays errors. */
    }
  }

  notifIcon(type: string): string {
    const map: Record<string, string> = {
      payment: 'rupee',
      expense: 'minus',
      closing: 'check',
      customer: 'user',
      pending: 'bell',
    };
    return map[type] ?? 'bell';
  }

  notifIconBg(type: string): string {
    const map: Record<string, string> = {
      payment: '#e6f2e7',
      expense: '#f9e9e3',
      closing: '#f3ebe0',
      customer: '#f3e7d8',
      pending: '#f8e9cf',
    };
    return map[type] ?? '#f3ebe0';
  }

  notifIconColor(type: string): string {
    const map: Record<string, string> = {
      payment: '#2f7d4f',
      expense: '#b4442f',
      closing: '#6f4630',
      customer: '#7a4a2b',
      pending: '#8a5a12',
    };
    return map[type] ?? '#6f4630';
  }

  openUserProfile(): void {
    this.closeUserMenu();
    void this.router.navigate([this.store.isEmployee() ? '/my/profile' : '/settings'], {
      queryParams: { section: 'account' },
    });
  }

  openSalonProfile(): void {
    this.closeUserMenu();
    void this.router.navigateByUrl('/settings/salon');
  }

  async logout(): Promise<void> {
    this.closeUserMenu();
    await this.store.logout();
    await this.router.navigateByUrl('/auth/login');
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.searchOpen.set(true);
    this.notifOpen.set(false);
  }

  onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.search.set('');
      this.searchOpen.set(false);
      return;
    }
    if (event.key === 'Enter') {
      const first = this.searchResults()[0];
      if (first) {
        event.preventDefault();
        this.openItem(first);
      }
    }
  }

  openItem(item: NavItem): void {
    this.searchOpen.set(false);
    this.search.set('');
    void this.router.navigate([item.route], { queryParams: item.query ?? {} });
  }
}
