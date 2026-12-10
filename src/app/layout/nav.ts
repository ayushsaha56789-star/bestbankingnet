export interface NavItem {
  /** i18n key */
  label: string;
  icon: string;
  link: string;
  tour?: string;
  badge?: 'bills' | 'new';
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: 'nav.overview',
    items: [
      { label: 'nav.dashboard', icon: 'layout-dashboard', link: '/app/dashboard' },
      { label: 'nav.accounts', icon: 'landmark', link: '/app/accounts' },
      { label: 'nav.analytics', icon: 'chart-pie', link: '/app/analytics' },
    ],
  },
  {
    label: 'nav.payments',
    items: [
      { label: 'nav.transfers', icon: 'send', link: '/app/transfers' },
      { label: 'nav.upi', icon: 'scan-line', link: '/app/upi' },
      { label: 'nav.bills', icon: 'receipt', link: '/app/bills', badge: 'bills' },
    ],
  },
  {
    label: 'nav.products',
    items: [
      { label: 'nav.cards', icon: 'credit-card', link: '/app/cards' },
      { label: 'nav.savings', icon: 'piggy-bank', link: '/app/savings' },
    ],
  },
  {
    label: 'nav.support',
    items: [
      { label: 'nav.assistant', icon: 'sparkles', link: '/app/assistant', tour: 'assistant', badge: 'new' },
      { label: 'nav.help', icon: 'life-buoy', link: '/app/help' },
      { label: 'nav.settings', icon: 'settings', link: '/app/settings' },
    ],
  },
];

/** Mobile bottom bar: Home, Pay, (Scan — centre button), Cards, More. */
export const BOTTOM_NAV: NavItem[] = [
  { label: 'nav.home', icon: 'house', link: '/app/dashboard' },
  { label: 'nav.pay', icon: 'send', link: '/app/transfers' },
  { label: 'nav.cards', icon: 'credit-card', link: '/app/cards' },
];

export const ALL_NAV_ITEMS = NAV.flatMap((g) => g.items);
