import {
  Account,
  AppNotification,
  BankCard,
  BankSnapshot,
  Biller,
  CategoryId,
  Payee,
  SavingsGoal,
  Transaction,
  TxnMode,
  UpiContact,
  UserProfile,
} from '../models/banking.models';

/** Deterministic PRNG so the demo data is identical on every first load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const daysFromNow = (d: number, hour = 10, minute = 0): string => {
  const x = new Date();
  x.setDate(x.getDate() + d);
  x.setHours(hour, minute, 0, 0);
  return x.toISOString();
};

export const PROFILE: UserProfile = {
  id: 'usr_01',
  customerId: 'NX48213907',
  firstName: 'Aarav',
  lastName: 'Sharma',
  email: 'aarav.sharma@nexamail.in',
  phone: '+91 98450 43210',
  dob: '1994-08-17',
  pan: 'ABKPS4821L',
  address: '42, 5th Cross, Koramangala 4th Block',
  city: 'Bengaluru, Karnataka 560034',
  upiId: 'aarav@nexa',
  kycStatus: 'verified',
  memberSince: '2021-03-14',
  tier: 'Premier',
};

const ACCOUNTS: Account[] = [
  {
    id: 'acc-sav',
    type: 'savings',
    name: 'NexaOne Savings',
    number: '50100248214821',
    ifsc: 'NEXA0001024',
    branch: 'Koramangala, Bengaluru',
    balance: 482350.75,
    interestRate: 3.5,
    openedOn: '2021-03-14',
    nominee: 'Sunita Sharma (Mother)',
    primary: true,
  },
  {
    id: 'acc-sal',
    type: 'salary',
    name: 'Salary Account',
    number: '50100391027730',
    ifsc: 'NEXA0001024',
    branch: 'Koramangala, Bengaluru',
    balance: 126480.2,
    interestRate: 3.0,
    openedOn: '2022-07-01',
    nominee: 'Sunita Sharma (Mother)',
  },
  {
    id: 'acc-fd',
    type: 'fixed-deposit',
    name: 'Fixed Deposit · 444 days',
    number: '70200118450092',
    ifsc: 'NEXA0001024',
    branch: 'Koramangala, Bengaluru',
    balance: 500000,
    interestRate: 7.25,
    openedOn: '2026-05-12',
    nominee: 'Sunita Sharma (Mother)',
    maturityDate: '2027-07-30',
    maturityAmount: 545120,
  },
];

const PAYEES: Payee[] = [
  { id: 'p1', name: 'Priya Sharma', nickname: 'Sister', bank: 'HDFC Bank', accountNumber: '50100482917734', ifsc: 'HDFC0000240', upiId: 'priya.sharma@okhdfc', favourite: true, lastPaid: daysFromNow(-6) },
  { id: 'p2', name: 'Sunita Sharma', nickname: 'Mom', bank: 'State Bank of India', accountNumber: '32019457780', ifsc: 'SBIN0004391', upiId: 'sunita.s@oksbi', favourite: true, lastPaid: daysFromNow(-25) },
  { id: 'p3', name: 'Rajesh Gupta', nickname: 'Landlord', bank: 'ICICI Bank', accountNumber: '004501558820', ifsc: 'ICIC0000045', favourite: true, lastPaid: daysFromNow(-8) },
  { id: 'p4', name: 'Rohan Verma', bank: 'Axis Bank', accountNumber: '918010045522871', ifsc: 'UTIB0000553', upiId: 'rohanv@okaxis', lastPaid: daysFromNow(-14) },
  { id: 'p5', name: 'Ananya Iyer', bank: 'Kotak Mahindra Bank', accountNumber: '7412093381', ifsc: 'KKBK0008042', upiId: 'ananya.iyer@kotak' },
  { id: 'p6', name: 'Kabir Malhotra', bank: 'Yes Bank', accountNumber: '061490100003127', ifsc: 'YESB0000614', lastPaid: daysFromNow(-41) },
];

const UPI_CONTACTS: UpiContact[] = [
  { id: 'u1', name: 'Priya Sharma', upiId: 'priya.sharma@okhdfc', hue: 280 },
  { id: 'u2', name: 'Rohan Verma', upiId: 'rohanv@okaxis', hue: 210 },
  { id: 'u3', name: 'Ananya Iyer', upiId: 'ananya.iyer@kotak', hue: 330 },
  { id: 'u4', name: 'Vikram Nair', upiId: 'vikram.nair@ybl', hue: 160 },
  { id: 'u5', name: 'Meera Kapoor', upiId: 'meerak@paytm', hue: 30 },
  { id: 'u6', name: 'Arjun Reddy', upiId: 'arjun.r@okicici', hue: 250 },
  { id: 'u7', name: 'Sneha Patil', upiId: 'sneha.patil@ibl', hue: 190 },
];

const CARDS: BankCard[] = [
  {
    id: 'card-credit',
    kind: 'credit',
    name: 'NexaOne Metal',
    network: 'visa',
    last4: '4417',
    holder: 'AARAV SHARMA',
    expiry: '08/30',
    cvv: '582',
    theme: 'obsidian',
    limit: 500000,
    used: 68420.5,
    dailyLimit: 200000,
    rewardPoints: 24580,
    dueDate: daysFromNow(12),
    minDue: 3421,
    frozen: false,
    controls: { online: true, international: false, contactless: true, atm: false },
  },
  {
    id: 'card-debit',
    kind: 'debit',
    name: 'Platinum Debit',
    network: 'rupay',
    last4: '8023',
    holder: 'AARAV SHARMA',
    expiry: '11/29',
    cvv: '317',
    theme: 'aurora',
    limit: 0,
    used: 0,
    dailyLimit: 100000,
    frozen: false,
    controls: { online: true, international: false, contactless: true, atm: true },
    linkedAccountId: 'acc-sav',
  },
  {
    id: 'card-virtual',
    kind: 'virtual',
    name: 'Virtual Shopping Card',
    network: 'mastercard',
    last4: '1290',
    holder: 'AARAV SHARMA',
    expiry: '03/28',
    cvv: '904',
    theme: 'mint',
    limit: 25000,
    used: 6240,
    dailyLimit: 25000,
    frozen: false,
    controls: { online: true, international: true, contactless: false, atm: false },
    linkedAccountId: 'acc-sav',
  },
];

const BILLERS: Biller[] = [
  { id: 'b1', category: 'electricity', provider: 'BESCOM', consumerNumber: '7704219983', nickname: 'Home electricity', amountDue: 2340, dueDate: daysFromNow(3), status: 'due', autopay: false },
  { id: 'b2', category: 'mobile', provider: 'Jio Postpaid', consumerNumber: '98450 43210', nickname: 'My Jio', amountDue: 699, dueDate: daysFromNow(6), status: 'due', autopay: true },
  { id: 'b3', category: 'broadband', provider: 'ACT Fibernet', consumerNumber: '112093847', nickname: 'Home Wi-Fi', amountDue: 1180, dueDate: daysFromNow(-2), status: 'overdue', autopay: false },
  { id: 'b4', category: 'dth', provider: 'Tata Play', consumerNumber: '1029384756', nickname: 'Living room TV', amountDue: 420, dueDate: daysFromNow(14), status: 'due', autopay: false },
  { id: 'b5', category: 'gas', provider: 'Indraprastha Gas', consumerNumber: '6000193284', nickname: 'Kitchen gas', amountDue: 0, dueDate: daysFromNow(22), status: 'paid', autopay: true },
  { id: 'b6', category: 'insurance', provider: 'LIC of India', consumerNumber: '482019374', nickname: 'Term plan', amountDue: 18450, dueDate: daysFromNow(19), status: 'due', autopay: false },
];

const GOALS: SavingsGoal[] = [
  { id: 'g1', name: 'Japan trip 2027', icon: 'plane', target: 350000, saved: 142000, targetDate: '2027-10-01', theme: 'sunset', monthly: 20000, createdOn: '2026-02-10' },
  { id: 'g2', name: 'Emergency fund', icon: 'shield-check', target: 600000, saved: 435000, targetDate: '2027-03-31', theme: 'mint', monthly: 30000, createdOn: '2025-06-01' },
  { id: 'g3', name: 'New MacBook Pro', icon: 'laptop', target: 240000, saved: 198500, targetDate: '2027-01-15', theme: 'ocean', monthly: 15000, createdOn: '2026-06-20' },
  { id: 'g4', name: 'Home down payment', icon: 'house', target: 2500000, saved: 680000, targetDate: '2029-12-31', theme: 'violet', monthly: 45000, createdOn: '2025-01-05' },
];

const NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', kind: 'credit', title: 'Salary credited', body: '₹1,86,500.00 credited to your Salary Account from Zentrix Technologies.', time: daysFromNow(0, 9, 12), read: false, link: '/app/accounts' },
  { id: 'n2', kind: 'reminder', title: 'BESCOM bill due in 3 days', body: 'Pay ₹2,340 before the due date to avoid a late fee.', time: daysFromNow(0, 8, 0), read: false, link: '/app/bills' },
  { id: 'n3', kind: 'security', title: 'New login from Chrome on Windows', body: 'Bengaluru, IN · If this wasn’t you, secure your account now.', time: daysFromNow(-1, 21, 40), read: false, link: '/app/settings' },
  { id: 'n4', kind: 'offer', title: '10% cashback on IndiGo flights', body: 'Use your NexaOne Metal card. Valid till 31 Dec.', time: daysFromNow(-2, 12, 0), read: true, link: '/app/cards' },
  { id: 'n5', kind: 'info', title: 'Your FD rate just went up', body: 'Earn 7.25% p.a. on 444-day deposits. Senior citizens earn 7.75%.', time: daysFromNow(-4, 10, 30), read: true, link: '/app/savings' },
];

interface MerchantTemplate {
  title: string;
  subtitle: string;
  category: CategoryId;
  min: number;
  max: number;
  mode: TxnMode;
  weight: number;
}

const MERCHANTS: MerchantTemplate[] = [
  { title: 'Swiggy', subtitle: 'Food delivery', category: 'food', min: 180, max: 890, mode: 'UPI', weight: 9 },
  { title: 'Zomato', subtitle: 'Food delivery', category: 'food', min: 220, max: 1150, mode: 'UPI', weight: 7 },
  { title: 'Blue Tokai Coffee', subtitle: 'Indiranagar', category: 'food', min: 240, max: 620, mode: 'Card', weight: 4 },
  { title: 'Toit Brewpub', subtitle: 'Dining out', category: 'food', min: 1800, max: 4600, mode: 'Card', weight: 1 },
  { title: 'BigBasket', subtitle: 'Groceries', category: 'groceries', min: 900, max: 3800, mode: 'UPI', weight: 4 },
  { title: 'Zepto', subtitle: '10-min delivery', category: 'groceries', min: 240, max: 1250, mode: 'UPI', weight: 6 },
  { title: 'Blinkit', subtitle: 'Quick commerce', category: 'groceries', min: 199, max: 1400, mode: 'UPI', weight: 4 },
  { title: 'Amazon.in', subtitle: 'Online shopping', category: 'shopping', min: 499, max: 6999, mode: 'Card', weight: 5 },
  { title: 'Myntra', subtitle: 'Fashion', category: 'shopping', min: 799, max: 4599, mode: 'Card', weight: 2 },
  { title: 'Croma', subtitle: 'Electronics', category: 'shopping', min: 2499, max: 14999, mode: 'Card', weight: 1 },
  { title: 'Uber', subtitle: 'Ride', category: 'travel', min: 160, max: 720, mode: 'UPI', weight: 6 },
  { title: 'Ola', subtitle: 'Ride', category: 'travel', min: 150, max: 640, mode: 'UPI', weight: 3 },
  { title: 'Namma Metro', subtitle: 'Metro card top-up', category: 'travel', min: 300, max: 500, mode: 'UPI', weight: 2 },
  { title: 'IRCTC', subtitle: 'Train tickets', category: 'travel', min: 650, max: 3200, mode: 'Card', weight: 1 },
  { title: 'PVR INOX', subtitle: 'Movies', category: 'entertainment', min: 450, max: 1400, mode: 'Card', weight: 2 },
  { title: 'BookMyShow', subtitle: 'Events', category: 'entertainment', min: 300, max: 2200, mode: 'UPI', weight: 1 },
  { title: 'Apollo Pharmacy', subtitle: 'Medicines', category: 'health', min: 180, max: 2200, mode: 'UPI', weight: 2 },
  { title: 'Indian Oil', subtitle: 'Fuel', category: 'fuel', min: 1500, max: 3500, mode: 'Card', weight: 2 },
];

function weightedPick<T extends { weight: number }>(items: T[], r: number): T {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let x = r * total;
  for (const i of items) {
    x -= i.weight;
    if (x <= 0) return i;
  }
  return items[items.length - 1];
}

function refFor(mode: TxnMode, r: () => number): string {
  const digits = (n: number) => Array.from({ length: n }, () => Math.floor(r() * 10)).join('');
  switch (mode) {
    case 'UPI':
      return digits(12);
    case 'NEFT':
      return 'NEXAN' + digits(11);
    case 'IMPS':
      return digits(12);
    case 'RTGS':
      return 'NEXAR' + digits(16);
    default:
      return 'NX' + digits(10);
  }
}

/** Builds ~6 months of realistic transaction history ending today. */
function generateTransactions(): Transaction[] {
  const r = mulberry32(48213907);
  const txns: Transaction[] = [];
  const today = new Date();
  let n = 0;

  const push = (
    date: Date,
    t: Omit<Transaction, 'id' | 'date' | 'reference' | 'status'> & { status?: Transaction['status'] },
  ) => {
    if (date > today) return;
    txns.push({
      id: 'txn_' + (++n).toString().padStart(4, '0'),
      date: date.toISOString(),
      reference: refFor(t.mode, r),
      status: t.status ?? 'success',
      ...t,
    });
  };
  const at = (y: number, m: number, d: number, h?: number) =>
    new Date(y, m, d, h ?? 8 + Math.floor(r() * 14), Math.floor(r() * 60));

  for (let back = 5; back >= 0; back--) {
    const base = new Date(today.getFullYear(), today.getMonth() - back, 1);
    const y = base.getFullYear();
    const m = base.getMonth();
    const lastDay = back === 0 ? today.getDate() : new Date(y, m + 1, 0).getDate();

    push(at(y, m, 1, 9), { title: 'Zentrix Technologies Pvt Ltd', subtitle: 'Salary · ' + base.toLocaleString('en-IN', { month: 'long' }), category: 'income', amount: 186500, type: 'credit', mode: 'NEFT', accountId: 'acc-sal' });
    push(at(y, m, 2), { title: 'Rajesh Gupta', subtitle: 'House rent', category: 'rent', amount: 34000, type: 'debit', mode: 'IMPS', accountId: 'acc-sal' });
    push(at(y, m, 5, 7), { title: 'Nexa Flexi Cap Fund', subtitle: 'SIP auto-debit', category: 'investments', amount: 15000, type: 'debit', mode: 'Auto-debit', accountId: 'acc-sal' });
    push(at(y, m, 5, 7), { title: 'Nexa Nifty 50 Index Fund', subtitle: 'SIP auto-debit', category: 'investments', amount: 10000, type: 'debit', mode: 'Auto-debit', accountId: 'acc-sal' });
    push(at(y, m, 7), { title: 'Netflix', subtitle: 'Subscription', category: 'entertainment', amount: 649, type: 'debit', mode: 'Card', accountId: 'acc-sav' });
    push(at(y, m, 8), { title: 'Spotify', subtitle: 'Subscription', category: 'entertainment', amount: 119, type: 'debit', mode: 'Card', accountId: 'acc-sav' });
    push(at(y, m, 9), { title: 'BESCOM', subtitle: 'Electricity bill', category: 'bills', amount: Math.round(1800 + r() * 800), type: 'debit', mode: 'UPI', accountId: 'acc-sav' });
    push(at(y, m, 11), { title: 'Jio Postpaid', subtitle: 'Mobile bill', category: 'bills', amount: 699, type: 'debit', mode: 'Auto-debit', accountId: 'acc-sav' });
    push(at(y, m, 12), { title: 'ACT Fibernet', subtitle: 'Broadband', category: 'bills', amount: 1180, type: 'debit', mode: 'UPI', accountId: 'acc-sav' });
    push(at(y, m, 14), { title: 'Cult.fit', subtitle: 'Membership', category: 'health', amount: 1999, type: 'debit', mode: 'Card', accountId: 'acc-sav' });
    push(at(y, m, 15), { title: 'Sunita Sharma', subtitle: 'Transfer to Mom', category: 'transfers', amount: 10000, type: 'debit', mode: 'IMPS', accountId: 'acc-sav' });
    if (r() > 0.4) {
      push(at(y, m, 18), { title: 'Kaveri Design Studio', subtitle: 'Freelance payment', category: 'income', amount: Math.round((22000 + r() * 26000) / 100) * 100, type: 'credit', mode: 'IMPS', accountId: 'acc-sav' });
    }
    if (r() > 0.5) {
      push(at(y, m, 20), { title: 'ATM withdrawal', subtitle: 'NexaBank ATM, Koramangala', category: 'transfers', amount: [2000, 3000, 5000][Math.floor(r() * 3)], type: 'debit', mode: 'ATM', accountId: 'acc-sav' });
    }
    push(at(y, m, 22), { title: 'NexaOne Cashback', subtitle: 'Rewards credited', category: 'income', amount: Math.round(120 + r() * 680), type: 'credit', mode: 'Card', accountId: 'acc-sav' });

    const count = 22 + Math.floor(r() * 10);
    for (let i = 0; i < count; i++) {
      const t = weightedPick(MERCHANTS, r());
      const amount = Math.round(t.min + r() * (t.max - t.min));
      const day = 1 + Math.floor(r() * lastDay);
      push(at(y, m, day), { title: t.title, subtitle: t.subtitle, category: t.category, amount, type: 'debit', mode: t.mode, accountId: 'acc-sav' });
    }
  }

  // A pending and a failed transaction for realism
  push(new Date(today.getTime() - 1000 * 60 * 42), { title: 'Amazon.in', subtitle: 'Online shopping', category: 'shopping', amount: 2349, type: 'debit', mode: 'Card', accountId: 'acc-sav', status: 'pending' });
  push(new Date(today.getTime() - 1000 * 60 * 60 * 30), { title: 'IndiGo', subtitle: 'Flight booking', category: 'travel', amount: 8640, type: 'debit', mode: 'Card', accountId: 'acc-sav', status: 'failed' });

  return txns.sort((a, b) => b.date.localeCompare(a.date));
}

export function createSeedSnapshot(): BankSnapshot {
  return {
    profile: structuredClone(PROFILE),
    accounts: structuredClone(ACCOUNTS),
    transactions: generateTransactions(),
    payees: structuredClone(PAYEES),
    cards: structuredClone(CARDS),
    billers: structuredClone(BILLERS),
    goals: structuredClone(GOALS),
    upiContacts: structuredClone(UPI_CONTACTS),
    notifications: structuredClone(NOTIFICATIONS),
    budgets: {
      food: 14000,
      groceries: 12000,
      shopping: 15000,
      travel: 8000,
      entertainment: 4000,
      bills: 6500,
      health: 4500,
      fuel: 6000,
    },
  };
}

/** Banks offered when adding a payee, keyed by IFSC prefix. */
export const IFSC_BANKS: Record<string, string> = {
  HDFC: 'HDFC Bank',
  ICIC: 'ICICI Bank',
  SBIN: 'State Bank of India',
  UTIB: 'Axis Bank',
  KKBK: 'Kotak Mahindra Bank',
  YESB: 'Yes Bank',
  PUNB: 'Punjab National Bank',
  BARB: 'Bank of Baroda',
  NEXA: 'NexaBank',
  IDFB: 'IDFC First Bank',
};
