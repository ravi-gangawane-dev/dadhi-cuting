export const employeeNavigation = [
  { key: 'dashboard', label: 'My Dashboard', route: '/dashboard', icon: 'home', feature: '' },
  {
    key: 'pos',
    label: 'Quick Service Entry',
    route: '/services/new',
    icon: 'plus',
    feature: 'services',
  },
  {
    key: 'payments',
    label: 'My Transactions',
    route: '/payments',
    icon: 'wallet',
    feature: 'payments',
  },
  {
    key: 'appointments',
    label: 'My Appointments',
    route: '/appointments',
    icon: 'calendar',
    feature: 'appointments',
  },
  {
    key: 'reports',
    label: 'My Performance',
    route: '/my/performance',
    icon: 'chart',
    feature: 'reports',
  },
  { key: 'profile', label: 'My Profile', route: '/my/profile', icon: 'user', feature: '' },
];
